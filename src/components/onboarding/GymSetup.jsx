import { useState } from 'react'
import { Dumbbell, AlertTriangle, LogOut, ArrowRight } from 'lucide-react'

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
    <div className="min-h-dvh bg-[#090b10] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[360px] bg-orange-500/15 blur-[110px] -z-10" />
      <div className="w-full max-w-md glass-card rounded-3xl p-6 sm:p-8 space-y-6 animate-scale-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-[#090b10] shadow-lg shadow-orange-500/25 shrink-0">
              <Dumbbell size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">Setup Your Gym</h1>
              <p className="text-xs text-zinc-400 mt-0.5 truncate">{userEmail || 'One-time workspace setup'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white transition"
          >
            <LogOut size={16} />
          </button>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-200 text-xs">
            <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="setup-gym-name" className="text-xs font-semibold text-zinc-300">
              Gym Name <span className="text-orange-400">*</span>
            </label>
            <input
              id="setup-gym-name"
              placeholder="e.g. Royal Fitness Studio"
              required
              value={gymName}
              onChange={(e) => setGymName(e.target.value)}
              className="w-full input-dark rounded-xl px-3.5 py-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="setup-upi-id" className="text-xs font-semibold text-zinc-300">
              UPI ID <span className="text-zinc-500 font-normal">(optional — shown in WhatsApp reminders &amp; receipts)</span>
            </label>
            <input
              id="setup-upi-id"
              placeholder="e.g. royalfitness@okaxis"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full input-dark rounded-xl px-3.5 py-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-[#090b10] font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-xl shadow-orange-500/20 transition"
          >
            {submitting ? 'Creating Workspace…' : 'Launch Gym Dashboard'}
            {!submitting && <ArrowRight size={16} />}
          </button>
        </form>
      </div>
    </div>
  )
}
