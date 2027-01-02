// FITPRO Automated Daily WhatsApp Expiry Reminders (Supabase Edge Function)
// Secrets required: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET
// Optional WhatsApp gateway secrets: WHATSAPP_WEBHOOK_URL, WHATSAPP_API_TOKEN

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  const cronSecret = Deno.env.get('CRON_SECRET') || ''
  const authHeader = req.headers.get('Authorization') || ''
  const expected = `Bearer ${cronSecret}`
  if (!cronSecret || !timingSafeEqual(authHeader, expected)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const webhookUrl = Deno.env.get('WHATSAPP_WEBHOOK_URL') || ''
  const apiToken = Deno.env.get('WHATSAPP_API_TOKEN') || ''

  const supabase = createClient(supabaseUrl, serviceKey)

  const today = new Date()
  const todayStr = today.toISOString().slice(0, 10)
  const lead = new Date(today)
  lead.setDate(lead.getDate() + 2)
  const leadStr = lead.toISOString().slice(0, 10)

  let { data: members, error } = await supabase
    .from('members')
    .select('id, gym_id, full_name, phone, fee_amount, expiry_date, last_reminder_sent, paused_at, gyms(gym_name, upi_id, approval_status)')
    .lte('expiry_date', leadStr)
    .is('paused_at', null)

  // Backwards-compatible fallback before 20270102 migration adds approval_status
  if (error && (error.code === 'PGRST204' || error.code === '42703')) {
    const retry = await supabase
      .from('members')
      .select('id, gym_id, full_name, phone, fee_amount, expiry_date, last_reminder_sent, paused_at, gyms(gym_name, upi_id)')
      .lte('expiry_date', leadStr)
      .is('paused_at', null)
    members = retry.data as typeof members
    error = retry.error
  }

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }

  const eligible = (members || []).filter((m) => {
    const gym = Array.isArray(m.gyms) ? m.gyms[0] : m.gyms
    if (gym && 'approval_status' in gym && gym.approval_status && gym.approval_status !== 'approved') {
      return false
    }
    return m.last_reminder_sent !== todayStr
  })

  if (!webhookUrl) {
    return new Response(
      JSON.stringify({
        ok: true,
        mode: 'dry-run',
        eligible: eligible.length,
        note: 'Set WHATSAPP_WEBHOOK_URL & WHATSAPP_API_TOKEN secrets to enable automated delivery. Manual 1-tap wa.me fallback remains active in app.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  }

  let sent = 0
  let failed = 0

  for (const m of eligible) {
    const gym = Array.isArray(m.gyms) ? m.gyms[0] : m.gyms
    const phoneDigits = String(m.phone || '').replace(/\D/g, '').slice(-10)
    if (phoneDigits.length !== 10) continue

    const message =
      `Hello ${m.full_name}, your fee (₹${m.fee_amount}) at ${gym?.gym_name || 'FITPRO Gym'} ` +
      `expires on ${m.expiry_date}.${gym?.upi_id ? ` Pay via UPI: ${gym.upi_id}` : ''}`

    try {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiToken ? { Authorization: `Bearer ${apiToken}` } : {}),
        },
        body: JSON.stringify({
          to: `91${phoneDigits}`,
          message,
          member_id: m.id,
          gym_id: m.gym_id,
        }),
      })

      if (resp.ok) {
        await supabase
          .from('members')
          .update({ last_reminder_sent: todayStr })
          .eq('id', m.id)
          .eq('gym_id', m.gym_id)
        sent++
      } else {
        failed++
      }
    } catch {
      failed++
    }
  }

  return new Response(
    JSON.stringify({ ok: true, eligible: eligible.length, sent, failed }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  )
})
