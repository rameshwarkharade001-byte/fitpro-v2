import { useState } from 'react'
import { Dumbbell, AlertTriangle, LogOut, ArrowRight } from 'lucide-react'
import { FEATURE_FLAGS } from '../../lib/features'

export default function GymSetup({ onCreateGym, onSignOut, userEmail }) {
  const [gymName, setGymName] = useState('')
  const [upiId, setUpiId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (gymName.trim().length < 2) {
      setError('Please enter your gym name (at least 2 characters).')
      return
    }
    setSubmitting(true)
    const res = await onCreateGym({ gym_name: gymName, upi_id: upiId })
    if (res?.error) setError(res.error)
    setSubmitting(false)
  }

  return (
    <div className="min-h-dvh bg-[#0A0A0C] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[340px] bg-[#FF5500]/14 blur-[120px] -z-10" />
      <div className="w-full max-w-md gym-card rounded-3xl p-6 sm:p-8 space-y-6 animate-scale-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shadow-lg shadow-[#FF5500]/25 shrink-0">
              <Dumbbell size={24} strokeWidth={2.7} />
            </div>
            <div className="min-w-0">
              <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white leading-none">
                Register Your Gym
              </h1>
              <p className="text-xs text-zinc-400 mt-1 truncate">{userEmail || 'One-time live workspace setup'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="p-2 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 text-zinc-400 hover:text-red-400 transition shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-500/12 border border-red-500/35 text-red-200 text-xs">
            <AlertTriangle size={15} className="text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="setup-gym-name" className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Gym Name <span className="text-[#FF5500]">*</span>
            </label>
            <input
              id="setup-gym-name"
              placeholder="Enter your gym name"
              required
              value={gymName}
              onChange={(e) => setGymName(e.target.value)}
              className="w-full input-dark rounded-xl px-3.5 py-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="setup-upi-id" className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              UPI ID <span className="text-zinc-500 font-normal normal-case">(optional — for reminders &amp; receipts)</span>
            </label>
            <input
              id="setup-upi-id"
              placeholder="yourgym@bank"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full input-dark rounded-xl px-3.5 py-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#FF5500] hover:bg-[#FF6B1F] disabled:opacity-60 text-[#0A0A0C] font-athletic text-lg font-black tracking-wider py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-[#FF5500]/20 transition"
          >
            {submitting
              ? 'CREATING WORKSPACE…'
              : FEATURE_FLAGS.enforceApprovalGate
              ? 'SUBMIT FOR APPROVAL'
              : 'LAUNCH GYM FLOOR'}
            {!submitting && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="pt-2 border-t border-white/8 space-y-1.5 text-center">
          <p className="text-[11px] text-zinc-400">
            {FEATURE_FLAGS.enforceApprovalGate
              ? 'New workspaces start in review mode with a 5-member Free Tier once approved.'
              : 'Free open access during testing — start managing your gym immediately.'}
          </p>
          <p className="text-[11px] font-mono text-zinc-500">
            <a href="/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
              Privacy Policy
            </a>
            {' • '}
            <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
              Terms &amp; Disclaimer
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
