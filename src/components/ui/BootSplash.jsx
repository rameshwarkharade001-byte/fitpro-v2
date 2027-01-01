import { Dumbbell } from 'lucide-react'

export default function BootSplash() {
  return (
    <div className="min-h-dvh bg-[#0A0A0C] flex flex-col items-center justify-center text-white relative overflow-hidden px-4">
      <div className="absolute w-72 h-72 bg-[#FF5500]/16 blur-[120px] rounded-full animate-soft-pulse" />

      <div className="relative flex flex-col items-center gap-5 animate-fade-up">
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl bg-[#FF5500]/35 blur-xl animate-pulse" />
          <div className="relative w-18 h-18 rounded-2xl bg-[#FF5500] flex items-center justify-center shadow-2xl shadow-[#FF5500]/30">
            <Dumbbell className="text-[#0A0A0C]" size={36} strokeWidth={2.8} />
          </div>
        </div>

        <div className="text-center space-y-1">
          <h1 className="font-athletic text-4xl sm:text-5xl font-black tracking-[0.12em] leading-none">
            FIT<span className="text-[#FF5500]">PRO</span>
          </h1>
          <p className="text-[11px] font-mono text-zinc-400 tracking-[0.26em] uppercase">
            Connecting Live Gym Cloud
          </p>
        </div>

        <div className="w-48 h-1.5 bg-[#1D1D22] rounded-full overflow-hidden">
          <div className="w-1/2 h-full rounded-full bg-gradient-to-r from-[#FF5500] to-[#A3E635] animate-pulse-bar" />
        </div>
      </div>
    </div>
  )
}
