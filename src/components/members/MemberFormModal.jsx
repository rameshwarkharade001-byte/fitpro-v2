import { useState } from 'react'
import Modal from '../ui/Modal'
import { BATCH_OPTIONS, PLAN_OPTIONS } from '../../lib/constants'
import { addMonthsISO, getTodayISO } from '../../lib/formatters'

function getInitialForm(initialMember, prefill) {
  if (initialMember) {
    return {
      full_name: initialMember.full_name || '',
      phone: initialMember.phone || '',
      batch: initialMember.batch || 'morning',
      plan_months: Number(initialMember.plan_months || 1),
      fee_amount: Number(initialMember.fee_amount || 1000),
      fee_status: initialMember.fee_status || 'pending',
      expiry_date: initialMember.expiry_date || addMonthsISO(getTodayISO(), 1),
    }
  }
  return {
    full_name: prefill?.full_name || '',
    phone: prefill?.phone || '',
    batch: prefill?.batch || 'morning',
    plan_months: 1,
    fee_amount: 1000,
    fee_status: 'pending',
    expiry_date: addMonthsISO(getTodayISO(), 1),
  }
}

function MemberFormInner({ initialMember, prefill, onClose, onSave }) {
  const isEdit = Boolean(initialMember?.id)
  const [form, setForm] = useState(() => getInitialForm(initialMember, prefill))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handlePlanChange(months) {
    const num = Number(months)
    const option = PLAN_OPTIONS.find((p) => p.months === num)
    setForm((prev) => ({
      ...prev,
      plan_months: num,
      fee_amount: !isEdit && option ? option.suggestedFee : prev.fee_amount,
      expiry_date: !isEdit ? addMonthsISO(getTodayISO(), num) : prev.expiry_date,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.full_name.trim().length < 2) {
      setError('Please enter member’s full name.')
      return
    }
    const cleanPhone = form.phone.replace(/\D/g, '')
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }
    if (Number(form.fee_amount) <= 0) {
      setError('Fee amount must be greater than ₹0.')
      return
    }
    setSaving(true)
    const res = await onSave({
      ...form,
      phone: cleanPhone.slice(-10),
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
        <div role="alert" className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-200 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="member-name" className="text-xs font-semibold text-zinc-300">
            Full Name <span className="text-orange-400">*</span>
          </label>
          <input
            id="member-name"
            placeholder="Member full name"
            required
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="member-phone" className="text-xs font-semibold text-zinc-300">
            WhatsApp Number <span className="text-orange-400">*</span>
          </label>
          <input
            id="member-phone"
            type="tel"
            inputMode="numeric"
            placeholder="98XXXXXXXX"
            required
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="member-batch" className="text-xs font-semibold text-zinc-300">Batch</label>
          <select
            id="member-batch"
            value={form.batch}
            onChange={(e) => setForm((f) => ({ ...f, batch: e.target.value }))}
            className="w-full input-dark rounded-xl px-3 py-2.5 text-sm"
          >
            {BATCH_OPTIONS.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="member-plan" className="text-xs font-semibold text-zinc-300">Plan Duration</label>
          <select
            id="member-plan"
            value={form.plan_months}
            onChange={(e) => handlePlanChange(e.target.value)}
            className="w-full input-dark rounded-xl px-3 py-2.5 text-sm"
          >
            {PLAN_OPTIONS.map((p) => (
              <option key={p.months} value={p.months}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="member-fee" className="text-xs font-semibold text-zinc-300">Fee Amount (₹)</label>
          <input
            id="member-fee"
            type="number"
            min="1"
            inputMode="numeric"
            required
            value={form.fee_amount}
            onChange={(e) => setForm((f) => ({ ...f, fee_amount: e.target.value }))}
            className="w-full input-dark rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="member-expiry" className="text-xs font-semibold text-zinc-300">Expiry Date</label>
          <input
            id="member-expiry"
            type="date"
            required
            value={form.expiry_date}
            onChange={(e) => setForm((f) => ({ ...f, expiry_date: e.target.value }))}
            className="w-full input-dark rounded-xl px-3 py-2.5 text-sm tabular-nums"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-zinc-300">Fee Status</span>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'pending', label: 'Pending' },
            { value: 'paid', label: 'Paid' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm((f) => ({ ...f, fee_status: opt.value }))}
              className={`py-2 rounded-xl border font-athletic text-sm font-black tracking-wider transition ${
                form.fee_status === opt.value
                  ? opt.value === 'paid'
                    ? 'bg-[#A3E635]/18 border-[#A3E635]/50 text-[#A3E635]'
                    : 'bg-[#FF5500]/18 border-[#FF5500]/50 text-[#FF7A33]'
                  : 'bg-white/4 border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              {opt.label.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-2">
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
          className="py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] disabled:opacity-60 text-[#0A0A0C] font-athletic text-base font-black tracking-wider transition shadow-lg shadow-[#FF5500]/20"
        >
          {saving ? 'SAVING…' : isEdit ? 'SAVE PASS' : 'ADMIT MEMBER'}
        </button>
      </div>
    </form>
  )
}

export default function MemberFormModal({ open, initialMember, prefill, onClose, onSave }) {
  const isEdit = Boolean(initialMember?.id)
  const formKey = initialMember?.id || prefill?.phone || (open ? 'new-open' : 'closed')
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${initialMember.full_name}` : prefill ? 'Convert Lead to Member' : 'Add New Member'}
      subtitle={isEdit ? 'Update plan, batch, phone or expiry date' : 'Instant QR pass created automatically after saving'}
      maxWidth="max-w-md"
    >
      {open && (
        <MemberFormInner
          key={formKey}
          initialMember={initialMember}
          prefill={prefill}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  )
}
