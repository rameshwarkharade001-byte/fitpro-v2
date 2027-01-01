import { Printer, MessageCircle, Copy, CheckCircle2, Dumbbell } from 'lucide-react'
import Modal from '../ui/Modal'
import {
  formatDate,
  formatINR,
  getBatchLabel,
  getPaymentDateValue,
  getReceiptNumber,
  getReceiptText,
  openWhatsApp,
} from '../../lib/formatters'
import { openPrintableReceipt } from '../../lib/receipt'

export default function ReceiptModal({ data, gym, extras, onClose, showToast }) {
  if (!data?.payment) return null

  const { payment, member } = data
  const receiptNo = data.receiptNo || getReceiptNumber(payment)
  const newExpiry = data.newExpiry || member?.expiry_date
  const paidDate = formatDate(getPaymentDateValue(payment))
  const expDate = formatDate(newExpiry)
  const months = payment.months_added || member?.plan_months || 1

  function handlePrint() {
    const result = openPrintableReceipt({ gym, extras, member, payment, receiptNo, newExpiry })
    showToast?.(
      result === 'downloaded' ? 'Receipt downloaded as HTML (popups blocked).' : 'Receipt opened — tap Print / Save as PDF.',
      'success'
    )
  }

  function handleWhatsApp() {
    const text = getReceiptText({ gym, member, payment, receiptNo, newExpiry })
    if (!member?.phone) {
      navigator.clipboard?.writeText(text)
      showToast?.('Member phone unavailable — receipt text copied!', 'info')
      return
    }
    openWhatsApp(member.phone, text)
    showToast?.('Opened WhatsApp receipt share!', 'success')
  }

  function handleCopy() {
    const text = getReceiptText({ gym, member, payment, receiptNo, newExpiry })
    navigator.clipboard?.writeText(text)
    showToast?.('Receipt copied to clipboard!', 'info')
  }

  return (
    <Modal open={Boolean(data)} onClose={onClose} title="Digital Payment Receipt" subtitle={`Receipt #${receiptNo}`} maxWidth="max-w-sm">
      <div className="space-y-4">
        {/* Crisp Invoice Card */}
        <div className="rounded-2xl overflow-hidden bg-white text-[#0f172a] shadow-2xl border border-zinc-200">
          <div className="bg-[#0A0A0C] text-white p-4 flex items-start justify-between gap-2 border-b-2 border-[#FF5500]">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shrink-0">
                  <Dumbbell size={14} strokeWidth={2.7} />
                </div>
                <h3 className="font-athletic font-black text-base tracking-wide truncate">{gym?.gym_name || 'FITPRO GYM'}</h3>
              </div>
              <p className="text-[10px] text-zinc-400 mt-1 truncate">
                {gym?.upi_id ? `UPI: ${gym.upi_id}` : 'Official Fee Receipt'}
                {extras?.phone ? ` • ${extras.phone}` : ''}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#A3E635]/20 border border-[#A3E635]/50 text-[#A3E635] text-[10px] font-mono font-bold shrink-0">
              <CheckCircle2 size={11} /> PAID
            </span>
          </div>

          <div className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-dashed border-slate-300">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Member</p>
                <p className="font-bold text-slate-900 mt-0.5 truncate">{member?.full_name || 'Member'}</p>
                {member?.phone && <p className="text-[11px] text-slate-500 font-mono">{member.phone}</p>}
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Receipt Date</p>
                <p className="font-bold text-slate-900 mt-0.5">{paidDate}</p>
                <p className="text-[11px] text-slate-500 font-mono">#{receiptNo}</p>
              </div>
            </div>

            <div className="flex items-center justify-between py-1">
              <div>
                <p className="font-semibold text-slate-900">Membership Renewal</p>
                <p className="text-[11px] text-slate-500">
                  {getBatchLabel(member?.batch)} Batch • {months} Month{Number(months) > 1 ? 's' : ''}
                </p>
              </div>
              <p className="font-extrabold text-sm text-slate-900 tabular-nums">{formatINR(payment.amount)}</p>
            </div>

            <div className="rounded-xl bg-orange-50 border border-orange-200 px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold text-orange-900 uppercase tracking-wide">Total Paid</span>
              <span className="text-xl font-extrabold text-orange-600 tabular-nums">{formatINR(payment.amount)}</span>
            </div>

            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-emerald-900">New Expiry Date</span>
              <span className="font-extrabold text-emerald-700">{expDate}</span>
            </div>

            {extras?.receiptNote && (
              <p className="text-[10px] text-slate-500 text-center pt-1 leading-snug">{extras.receiptNote}</p>
            )}
          </div>
        </div>

        {/* Share & Print Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-base font-black tracking-wider transition shadow-lg shadow-[#FF5500]/20"
          >
            <Printer size={15} /> Print / PDF
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#A3E635]/18 hover:bg-[#A3E635]/28 border border-[#A3E635]/40 text-[#A3E635] text-xs font-bold transition"
          >
            <MessageCircle size={15} /> WhatsApp
          </button>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-xs font-semibold transition"
        >
          <Copy size={13} /> Copy Receipt Text
        </button>
      </div>
    </Modal>
  )
}
