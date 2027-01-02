import { useState } from 'react'
import { Dumbbell, Lock, Eye, EyeOff, AlertTriangle, CheckCircle2, LogOut } from 'lucide-react'

export default function ResetPasswordScreen({ hasSession = true, onUpdatePassword, onCancel }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!hasSession) {
      setError('Reset session expired or invalid. Return to Sign In and request a fresh link.')
      return
    }
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match. Please re-enter carefully.')
      return
    }
    setSaving(true)
    const res = await onUpdatePassword(password)
    setSaving(false)
    if (res?.error) setError(res.error)
  }

  return (
    <div className="min-h-dvh bg-[#0A0A0C] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[560px] h-[340px] bg-[#FF5500]/14 blur-[120px] -z-10" />
      <div className="w-full max-w-md gym-card rounded-3xl p-6 sm:p-8 space-y-6 animate-scale-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shadow-lg shadow-[#FF5500]/25 shrink-0">
              <Dumbbell size={24} strokeWidth={2.7} />
            </div>
            <div>
              <h1 className="font-athletic text-3xl font-black text-white leading-none">Set New Password</h1>
              <p className="text-xs text-zinc-400 mt-1">Secure your FITPRO owner account</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel and return to sign in"
            className="p-2 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 text-zinc-400 hover:text-red-400 transition shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>

        {!hasSession && (
          <div role="status" className="flex items-start gap-2 p-3 rounded-xl bg-[#FF5500]/12 border border-[#FF5500]/35 text-orange-100 text-xs leading-relaxed">
            <AlertTriangle size={15} className="text-[#FF5500] shrink-0 mt-0.5" />
            <span>Open the password reset link directly from your email inbox to activate this recovery session.</span>
          </div>
        )}

        {error && (
          <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-500/12 border border-red-500/35 text-red-200 text-xs">
            <AlertTriangle size={15} className="text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              New Password
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                id="new-password"
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full input-dark rounded-xl pl-10 pr-10 py-3 text-sm"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                id="confirm-password"
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full input-dark rounded-xl pl-10 pr-4 py-3 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#FF5500] hover:bg-[#FF6B1F] disabled:opacity-60 text-[#0A0A0C] font-athletic text-lg font-black tracking-wider py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-[#FF5500]/20 transition"
          >
            <CheckCircle2 size={18} />
            {saving ? 'UPDATING PASSWORD…' : 'UPDATE PASSWORD & CONTINUE'}
          </button>
        </form>

        <p className="text-[11px] font-mono text-zinc-500 text-center pt-1 border-t border-white/8">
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
  )
}
