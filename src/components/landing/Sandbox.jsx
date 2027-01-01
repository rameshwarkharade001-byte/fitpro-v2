import { useState } from 'react'
import { Terminal, CheckCircle2, ArrowRight, ShieldCheck, Zap } from 'lucide-react'
import { ENGINE_SPECS } from '../../lib/constants'

const TONE_CLASSES = {
  lime: 'text-[#A3E635] border-[#A3E635]/35 bg-[#A3E635]/10',
  volt: 'text-[#FF7A33] border-[#FF5500]/40 bg-[#FF5500]/12',
}

export default function Sandbox({ onOpenAuth }) {
  const [selected, setSelected] = useState(ENGINE_SPECS[0])

  return (
    <section id="engine" className="max-w-6xl mx-auto px-4 py-12 sm:py-16 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1 rounded bg-[#FF5500]/12 text-[#FF7A33] border border-[#FF5500]/30">
          <Terminal size={12} /> Live Supabase Engine Specs
        </span>
        <h2 className="font-athletic text-3xl sm:text-5xl font-black text-white">
          Zero Mock Data. Pure Automation.
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto">
          Inspect the exact PostgreSQL triggers, QR gate checks, and row-level privacy policies powering your gym workspace.
        </p>
      </div>

      <div className="gym-card rounded-3xl p-4 sm:p-6 lg:p-8 grid lg:grid-cols-12 gap-5 sm:gap-6">
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <p className="font-athletic text-sm font-extrabold text-zinc-300 flex items-center gap-1.5 tracking-wider">
              <Zap size={14} className="text-[#FF5500]" /> Select System Workflow
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {ENGINE_SPECS.map((spec) => {
                const active = selected.id === spec.id
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setSelected(spec)}
                    className={`text-left p-3.5 rounded-2xl border text-xs sm:text-sm font-bold transition flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[#FF5500]/14 border-[#FF5500] text-white'
                        : 'bg-[#0C0C0F] border-white/8 text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    <span className="truncate">{spec.label}</span>
                    <span className={`text-[10px] font-mono shrink-0 ${active ? 'text-[#A3E635]' : 'text-zinc-500'}`}>
                      {spec.status}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="w-full bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-base font-black tracking-wider py-3 px-4 rounded-2xl transition flex items-center justify-center gap-2 shadow-xl shadow-[#FF5500]/20"
          >
            Connect Your Gym Now <ArrowRight size={17} />
          </button>
        </div>

        <div className="lg:col-span-7 bg-[#08080A] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
            <span className="text-[11px] font-mono text-zinc-400">{selected.tag}</span>
            <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded border ${TONE_CLASSES[selected.tone]}`}>
              {selected.status}
            </span>
          </div>

          <pre className="bg-[#0F0F13] border border-white/8 rounded-xl p-3.5 text-[11px] sm:text-xs font-mono text-[#A3E635] overflow-x-auto leading-relaxed">
            <code>{selected.sql}</code>
          </pre>

          <div className="space-y-2.5">
            <p className="font-athletic text-xl font-extrabold text-white flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#A3E635] shrink-0" />
              {selected.title}
            </p>
            <div className="space-y-2">
              {selected.details.map((line, i) => (
                <p key={i} className="text-xs font-mono text-zinc-300 flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 size={14} className="text-[#A3E635] shrink-0 mt-0.5" />
                  <span className="min-w-0 break-words">{line}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
