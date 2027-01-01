export function getTodayISO() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function sanitizeText(value, maxLen = 120) {
  const str = String(value ?? '')
  let out = ''
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    out += code <= 31 || code === 127 ? ' ' : str[i]
  }
  return out.trim().slice(0, maxLen)
}

export function sanitizePhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits.length >= 10 ? digits.slice(-10) : digits
}

export function isValidUpiId(value) {
  const v = String(value ?? '').trim()
  return /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9.-]{2,64}$/.test(v)
}

export function buildUpiUri({ upiId, name, amount, note }) {
  const pa = String(upiId ?? '').trim()
  if (!isValidUpiId(pa)) return ''
  const am = Number(amount)
  const params = new URLSearchParams({
    pa,
    pn: sanitizeText(name || 'FITPRO Gym', 60),
    cu: 'INR',
  })
  if (Number.isFinite(am) && am > 0 && am <= 1000000) {
    params.set('am', am.toFixed(2))
  }
  if (note) {
    params.set('tn', sanitizeText(note, 50))
  }
  return `upi://pay?${params.toString()}`
}

export function addDaysISO(dateStr, days) {
  const base = dateStr ? new Date(`${dateStr.slice(0, 10)}T00:00:00`) : new Date()
  base.setHours(0, 0, 0, 0)
  base.setDate(base.getDate() + Number(days || 0))
  const y = base.getFullYear()
  const m = String(base.getMonth() + 1).padStart(2, '0')
  const d = String(base.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addMonthsISO(dateStr, months) {
  const base = dateStr ? new Date(`${dateStr.slice(0, 10)}T00:00:00`) : new Date()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const start = base > today ? base : today
  const result = new Date(start)
  result.setMonth(result.getMonth() + Number(months || 1))
  const y = result.getFullYear()
  const m = String(result.getMonth() + 1).padStart(2, '0')
  const d = String(result.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function daysUntil(dateStr) {
  if (!dateStr) return -999
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${dateStr.slice(0, 10)}T00:00:00`)
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

export function getMemberStatus(member, pauseInfo = null) {
  const isPaused = Boolean(pauseInfo?.frozenAt || member?.paused_at)
  const pausedDaysLeft = Number(pauseInfo?.remainingDays ?? member?.paused_days_left ?? 0)
  if (isPaused) {
    const totalPlanDays = Math.max(30, Number(member?.plan_months || 1) * 30)
    const pct = Math.max(4, Math.min(100, Math.round((Math.max(0, pausedDaysLeft) / totalPlanDays) * 100)))
    return {
      key: 'paused',
      label: 'PAUSED',
      detail: `${Math.max(0, pausedDaysLeft)}d frozen`,
      days: Math.max(0, pausedDaysLeft),
      progressPct: pct,
      barClass: 'bg-zinc-400',
      badgeClass: 'bg-zinc-500/18 text-zinc-200 border-zinc-400/40',
      dotClass: 'bg-zinc-300',
      cardAccent: 'bg-zinc-500',
      daysTextClass: 'text-zinc-300',
    }
  }

  const days = daysUntil(member?.expiry_date)
  const totalPlanDays = Math.max(30, Number(member?.plan_months || 1) * 30)
  const clampedDays = Math.max(0, Math.min(totalPlanDays, days))
  const progressPct = days < 0 ? 0 : Math.max(4, Math.round((clampedDays / totalPlanDays) * 100))

  if (days < 0) {
    return {
      key: 'expired',
      label: 'EXPIRED',
      detail: `${Math.abs(days)}d overdue`,
      days,
      progressPct: 0,
      barClass: 'bg-red-500',
      badgeClass: 'bg-red-500/18 text-red-400 border-red-500/40',
      dotClass: 'bg-red-500',
      cardAccent: 'bg-red-500',
      daysTextClass: 'text-red-400',
    }
  }
  if (days <= 5) {
    return {
      key: 'expiring',
      label: days === 0 ? 'EXPIRES TODAY' : 'EXPIRING',
      detail: days === 0 ? 'Due today' : `${days}d left`,
      days,
      progressPct,
      barClass: 'bg-[#FF5500]',
      badgeClass: 'bg-[#FF5500]/18 text-[#FF7A33] border-[#FF5500]/45',
      dotClass: 'bg-[#FF5500] animate-pulse',
      cardAccent: 'bg-[#FF5500]',
      daysTextClass: 'text-[#FF7A33]',
    }
  }
  if (member?.fee_status === 'pending') {
    return {
      key: 'pending',
      label: 'FEE DUE',
      detail: `${days}d left`,
      days,
      progressPct,
      barClass: 'bg-[#FF5500]',
      badgeClass: 'bg-[#FF5500]/15 text-[#FF8A4C] border-[#FF5500]/40',
      dotClass: 'bg-[#FF5500]',
      cardAccent: 'bg-[#FF5500]',
      daysTextClass: 'text-[#FF8A4C]',
    }
  }
  return {
    key: 'active',
    label: 'ACTIVE',
    detail: `${days}d left`,
    days,
    progressPct,
    barClass: 'bg-[#A3E635]',
    badgeClass: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/40',
    dotClass: 'bg-[#A3E635]',
    cardAccent: 'bg-[#A3E635]',
    daysTextClass: 'text-[#A3E635]',
  }
}

export function formatINR(amount, { compact = false } = {}) {
  const num = Number(amount || 0)
  if (compact && Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(1).replace(/\.0$/, '')}L`
  }
  if (compact && Math.abs(num) >= 1000) {
    return `₹${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr)
  if (Number.isNaN(date.getTime())) return String(dateStr).slice(0, 20)
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatTime(isoStr) {
  if (!isoStr) return ''
  const date = new Date(isoStr)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export function formatDuration(startIso, endIso) {
  if (!startIso || !endIso) return ''
  const ms = new Date(endIso) - new Date(startIso)
  if (!Number.isFinite(ms) || ms <= 0) return ''
  const totalMins = Math.max(1, Math.round(ms / 60000))
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function formatPassCode(memberId) {
  const clean = String(memberId || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  return `ID-${clean.slice(-6).padStart(6, '0')}`
}

export function buildWhatsAppUrl(phone, text) {
  const digits = sanitizePhone(phone)
  if (!digits || digits.length < 10) return ''
  return `https://wa.me/91${digits}?text=${encodeURIComponent(text)}`
}

export function openWhatsApp(phone, text) {
  const url = buildWhatsAppUrl(phone, text)
  if (!url) return false
  window.open(url, '_blank', 'noopener,noreferrer')
  return true
}

// Mitigates CSV Formula Injection (CWE-1236) in Excel / Google Sheets
export function exportToCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    let str = String(val ?? '')
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`
    }
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }
  const csvContent =
    '\uFEFF' +
    [
      headers.map((h) => escapeCell(h.label)).join(','),
      ...rows.map((row) => headers.map((h) => escapeCell(row[h.key])).join(',')),
    ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function getReceiptNumber(payment, index = 0) {
  const rawId = String(payment?.id || index + 1).replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  const suffix = rawId.slice(-6).padStart(6, '0')
  return `FP-${suffix}`
}

export function getPaymentDateValue(payment) {
  return payment?.payment_date || payment?.paid_at || payment?.created_at || getTodayISO()
}

export function getPaymentModeLabel(mode) {
  const m = String(mode || 'upi').toLowerCase()
  if (m === 'cash') return 'Cash'
  if (m === 'card') return 'Card'
  return 'UPI'
}

export function computeBMI(weightKg, heightCm) {
  const w = Number(weightKg)
  const h = Number(heightCm) / 100
  if (!w || !h || w <= 0 || h <= 0) return null
  const bmi = w / (h * h)
  let category = 'Normal'
  let color = 'text-[#A3E635]'
  let bg = 'bg-[#A3E635]/15 border-[#A3E635]/35'
  if (bmi < 18.5) {
    category = 'Underweight'
    color = 'text-zinc-200'
    bg = 'bg-white/10 border-white/20'
  } else if (bmi >= 23 && bmi < 25) {
    category = 'Overweight'
    color = 'text-[#FF7A33]'
    bg = 'bg-[#FF5500]/15 border-[#FF5500]/35'
  } else if (bmi >= 25) {
    category = 'Obese'
    color = 'text-red-400'
    bg = 'bg-red-500/15 border-red-500/35'
  }
  const minIdeal = Math.round(18.5 * h * h)
  const maxIdeal = Math.round(22.9 * h * h)
  return {
    value: Number(bmi.toFixed(1)),
    category,
    color,
    bg,
    idealRange: `${minIdeal}–${maxIdeal} kg`,
  }
}

let audioCtx = null
export function playScanSound(type = 'success') {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    if (!audioCtx) audioCtx = new AudioContextClass()
    if (audioCtx.state === 'suspended') audioCtx.resume()

    const now = audioCtx.currentTime
    const playTone = (freq, startOffset, duration, wave = 'sine', gainPeak = 0.14) => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = wave
      osc.frequency.setValueAtTime(freq, now + startOffset)
      gain.gain.setValueAtTime(0.0001, now + startOffset)
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now + startOffset)
      osc.stop(now + startOffset + duration + 0.02)
    }

    if (type === 'success') {
      playTone(660, 0, 0.11, 'triangle', 0.16)
      playTone(990, 0.09, 0.18, 'triangle', 0.16)
      navigator.vibrate?.([60])
    } else if (type === 'warning') {
      playTone(520, 0, 0.11, 'sine', 0.13)
      playTone(520, 0.14, 0.11, 'sine', 0.13)
      navigator.vibrate?.([40, 40, 40])
    } else {
      playTone(220, 0, 0.22, 'sawtooth', 0.1)
      playTone(170, 0.16, 0.28, 'sawtooth', 0.1)
      navigator.vibrate?.([140, 60, 140])
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function getBatchLabel(batch) {
  if (batch === 'morning') return 'Morning'
  if (batch === 'evening') return 'Evening'
  if (batch === 'both') return 'Both'
  return sanitizeText(batch || 'General', 24)
}

export function monthKey(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(key) {
  if (!key) return ''
  const [y, m] = key.split('-')
  const d = new Date(Number(y), Number(m) - 1, 1)
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}

export function getReceiptText({ gym, member, payment, receiptNo, newExpiry, paymentMode, balanceDue }) {
  const paidDate = formatDate(getPaymentDateValue(payment))
  const expDate = formatDate(newExpiry || member?.expiry_date)
  const mode = getPaymentModeLabel(paymentMode || payment?.payment_mode)
  const due = Number(balanceDue ?? payment?.balance_due ?? 0)
  const months = Number(payment?.months_added ?? member?.plan_months ?? 1)
  return [
    `*PAYMENT RECEIPT — ${sanitizeText(gym?.gym_name || 'FITPRO Gym', 60)}* ✅`,
    `Receipt #: *#${receiptNo}*`,
    `Date: ${paidDate}`,
    `--------------------------------`,
    `Member: *${sanitizeText(member?.full_name || 'Member', 60)}*`,
    `Batch: ${getBatchLabel(member?.batch)}`,
    `Plan: ${months > 0 ? `${months} Month${months > 1 ? 's' : ''}` : 'Balance Settlement'}`,
    `Payment Mode: ${mode}`,
    `Amount Paid: *${formatINR(payment?.amount)}*`,
    due > 0 ? `Balance Pending: *${formatINR(due)}*` : null,
    `Valid Till: *${expDate}*`,
    `Status: *${due > 0 ? 'PARTIAL PAID' : 'PAID ✅'}*`,
    `--------------------------------`,
    `Thank you for training with *${sanitizeText(gym?.gym_name || 'FITPRO Gym', 60)}*! 💪`,
    `_Powered by FITPRO_`,
  ]
    .filter(Boolean)
    .join('\n')
}

// Privacy-safe read-only shareable pass URL (zero phone/fee/PII exposed!)
export function buildSharePassUrl({ gym, member, status, planName }) {
  const payload = {
    g: sanitizeText(gym?.gym_name || 'FITPRO Gym', 60),
    n: sanitizeText(member?.full_name || 'Member', 60),
    id: sanitizeText(member?.id || '', 80),
    b: ['morning', 'evening', 'both'].includes(member?.batch) ? member.batch : 'both',
    e: String(member?.expiry_date || '').slice(0, 10),
    m: Math.min(36, Math.max(1, Number(member?.plan_months || 1))),
    p: planName ? sanitizeText(planName, 60) : '',
    s: status?.key === 'paused' ? 1 : 0,
    d: status?.key === 'paused' ? Math.max(0, Number(status?.days || 0)) : 0,
  }
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  let binary = ''
  bytes.forEach((b) => { binary += String.fromCharCode(b) })
  const b64url = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${window.location.origin}/pass#data=${b64url}`
}

export function decodeSharePassHash() {
  try {
    const hash = window.location.hash || ''
    const match = hash.match(/data=([A-Za-z0-9\-_]+)/)
    if (!match) return null
    const b64 = match[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
    const raw = atob(padded)
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0))
    const parsed = JSON.parse(new TextDecoder().decode(bytes))
    if (!parsed || typeof parsed !== 'object' || !parsed.id || !parsed.n) return null
    return {
      gym_name: sanitizeText(parsed.g || 'FITPRO Gym', 60),
      full_name: sanitizeText(parsed.n, 60),
      id: sanitizeText(parsed.id, 80).replace(/[^a-zA-Z0-9\-_]/g, ''),
      batch: ['morning', 'evening', 'both'].includes(parsed.b) ? parsed.b : 'both',
      expiry_date: /^\d{4}-\d{2}-\d{2}$/.test(String(parsed.e)) ? String(parsed.e) : '',
      plan_months: Math.min(36, Math.max(1, Number(parsed.m || 1))),
      plan_name: sanitizeText(parsed.p || '', 60),
      paused_at: parsed.s === 1 ? 'paused' : null,
      paused_days_left: Math.max(0, Math.min(1095, Number(parsed.d || 0))),
    }
  } catch {
    return null
  }
}
