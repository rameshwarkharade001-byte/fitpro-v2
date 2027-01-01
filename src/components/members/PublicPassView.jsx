import { QRCodeSVG } from 'qrcode.react'
import { Dumbbell, Timer, HeartPulse, ShieldCheck } from 'lucide-react'
import { formatDate, formatPassCode, getMemberStatus } from '../../lib/formatters'
import { StatusBadge, BatchBadge } from '../ui/Badge'

export default function PublicPassView({ passData }) {
  const status = getMemberStatus(passData)
  const serial = formatPassCode(passData.id)

  return (
    <div className="min-h-dvh bg-[#0A0A0C] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[520px] h-[300px] bg-[#FF5500]/12 blur-[120px] -z-10" />

      <div className="w-full max-w-sm gym-pass-card rounded-3xl overflow-hidden shadow-2xl animate-scale-in">
        <div className={`h-2 ${status.key === 'expired' ? 'stripe-expired bg-red-500/40' : 'bg-gradient-to-r from-[#FF5500] to-[#A3E635]'}`} />

        <div className="p-6 text-center space-y-5">
          <div className="flex items-center justify-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF5500] flex items-center justify-center text-[#0A0A0C]">
              <Dumbbell size={19} strokeWidth={2.7} />
            </div>
            <div className="text-left min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#FF7A33] font-bold">
                Digital Gym ID Pass
              </p>
              <h1 className="font-athletic text-2xl font-black text-white leading-none truncate">
                {passData.gym_name}
              </h1>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <StatusBadge {...status} />
            <BatchBadge batch={passData.batch} />
          </div>

          <div className="mx-auto w-fit bg-white p-4 rounded-2xl shadow-2xl shadow-black/60">
            <QRCodeSVG value={passData.id} size={196} level="M" includeMargin={false} />
          </div>

          <div className="space-y-1">
            <h2 className="font-athletic text-3xl font-black text-white tracking-wide leading-none">
              {passData.full_name}
            </h2>
            <p className="text-[11px] font-mono text-zinc-400">
              {serial} • {passData.plan_months}M PLAN
            </p>
          </div>

          <div className="space-y-1.5 bg-[#09090B] border border-white/8 rounded-2xl p-3 text-left">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className={`font-bold flex items-center gap-1 ${status.daysTextClass}`}>
                <Timer size={13} /> {status.detail.toUpperCase()}
              </span>
              <span className="text-zinc-400">EXP {formatDate(passData.expiry_date)}</span>
            </div>
            <div className="h-2 w-full bg-[#1C1C22] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${status.barClass}`}
                style={{ width: `${status.progressPct}%` }}
              />
            </div>
          </div>

          {passData.plan_name && (
            <div className="bg-[#0C0C10] border border-white/8 rounded-xl px-3.5 py-2.5 flex items-center justify-center gap-2 text-xs text-zinc-200">
              <HeartPulse size={15} className="text-[#A3E635] shrink-0" />
              <span className="truncate font-semibold">{passData.plan_name}</span>
            </div>
          )}

          <p className="text-[10px] font-mono text-zinc-500 flex items-center justify-center gap-1.5 pt-1">
            <ShieldCheck size={12} className="text-[#A3E635]" />
            FITPRO • READ-ONLY VERIFIED PASS
          </p>
        </div>
      </div>

      <a
        href="/"
        className="mt-5 text-[11px] font-mono text-zinc-500 hover:text-[#FF7A33] transition"
      >
        Manage your gym with FITPRO →
      </a>
    </div>
  )
}
