import { useState } from 'react'
import {
  Sparkles,
  MessageCircle,
  Download,
  Settings,
  Save,
  Copy,
  FileSpreadsheet,
  Dumbbell,
} from 'lucide-react'
import { WHATSAPP_TEMPLATES } from '../../lib/constants'
import { FEATURE_FLAGS } from '../../lib/features'
import {
  exportToCSV,
  formatDate,
  formatINR,
  getBatchLabel,
  getMemberStatus,
  getPaymentDateValue,
  getReceiptNumber,
  openWhatsApp,
} from '../../lib/formatters'

export default function GymTools({
  gym,
  gymExtras,
  members,
  payments,
  expenses,
  enquiries,
  todayAttendance,
  onUpdateGymProfile,
  onOpenWorkoutBuilder,
  showToast,
}) {
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || '')
  const [settings, setSettings] = useState(() => ({
    gym_name: gym?.gym_name || '',
    upi_id: gym?.upi_id || '',
    phone: gymExtras?.phone || '',
    address: gymExtras?.address || '',
    gstin: gymExtras?.gstin || '',
    receiptNote: gymExtras?.receiptNote || 'Fees once paid are non-refundable. Bring clean indoor shoes.',
  }))
  const [saving, setSaving] = useState(false)

  const activeMember = members.find((m) => m.id === selectedMemberId) || members[0] || null

  function sendTemplate(tpl) {
    const msg = tpl.build({
      name: activeMember?.full_name || 'Champion',
      gymName: gym?.gym_name || 'FitPro Gym',
      fee: activeMember ? formatINR(activeMember.fee_amount) : 'your renewal fee',
      expiry: activeMember ? formatDate(activeMember.expiry_date) : 'soon',
      upiId: gym?.upi_id || '',
      batch: activeMember ? getBatchLabel(activeMember.batch) : 'Fitness',
    })
    if (activeMember?.phone) {
      openWhatsApp(activeMember.phone, msg)
      showToast?.(`Opened "${tpl.title}" for ${activeMember.full_name}`, 'success')
    } else {
      navigator.clipboard?.writeText(msg)
      showToast?.('Template copied to clipboard!', 'info')
    }
  }

  function copyTemplate(tpl) {
    const msg = tpl.build({
      name: activeMember?.full_name || 'Champion',
      gymName: gym?.gym_name || 'FitPro Gym',
      fee: activeMember ? formatINR(activeMember.fee_amount) : 'your renewal fee',
      expiry: activeMember ? formatDate(activeMember.expiry_date) : 'soon',
      upiId: gym?.upi_id || '',
      batch: activeMember ? getBatchLabel(activeMember.batch) : 'Fitness',
    })
    navigator.clipboard?.writeText(msg)
    showToast?.(`Copied "${tpl.title}" template!`, 'info')
  }

  async function saveSettings(e) {
    e.preventDefault()
    if (settings.gym_name.trim().length < 2) {
      showToast?.('Gym name is required.', 'error')
      return
    }
    setSaving(true)
    await onUpdateGymProfile({
      gym_name: settings.gym_name,
      upi_id: settings.upi_id,
      extras: {
        phone: settings.phone,
        address: settings.address,
        gstin: settings.gstin,
        receiptNote: settings.receiptNote,
      },
    })
    setSaving(false)
  }

  const slug = (gym?.gym_name || 'FitPro').replace(/\s+/g, '-')

  return (
    <div className="space-y-4 animate-tab-in">
      <div>
        <h2 className="font-athletic text-3xl sm:text-4xl font-black text-white flex items-center gap-2 leading-none tracking-[0.04em]">
          <Sparkles size={24} className="text-[#FF5500]" /> Coach Hub &amp; Settings
        </h2>
        <p className="text-xs font-mono text-zinc-400 mt-1">
          DIET &amp; WORKOUT BUILDER, WHATSAPP TEMPLATES, CSV EXPORTS &amp; BRANDING
        </p>
      </div>

      {/* Workout & Diet Plan Launcher */}
      <section className="gym-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#FF5500]/30">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shrink-0 shadow-lg shadow-[#FF5500]/20">
            <Dumbbell size={21} strokeWidth={2.7} />
          </div>
          <div className="min-w-0">
            <h3 className="font-athletic text-xl font-black text-white tracking-wide leading-tight">
              Indian Workout &amp; Diet Builder
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed mt-0.5">
              Customize Veg Muscle Gain, Desi Fat Loss, or Beginner Foundation plans and share directly over WhatsApp.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenWorkoutBuilder(activeMember)}
          className="shrink-0 bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-base font-black tracking-wider px-5 py-2.5 rounded-xl transition shadow-lg shadow-[#FF5500]/20"
        >
          OPEN BUILDER
        </button>
      </section>

      {/* WhatsApp Templates Hub */}
      <section className="gym-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-athletic text-lg font-black text-[#A3E635] flex items-center gap-1.5 tracking-wide">
              <MessageCircle size={16} /> WhatsApp Automation Templates
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">Select a live member to auto-fill Name, Expiry Date &amp; UPI ID.</p>
          </div>
          {members.length > 0 && (
            <select
              value={activeMember?.id || ''}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="input-dark rounded-xl px-3 py-2 text-xs sm:w-56"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name} ({getBatchLabel(m.batch)})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {WHATSAPP_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="bg-[#0C0C10] border border-white/8 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-athletic text-lg font-extrabold text-white tracking-wide">{tpl.title}</p>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#FF5500]/15 border border-[#FF5500]/35 text-[#FF7A33] whitespace-nowrap">
                    {tpl.badge}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 line-clamp-3 whitespace-pre-line leading-relaxed">
                  {tpl.build({
                    name: activeMember?.full_name || 'Member',
                    gymName: gym?.gym_name || 'Your Gym',
                    fee: activeMember ? formatINR(activeMember.fee_amount) : 'plan fee',
                    expiry: activeMember ? formatDate(activeMember.expiry_date) : 'expiry date',
                    upiId: gym?.upi_id || '',
                    batch: activeMember ? getBatchLabel(activeMember.batch) : 'selected',
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyTemplate(tpl)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-bold transition"
                >
                  <Copy size={13} /> Copy
                </button>
                <button
                  type="button"
                  onClick={() => sendTemplate(tpl)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#A3E635]/15 hover:bg-[#A3E635]/25 border border-[#A3E635]/40 text-[#A3E635] text-xs font-bold transition"
                >
                  <MessageCircle size={13} /> Send WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CSV / Excel Export Center */}
      <section className="gym-card rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="font-athletic text-lg font-black text-[#FF5500] flex items-center gap-1.5 tracking-wide">
          <FileSpreadsheet size={16} /> Excel-Ready CSV Export Center
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => {
              const present = new Set(todayAttendance.map((a) => a.member_id))
              exportToCSV(
                `${slug}-Members.csv`,
                [
                  { key: 'full_name', label: 'Name' },
                  { key: 'phone', label: 'Phone' },
                  { key: 'batch', label: 'Batch' },
                  { key: 'fee', label: 'Fee' },
                  { key: 'status', label: 'Status' },
                  { key: 'expiry', label: 'Expiry' },
                  { key: 'present', label: 'Present Today' },
                ],
                members.map((m) => ({
                  full_name: m.full_name,
                  phone: m.phone,
                  batch: getBatchLabel(m.batch),
                  fee: m.fee_amount,
                  status: getMemberStatus(m).label,
                  expiry: m.expiry_date,
                  present: present.has(m.id) ? 'Yes' : 'No',
                }))
              )
              showToast?.('Members CSV downloaded!', 'success')
            }}
            className="flex flex-col items-start gap-1.5 p-3.5 rounded-2xl bg-[#151b2a] hover:bg-[#1a2235] border border-white/8 text-left transition"
          >
            <Download size={16} className="text-[#FF5500]" />
            <span className="font-athletic text-base font-black text-white">Members ({members.length})</span>
            <span className="text-[10px] font-mono text-zinc-400">Status &amp; expiry</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const byId = Object.fromEntries(members.map((m) => [m.id, m]))
              exportToCSV(
                `${slug}-Payments.csv`,
                [
                  { key: 'receipt', label: 'Receipt' },
                  { key: 'date', label: 'Date' },
                  { key: 'member', label: 'Member' },
                  { key: 'months', label: 'Months' },
                  { key: 'amount', label: 'Amount (INR)' },
                ],
                payments.map((p, i) => ({
                  receipt: getReceiptNumber(p, i),
                  date: getPaymentDateValue(p),
                  member: byId[p.member_id]?.full_name || 'Member',
                  months: p.months_added || 1,
                  amount: p.amount,
                }))
              )
              showToast?.('Payments CSV downloaded!', 'success')
            }}
            className="flex flex-col items-start gap-1.5 p-3.5 rounded-2xl bg-[#0C0C10] hover:bg-[#16161C] border border-white/8 text-left transition"
          >
            <Download size={16} className="text-[#A3E635]" />
            <span className="font-athletic text-base font-black text-white">Payments ({payments.length})</span>
            <span className="text-[10px] font-mono text-zinc-400">Full fee ledger</span>
          </button>

          <button
            type="button"
            onClick={() => {
              exportToCSV(
                `${slug}-Expenses.csv`,
                [
                  { key: 'date', label: 'Date' },
                  { key: 'title', label: 'Title' },
                  { key: 'amount', label: 'Amount (INR)' },
                ],
                expenses.map((e) => ({ date: e.expense_date || '', title: e.title, amount: e.amount }))
              )
              showToast?.('Expenses CSV downloaded!', 'success')
            }}
            className="flex flex-col items-start gap-1.5 p-3.5 rounded-2xl bg-[#0C0C10] hover:bg-[#16161C] border border-white/8 text-left transition"
          >
            <Download size={16} className="text-red-400" />
            <span className="font-athletic text-base font-black text-white">Expenses ({expenses.length})</span>
            <span className="text-[10px] font-mono text-zinc-400">Bills &amp; rent</span>
          </button>

          <button
            type="button"
            onClick={() => {
              exportToCSV(
                `${slug}-Enquiries.csv`,
                [
                  { key: 'name', label: 'Name' },
                  { key: 'phone', label: 'Phone' },
                  { key: 'notes', label: 'Notes' },
                  { key: 'date', label: 'Date' },
                ],
                enquiries.map((q) => ({ name: q.full_name, phone: q.phone, notes: q.notes || '', date: q.created_at || '' }))
              )
              showToast?.('Enquiries CSV downloaded!', 'success')
            }}
            className="flex flex-col items-start gap-1.5 p-3.5 rounded-2xl bg-[#0C0C10] hover:bg-[#16161C] border border-white/8 text-left transition"
          >
            <Download size={16} className="text-zinc-200" />
            <span className="font-athletic text-base font-black text-white">Leads ({enquiries.length})</span>
            <span className="text-[10px] font-mono text-zinc-400">Walk-in CRM</span>
          </button>
        </div>
      </section>

      {/* Gym Settings & Receipt Branding */}
      <form onSubmit={saveSettings} className="gym-card rounded-2xl p-4 sm:p-5 space-y-4">
        <h3 className="font-athletic text-lg font-black text-[#FF5500] flex items-center gap-1.5 tracking-wide">
          <Settings size={16} /> Gym Profile &amp; Digital Receipt Branding
        </h3>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-300">Gym Name *</label>
            <input
              required
              value={settings.gym_name}
              onChange={(e) => setSettings((s) => ({ ...s, gym_name: e.target.value }))}
              className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-300">UPI ID (Reminders &amp; Receipts)</label>
            <input
              placeholder="yourgym@bank"
              value={settings.upi_id}
              onChange={(e) => setSettings((s) => ({ ...s, upi_id: e.target.value }))}
              className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-300">Gym Contact Phone <span className="text-zinc-500">(on receipt)</span></label>
            <input
              placeholder="+91 XXXXXXXXXX"
              value={settings.phone}
              onChange={(e) => setSettings((s) => ({ ...s, phone: e.target.value }))}
              className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-300">GSTIN <span className="text-zinc-500">(optional, on receipt)</span></label>
            <input
              placeholder="Optional GSTIN"
              value={settings.gstin}
              onChange={(e) => setSettings((s) => ({ ...s, gstin: e.target.value }))}
              className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm uppercase"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-zinc-300">Gym Address <span className="text-zinc-500">(optional, on receipt)</span></label>
          <input
            placeholder="Street, area, city"
            value={settings.address}
            onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))}
            className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-zinc-300">Receipt Footer Note</label>
          <textarea
            rows={2}
            value={settings.receiptNote}
            onChange={(e) => setSettings((s) => ({ ...s, receiptNote: e.target.value }))}
            className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm resize-none leading-snug"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 bg-[#FF5500] hover:bg-[#FF6B1F] disabled:opacity-60 text-[#0A0A0C] font-athletic text-base font-black tracking-wider px-6 py-2.5 rounded-xl transition shadow-lg shadow-[#FF5500]/20"
        >
          <Save size={16} /> {saving ? 'SAVING…' : 'SAVE GYM SETTINGS'}
        </button>
      </form>

      {/* Commercial Plan & Approval Status */}
      {gym && (
        <section className="gym-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-athletic text-lg font-black text-white tracking-wide">
                Workspace Plan &amp; Capacity
              </h3>
              <p className="text-[11px] font-mono text-zinc-400">
                {FEATURE_FLAGS.enforceMemberLimit ? 'Server-enforced in PostgreSQL' : 'Open testing access'} • Status:{' '}
                <span className="text-[#A3E635] font-bold uppercase">
                  {FEATURE_FLAGS.enforceApprovalGate ? (gym.approval_status || 'approved') : 'open'}
                </span>
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#A3E635]/12 border border-[#A3E635]/35 text-[#A3E635] font-mono text-xs font-bold uppercase">
              {FEATURE_FLAGS.enforceMemberLimit ? `${gym.plan_tier || 'free'} tier` : 'open testing'}
            </span>
          </div>

          {FEATURE_FLAGS.enforceMemberLimit ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">MEMBER SLOTS USED</span>
                <span className="text-white font-bold tabular-nums">
                  {members.length} / {Number.isFinite(Number(gym.member_limit)) ? Number(gym.member_limit) : FEATURE_FLAGS.freeTierMemberLimit}
                </span>
              </div>
              <div className="h-2 w-full bg-[#1C1C22] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    members.length >= (Number.isFinite(Number(gym.member_limit)) ? Number(gym.member_limit) : FEATURE_FLAGS.freeTierMemberLimit)
                      ? 'bg-red-500'
                      : 'bg-gradient-to-r from-[#FF5500] to-[#A3E635]'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((members.length / Math.max(1, Number(gym.member_limit) || FEATURE_FLAGS.freeTierMemberLimit)) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-zinc-300 leading-relaxed">
              Currently tracking <strong className="text-white tabular-nums">{members.length}</strong> member{members.length === 1 ? '' : 's'} with no member cap enforced during open testing. Multi-tenant RLS isolation remains active.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-zinc-500">
            <span>
              {gym.subscription_ends_at
                ? `Subscription valid till ${formatDate(gym.subscription_ends_at)}`
                : 'Free/open access during testing • Proprietary software (All Rights Reserved).'}
            </span>
            <a
              href={`mailto:rameshwarkharade001@gmail.com?subject=${encodeURIComponent(`FITPRO Inquiry: ${gym.gym_name || ''}`)}`}
              className="text-[#A3E635] hover:underline font-bold"
            >
              Contact RK Tech Solutions →
            </a>
          </div>
        </section>
      )}

      {/* Understated legal footer inside Settings only (keeps Dashboard clean) */}
      <p className="text-center text-[11px] font-mono text-zinc-500 pt-2">
        © 2027 Rameshwar Kharade / RK Tech Solutions •{' '}
        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
          Privacy Policy
        </a>
        {' • '}
        <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
          Terms &amp; Disclaimer
        </a>
      </p>
    </div>
  )
}
