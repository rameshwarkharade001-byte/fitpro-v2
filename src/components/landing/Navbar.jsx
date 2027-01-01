import { Dumbbell } from 'lucide-react'

export default function Navbar({ onOpenAuth, onStartDemo }) {
  return (
    <header className="sticky top-2 z-30 px-3 sm:px-6 mt-3">
      <nav className="max-w-6xl mx-auto bg-[#0f1420]/88 backdrop-blur-xl border border-white/10 rounded-2xl px-3.5 sm:px-5 py-2.5 flex justify-between items-center gap-3 shadow-2xl shadow-black/50">
        <a href="#top" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-[#090b10] shadow-lg shadow-orange-500/25 shrink-0">
            <Dumbbell size={18} strokeWidth={2.5} />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-extrabold tracking-[0.12em] text-sm sm:text-base text-white">FITPRO</span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 rounded-full hidden sm:inline whitespace-nowrap">
              v2 Autopilot
            </span>
          </div>
        </a>

        <div className="hidden md:flex items-center gap-7 text-xs font-semibold text-zinc-400">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#sandbox" className="hover:text-white transition">Live Sandbox</a>
          <a href="#metrics" className="hover:text-white transition">Benchmarks</a>
          <button type="button" onClick={onStartDemo} className="hover:text-cyan-400 transition cursor-pointer">
            Interactive Demo
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="text-xs font-semibold text-zinc-200 hover:text-white px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition whitespace-nowrap"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="bg-orange-500 hover:bg-orange-400 text-[#090b10] font-bold text-xs px-3.5 py-2 rounded-xl shadow-lg shadow-orange-500/25 transition whitespace-nowrap"
          >
            Launch Gym
          </button>
        </div>
      </nav>
    </header>
  )
}
