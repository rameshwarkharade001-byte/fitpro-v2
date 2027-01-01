import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { IndianRupee, Smartphone, Banknote, CreditCard, QrCode, CheckCircle2 } from 'lucide-react'
import Modal from '../ui/Modal'
import { buildUpiUri, formatINR, isValidUpiId } from '../../lib/formatters'

const MODES = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'cash', label: 'Cash', icon: Banknote },
  { id: 'card', label: 'Card', icon: CreditCard },
]

function CollectFeeInner({ member, gym, onClose, onConfirm }) {
  const defaultFee = Number(member?.fee_amount || 1000)
  const [amount, setAmount] = useState(String(defaultFee))
  const [monthsAdded, setMonthsAdded] = useState(String(member?.plan_months || 1))
  const [paymentMode, setPaymentMode] = useState('upi')
  const [showUpiQr, setShowUpiQr] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const numericAmount = Number(amount || 0)
  const balanceDue = numericAmount > 0 && numericAmount < defaultFee ? Math.round(defaultFee - numericAmount) : 0
  const hasValidUpi = isValidUpiId(gym?.upi_id)
  const upiUri = hasValidUpi
    ? buildUpiUri({
        upiId: gym.upi_id,
        name: gym.gym_name,
        amount: numericAmount > 0 ? numericAmount : defaultFee,
        note: `${member?.full_name} Fee`,
      })
    : ''

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 1000000) {
      setError('Enter a valid amount between ₹1 and ₹10,00,000.')
      return
    }
    setSaving(true)
    const res = await onConfirm({
      amount: numericAmount,
      monthsAdded: Number(monthsAdded),
      paymentMode,
      balanceDue,
    })
    setSaving(false)
    if (res?.error) {
      setError(res.error)
    } else {
      onClose()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div role="alert" className="p-3 rounded-xl bg-red-500/12 border border-red-500/35 text-red-200 text-xs">
          {error}
        </div>
      )}

      {/* Payment Mode Selector */}
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">Payment Mode</span>
        <div className="grid grid-cols-3 gap-2">
          {MODES.map((m) => {
            const Icon = m.icon
            const active = paymentMode === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setPaymentMode(m.id)}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border font-athletic text-sm font-black tracking-wider transition ${
                  active
                    ? 'bg-[#FF5500] border-[#FF5500] text-[#0A0A0C]'
                    : 'bg-[#0C0C10] border-white/10 text-zinc-300 hover:border-white/25'
                }`}
              >
                <Icon size={15} /> {m.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Zero-Commission Dynamic UPI QR */}
      {paymentMode === 'upi' && hasValidUpi && (
        <div className="rounded-2xl bg-[#0C0C10] border border-[#A3E635]/30 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#A3E635] flex items-center gap-1.5">
                <QrCode size={14} /> 0% Fee UPI Pay QR
              </p>
              <p className="text-[10px] font-mono text-zinc-400 truncate">{gym.upi_id}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowUpiQr((v) => !v)}
              className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#A3E635]/15 border border-[#A3E635]/40 text-[#A3E635] text-[11px] font-bold"
            >
              {showUpiQr ? 'Hide QR' : 'Show QR'}
            </button>
          </div>
          {showUpiQr && upiUri && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <div className="bg-white p-3 rounded-xl">
                <QRCodeSVG value={upiUri} size={148} level="M" includeMargin={false} />
              </div>
              <p className="text-[10px] font-mono text-zinc-400">
                Scan with GPay / PhonePe / Paytm for {formatINR(numericAmount > 0 ? numericAmount : defaultFee)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Amount & Months (supports Partial Payment + Balance Settlement!) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="collect-amt" className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Paying Now (₹)
          </label>
          <input
            id="collect-amt"
            type="number"
            min="1"
            max="1000000"
            inputMode="numeric"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full input-dark rounded-xl px-3.5 py-2.5 text-base font-bold tabular-nums"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="collect-months" className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Extend Validity
          </label>
          <select
            id="collect-months"
            value={monthsAdded}
            onChange={(e) => setMonthsAdded(e.target.value)}
            className="w-full input-dark rounded-xl px-3 py-2.5 text-sm"
          >
            <option value="0">0 Months (Balance Settle)</option>
            <option value="1">1 Month</option>
            <option value="2">2 Months</option>
            <option value="3">3 Months</option>
            <option value="6">6 Months</option>
            <option value="12">12 Months</option>
          </select>
        </div>
      </div>

      {/* Live Split / Balance Banner */}
      <div className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between text-xs font-mono ${
        balanceDue > 0
          ? 'bg-red-500/12 border-red-500/35 text-red-200'
          : 'bg-[#A3E635]/10 border-[#A3E635]/30 text-[#D9F99D]'
      }`}>
        {balanceDue > 0 ? (
          <>
            <span>PARTIAL • BALANCE DUE</span>
            <span className="font-bold text-red-300 tabular-nums">{formatINR(balanceDue)}</span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#A3E635]" /> FULL PAYMENT</span>
            <span className="font-bold text-[#A3E635] tabular-nums">{formatINR(numericAmount)}</span>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-sm font-bold transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] disabled:opacity-60 text-[#0A0A0C] font-athletic text-base font-black tracking-wider transition shadow-lg shadow-[#FF5500]/20"
        >
          <IndianRupee size={15} strokeWidth={2.8} />
          {saving ? 'SAVING…' : 'CONFIRM & RECEIPT'}
        </button>
      </div>
    </form>
  )
}

export default function CollectFeeModal({ member, gym, onClose, onConfirm }) {
  return (
    <Modal
      open={Boolean(member)}
      onClose={onClose}
      title={member ? `Collect Fee — ${member.full_name}` : ''}
      subtitle={member ? `Plan Fee: ${formatINR(member.fee_amount)} • Supports split/partial payments` : ''}
      maxWidth="max-w-sm"
    >
      {member && (
        <CollectFeeInner
          key={`${member.id}-${member.fee_amount}`}
          member={member}
          gym={gym}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      )}
    </Modal>
  )
}
