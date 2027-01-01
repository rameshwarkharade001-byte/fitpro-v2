import { useState } from 'react'
import { Printer, MessageCircle, Copy, CheckCircle2, Dumbbell, Download, Share2 } from 'lucide-react'
import Modal from '../ui/Modal'
import {
  formatDate,
  formatINR,
  getBatchLabel,
  getPaymentDateValue,
  getPaymentModeLabel,
  getReceiptNumber,
  getReceiptText,
  openWhatsApp,
} from '../../lib/formatters'
import { openPrintableReceipt } from '../../lib/receipt'
import { generateReceiptPngBlob } from '../../lib/receiptCard'

export default function ReceiptModal({ data, gym, extras, onClose, showToast }) {
  const [sharing, setSharing] = useState(false)

  if (!data?.payment) return null

  const { payment, member } = data
  const receiptNo = data.receiptNo || getReceiptNumber(payment)
  const newExpiry = data.newExpiry || member?.expiry_date
  const paymentMode = data.paymentMode || payment.payment_mode || 'upi'
  const balanceDue = Number(data.balanceDue ?? payment.balance_due ?? 0)
  const paidDate = formatDate(getPaymentDateValue(payment))
  const expDate = formatDate(newExpiry)
  const months = Number(payment.months_added ?? member?.plan_months ?? 1)

  const receiptPayload = { gym, extras, member, payment, receiptNo, newExpiry, paymentMode, balanceDue }

  async function handleSharePngWhatsApp() {
    setSharing(true)
    try {
      const text = getReceiptText(receiptPayload)
      const blob = await generateReceiptPngBlob(receiptPayload)
      const file = new File([blob], `FITPRO-Receipt-${receiptNo}.png`, { type: 'image/png' })

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Receipt #${receiptNo} — ${gym?.gym_name || 'FITPRO'}`,
          text,
        })
        showToast?.('Receipt card shared!', 'success')
        return
      }

      // Desktop/unsupported fallback: download PNG + launch direct wa.me chat
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `FITPRO-Receipt-${receiptNo}.png`
      a.click()
      URL.revokeObjectURL(url)
      if (member?.phone) {
        openWhatsApp(member.phone, text)
        showToast?.('PNG downloaded & WhatsApp chat opened!', 'success')
      } else {
        showToast?.('Receipt PNG downloaded!', 'success')
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast?.('Could not share PNG — try Direct WhatsApp button.', 'error')
      }
    } finally {
      setSharing(false)
    }
  }

  async function handleDownloadPng() {
    try {
      const blob = await generateReceiptPngBlob(receiptPayload)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `FITPRO-Receipt-${receiptNo}.png`
      a.click()
      URL.revokeObjectURL(url)
      showToast?.('Receipt PNG saved!', 'success')
    } catch {
      showToast?.('Could not generate receipt PNG.', 'error')
    }
  }

  function handlePrint() {
    const result = openPrintableReceipt(receiptPayload)
    showToast?.(
      result === 'downloaded' ? 'Receipt downloaded (popups blocked).' : 'Receipt opened — tap Print / Save PDF.',
      'success'
    )
  }

  function handleWhatsApp() {
    const text = getReceiptText(receiptPayload)
    if (!member?.phone) {
      navigator.clipboard?.writeText(text)
      showToast?.('Phone unavailable — receipt text copied!', 'info')
      return
    }
    openWhatsApp(member.phone, text)
    showToast?.('Opened direct WhatsApp receipt!', 'success')
  }

  function handleCopy() {
    navigator.clipboard?.writeText(getReceiptText(receiptPayload))
    showToast?.('Receipt copied to clipboard!', 'info')
  }

  return (
    <Modal open={Boolean(data)} onClose={onClose} title="Paid Fee Receipt" subtitle={`Receipt #${receiptNo}`} maxWidth="max-w-sm">
      <div className="space-y-3.5">
        {/* Crisp Invoice Preview */}
        <div className="rounded-2xl overflow-hidden bg-white text-[#0f172a] shadow-2xl border border-zinc-200">
          <div className="bg-[#0A0A0C] text-white p-4 flex items-start justify-between gap-2 border-b-2 border-[#FF5500]">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shrink-0">
                  <Dumbbell size={14} strokeWidth={2.7} />
                </div>
                <h3 className="font-athletic font-black text-base tracking-wide truncate">
                  {gym?.gym_name || 'FITPRO GYM'}
                </h3>
              </div>
              <p className="text-[10px] text-zinc-400 mt-1 truncate">
                {gym?.upi_id ? `UPI: ${gym.upi_id}` : 'Official Fee Receipt'}
                {extras?.phone ? ` • ${extras.phone}` : ''}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold shrink-0 ${
              balanceDue > 0
                ? 'bg-[#FF5500]/20 border-[#FF5500]/50 text-[#FF7A33]'
                : 'bg-[#A3E635]/20 border-[#A3E635]/50 text-[#A3E635]'
            }`}>
              <CheckCircle2 size={11} /> {balanceDue > 0 ? 'PARTIAL' : 'PAID'}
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
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Date / Mode</p>
                <p className="font-bold text-slate-900 mt-0.5">{paidDate}</p>
                <p className="text-[11px] text-slate-500 font-mono">{getPaymentModeLabel(paymentMode)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between py-0.5">
              <div>
                <p className="font-semibold text-slate-900">
                  {months > 0 ? 'Membership Renewal' : 'Balance Settlement'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {getBatchLabel(member?.batch)} Batch {months > 0 ? `• ${months} Month${months > 1 ? 's' : ''}` : ''}
                </p>
              </div>
              <p className="font-extrabold text-sm text-slate-900 tabular-nums">{formatINR(payment.amount)}</p>
            </div>

            <div className="rounded-xl bg-orange-50 border border-orange-200 px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold text-orange-900 uppercase tracking-wide">Amount Paid</span>
              <span className="text-xl font-extrabold text-[#FF5500] tabular-nums">{formatINR(payment.amount)}</span>
            </div>

            {balanceDue > 0 && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-red-900">Balance Pending</span>
                <span className="font-extrabold text-red-700 tabular-nums">{formatINR(balanceDue)}</span>
              </div>
            )}

            <div className="rounded-xl bg-lime-50 border border-lime-300 px-3.5 py-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-lime-950">Valid Till</span>
              <span className="font-extrabold text-lime-900">{expDate}</span>
            </div>

            <p className="text-[10px] text-slate-400 text-center font-semibold">Powered by FITPRO</p>
          </div>
        </div>

        {/* 1-Tap Direct WhatsApp Receipt Actions */}
        <button
          type="button"
          disabled={sharing}
          onClick={handleSharePngWhatsApp}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#A3E635] hover:bg-[#b8f04f] disabled:opacity-60 text-[#0A0A0C] font-athletic text-base font-black tracking-wider transition shadow-lg shadow-[#A3E635]/20"
        >
          <Share2 size={16} strokeWidth={2.7} />
          {sharing ? 'PREPARING PNG…' : '1-TAP WHATSAPP RECEIPT (PNG)'}
        </button>

        <button
          type="button"
          onClick={handleWhatsApp}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#A3E635]/15 hover:bg-[#A3E635]/25 border border-[#A3E635]/40 text-[#A3E635] text-xs font-bold transition"
        >
          <MessageCircle size={15} /> Send Structured Text on WhatsApp
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-bold transition"
          >
            <Download size={13} /> PNG
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] text-xs font-black uppercase transition"
          >
            <Printer size={13} /> PDF
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-bold transition"
          >
            <Copy size={13} /> Copy
          </button>
        </div>
      </div>
    </Modal>
  )
}
