import { Dumbbell } from 'lucide-react'

export default function Navbar({ onOpenAuth, onOpenDemo }) {
  return (
    <header className="sticky top-2 z-30 px-3 sm:px-6 mt-3">
      <nav className="max-w-6xl mx-auto bg-[#111115]/95 backdrop-blur-xl border border-white/10 rounded-2xl px-3 sm:px-5 py-2.5 flex justify-between items-center gap-2 sm:gap-3 shadow-2xl shadow-black/70">
        <a href="#top" className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shadow-lg shadow-[#FF5500]/25 shrink-0">
            <Dumbbell size={18} strokeWidth={2.7} />
          </div>
          <span className="font-athletic font-black text-lg sm:text-2xl text-white tracking-[0.04em] sm:tracking-[0.08em] leading-none whitespace-nowrap">
            FIT<span className="text-[#FF5500]">PRO</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-zinc-400">
          <a href="#features" className="hover:text-[#FF5500] transition">Floor Tools</a>
          <a href="#engine" className="hover:text-[#A3E635] transition">Autopilot Engine</a>
          <a href="#benchmarks" className="hover:text-white transition">Architecture</a>
          {onOpenDemo && (
            <button
              type="button"
              onClick={onOpenDemo}
              className="hover:text-[#A3E635] text-[#A3E635]/90 transition uppercase cursor-pointer"
            >
              Live Demo
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="text-[11px] sm:text-xs font-bold text-zinc-200 hover:text-white px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-white/12 bg-white/5 hover:bg-white/10 transition whitespace-nowrap"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-xs sm:text-sm font-black tracking-wider px-3 sm:px-4 py-1.5 rounded-xl shadow-lg shadow-[#FF5500]/25 transition whitespace-nowrap"
          >
            <span className="sm:hidden">Launch</span>
            <span className="hidden sm:inline">Launch Gym</span>
          </button>
        </div>
      </nav>
    </header>
  )
}
