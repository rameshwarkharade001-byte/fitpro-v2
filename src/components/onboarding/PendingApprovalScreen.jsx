import { useState } from 'react'
import { Clock, ShieldAlert, RefreshCw, LogOut, Mail, Play, CheckCircle2 } from 'lucide-react'

export default function PendingApprovalScreen({
  gym,
  userEmail,
  approvalStatus = 'pending',
  planTier = 'free',
  memberLimit = 5,
  onRefresh,
  onOpenDemo,
  onSignOut,
}) {
  const [checking, setChecking] = useState(false)
  const isSuspended = approvalStatus === 'suspended'

  async function handleCheck() {
    setChecking(true)
    await onRefresh?.()
    setChecking(false)
  }

  return (
    <div className="min-h-dvh bg-[#0A0A0C] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className={`pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[340px] blur-[120px] -z-10 ${isSuspended ? 'bg-red-500/14' : 'bg-[#FF5500]/14'}`} />

      <div className="w-full max-w-lg gym-card rounded-3xl p-6 sm:p-8 space-y-6 animate-scale-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
              isSuspended
                ? 'bg-red-500/15 border-red-500/40 text-red-400'
                : 'bg-[#FF5500]/15 border-[#FF5500]/40 text-[#FF7A33]'
            }`}>
              {isSuspended ? <ShieldAlert size={24} /> : <Clock size={24} />}
            </div>
            <div className="min-w-0">
              <span className={`inline-block font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2 py-0.5 rounded border mb-1 ${
                isSuspended
                  ? 'bg-red-500/15 border-red-500/40 text-red-300'
                  : 'bg-[#FF5500]/15 border-[#FF5500]/40 text-[#FF7A33]'
              }`}>
                {isSuspended ? 'Workspace Suspended' : 'Pending Approval'}
              </span>
              <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white leading-none truncate">
                {gym?.gym_name || 'Your Gym Workspace'}
              </h1>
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

        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
          {isSuspended
            ? 'Your gym workspace is currently suspended. Operational writes are paused by server-side RLS policies. Please contact RK Tech Solutions for account review or data export assistance.'
            : 'Your gym registration has been received and is awaiting admin approval before live records can be created or modified. This gate is enforced directly in PostgreSQL.'}
        </p>

        <div className="bg-[#0C0C10] border border-white/8 rounded-2xl p-4 space-y-2.5 text-xs font-mono">
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500">OWNER EMAIL</span>
            <span className="text-zinc-200 truncate">{userEmail || '—'}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500">APPROVAL STATUS</span>
            <span className={isSuspended ? 'text-red-400 font-bold uppercase' : 'text-[#FF7A33] font-bold uppercase'}>
              {approvalStatus}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500">STARTING PLAN</span>
            <span className="text-[#A3E635] font-bold uppercase">
              {planTier} • UP TO {memberLimit} MEMBERS
            </span>
          </div>
        </div>

        {!isSuspended && (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-[#0C0C10] border border-[#A3E635]/30 rounded-xl p-2.5 space-y-1">
              <CheckCircle2 size={15} className="text-[#A3E635] mx-auto" />
              <p className="text-[10px] font-mono text-zinc-200 font-bold">01 REGISTERED</p>
            </div>
            <div className="bg-[#FF5500]/10 border border-[#FF5500]/40 rounded-xl p-2.5 space-y-1">
              <Clock size={15} className="text-[#FF7A33] mx-auto" />
              <p className="text-[10px] font-mono text-[#FF7A33] font-bold">02 REVIEW</p>
            </div>
            <div className="bg-[#0C0C10] border border-white/8 rounded-xl p-2.5 space-y-1 opacity-60">
              <CheckCircle2 size={15} className="text-zinc-500 mx-auto" />
              <p className="text-[10px] font-mono text-zinc-400 font-bold">03 LIVE FLOOR</p>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            disabled={checking}
            onClick={handleCheck}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FF5500] hover:bg-[#FF6B1F] disabled:opacity-60 text-[#0A0A0C] font-athletic text-base font-black tracking-wider py-3 px-4 rounded-xl transition"
          >
            <RefreshCw size={16} className={checking ? 'animate-spin' : ''} />
            {checking ? 'CHECKING…' : 'CHECK STATUS'}
          </button>

          {onOpenDemo && (
            <button
              type="button"
              onClick={onOpenDemo}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#A3E635]/14 hover:bg-[#A3E635]/24 border border-[#A3E635]/35 text-[#A3E635] font-athletic text-base font-black tracking-wider py-3 px-4 rounded-xl transition"
            >
              <Play size={15} /> TRY DEMO
            </button>
          )}
        </div>

        <div className="pt-2 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-zinc-500">
          <a
            href={`mailto:rameshwarkharade001@gmail.com?subject=${encodeURIComponent(`FITPRO Workspace Approval: ${gym?.gym_name || ''}`)}`}
            className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition"
          >
            <Mail size={13} className="text-[#A3E635]" /> Contact RK Tech Solutions
          </a>
          <div className="flex items-center gap-2">
            <a href="/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
              Privacy
            </a>
            <span>•</span>
            <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
              Terms
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
