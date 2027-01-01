import { Dumbbell } from 'lucide-react'

export default function BootSplash() {
  return (
    <div className="min-h-dvh bg-[#090b10] flex flex-col items-center justify-center text-white relative overflow-hidden px-4">
      <div className="absolute w-80 h-80 bg-orange-500/20 blur-[120px] rounded-full animate-soft-pulse" />
      <div className="absolute w-64 h-64 bg-cyan-500/12 blur-[100px] rounded-full translate-x-24 translate-y-20 animate-soft-pulse" />

      <div className="relative flex flex-col items-center gap-5 animate-fade-up">
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl bg-orange-500/40 blur-xl animate-pulse" />
          <div className="relative w-18 h-18 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-400 to-orange-600 flex items-center justify-center shadow-2xl shadow-orange-500/35 ring-1 ring-white/25">
            <Dumbbell className="text-[#090b10]" size={34} strokeWidth={2.5} />
          </div>
        </div>

        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[0.2em]">
            FITPRO <span className="text-orange-400">OS</span>
          </h1>
          <p className="text-[11px] font-mono text-zinc-400 tracking-[0.22em] uppercase">
            Initializing Autopilot Engine v2
          </p>
        </div>

        <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div className="w-1/2 h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-300 to-cyan-400 animate-pulse-bar" />
        </div>
      </div>
    </div>
  )
}
