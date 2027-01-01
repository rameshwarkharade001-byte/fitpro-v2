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
    <div className="space-y-4 animate-fade-up">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
          <Sparkles size={21} className="text-orange-400" /> Pro Tools &amp; Settings
        </h2>
        <p className="text-xs text-zinc-400">
          Indian Diet &amp; Workout Builder, WhatsApp Automation Hub, CSV Exports &amp; Receipt Branding
        </p>
      </div>

      {/* Workout & Diet Plan Launcher */}
      <section className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-orange-500/25">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-[#090b10] shrink-0 shadow-lg shadow-orange-500/20">
            <Dumbbell size={20} strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white">Indian Workout &amp; Diet Plan Builder</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Pick Veg Muscle Gain, Desi Fat Loss, or Beginner Foundation — customize macros and send directly to a member on WhatsApp.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenWorkoutBuilder(activeMember)}
          className="shrink-0 bg-orange-500 hover:bg-orange-400 text-[#090b10] font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-lg shadow-orange-500/20"
        >
          Open Builder
        </button>
      </section>

      {/* WhatsApp Templates Hub */}
      <section className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-400 flex items-center gap-1.5">
              <MessageCircle size={14} /> WhatsApp Automation Templates
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">Choose a member to auto-fill Name, Expiry Date &amp; UPI ID.</p>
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
            <div key={tpl.id} className="bg-[#151b2a]/85 border border-white/7 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-white">{tpl.title}</p>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/12 border border-cyan-500/25 text-cyan-300 whitespace-nowrap">
                    {tpl.badge}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 line-clamp-3 whitespace-pre-line leading-relaxed">
                  {tpl.build({
                    name: activeMember?.full_name || 'Rahul',
                    gymName: gym?.gym_name || 'FitPro Gym',
                    fee: activeMember ? formatINR(activeMember.fee_amount) : '₹1,200',
                    expiry: activeMember ? formatDate(activeMember.expiry_date) : '15 Mar 2027',
                    upiId: gym?.upi_id || 'yourgym@upi',
                    batch: activeMember ? getBatchLabel(activeMember.batch) : 'Morning',
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyTemplate(tpl)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-semibold transition"
                >
                  <Copy size={13} /> Copy
                </button>
                <button
                  type="button"
                  onClick={() => sendTemplate(tpl)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-500/35 text-emerald-300 text-xs font-bold transition"
                >
                  <MessageCircle size={13} /> Send via WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CSV / Excel Export Center */}
      <section className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-400 flex items-center gap-1.5">
          <FileSpreadsheet size={14} /> Excel-Ready CSV Export Center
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
            <Download size={16} className="text-orange-400" />
            <span className="text-xs font-bold text-white">Members ({members.length})</span>
            <span className="text-[10px] text-zinc-400">Status &amp; expiry</span>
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
            className="flex flex-col items-start gap-1.5 p-3.5 rounded-2xl bg-[#151b2a] hover:bg-[#1a2235] border border-white/8 text-left transition"
          >
            <Download size={16} className="text-emerald-400" />
            <span className="text-xs font-bold text-white">Payments ({payments.length})</span>
            <span className="text-[10px] text-zinc-400">Full fee ledger</span>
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
            className="flex flex-col items-start gap-1.5 p-3.5 rounded-2xl bg-[#151b2a] hover:bg-[#1a2235] border border-white/8 text-left transition"
          >
            <Download size={16} className="text-rose-400" />
            <span className="text-xs font-bold text-white">Expenses ({expenses.length})</span>
            <span className="text-[10px] text-zinc-400">Bills &amp; rent</span>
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
            className="flex flex-col items-start gap-1.5 p-3.5 rounded-2xl bg-[#151b2a] hover:bg-[#1a2235] border border-white/8 text-left transition"
          >
            <Download size={16} className="text-cyan-400" />
            <span className="text-xs font-bold text-white">Leads ({enquiries.length})</span>
            <span className="text-[10px] text-zinc-400">Walk-in CRM</span>
          </button>
        </div>
      </section>

      {/* Gym Settings & Receipt Branding */}
      <form onSubmit={saveSettings} className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-orange-400 flex items-center gap-1.5">
          <Settings size={14} /> Gym Profile &amp; Digital Receipt Branding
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
              placeholder="yourgym@okaxis"
              value={settings.upi_id}
              onChange={(e) => setSettings((s) => ({ ...s, upi_id: e.target.value }))}
              className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-300">Gym Contact Phone <span className="text-zinc-500">(on receipt)</span></label>
            <input
              placeholder="+91 98XXXXXXXX"
              value={settings.phone}
              onChange={(e) => setSettings((s) => ({ ...s, phone: e.target.value }))}
              className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-zinc-300">GSTIN <span className="text-zinc-500">(optional, on receipt)</span></label>
            <input
              placeholder="27ABCDE1234F1Z5"
              value={settings.gstin}
              onChange={(e) => setSettings((s) => ({ ...s, gstin: e.target.value }))}
              className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm uppercase"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-zinc-300">Gym Address <span className="text-zinc-500">(optional, on receipt)</span></label>
          <input
            placeholder="2nd Floor, MG Road, Pune"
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
          className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-[#090b10] font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-lg shadow-orange-500/20"
        >
          <Save size={15} /> {saving ? 'Saving…' : 'Save Gym Settings'}
        </button>
      </form>
    </div>
  )
}
