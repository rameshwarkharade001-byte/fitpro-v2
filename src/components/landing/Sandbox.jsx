import { useState } from 'react'
import { Terminal, CheckCircle2, Play, ArrowRight, ShieldCheck } from 'lucide-react'
import { SANDBOX_PRESETS } from '../../lib/constants'

const TONE_CLASSES = {
  emerald: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  orange: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
  cyan: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
}

export default function Sandbox({ onStartDemo }) {
  const [selected, setSelected] = useState(SANDBOX_PRESETS[0])
  const [executing, setExecuting] = useState(false)
  const [runCount, setRunCount] = useState(1)

  function selectPreset(preset) {
    setExecuting(true)
    setSelected(preset)
    setTimeout(() => {
      setExecuting(false)
      setRunCount((c) => c + 1)
    }, 260)
  }

  return (
    <section id="sandbox" className="max-w-6xl mx-auto px-4 py-12 sm:py-16 space-y-6">
      <div className="text-center space-y-2.5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-orange-500/12 text-orange-400 border border-orange-500/25">
          <Terminal size={12} /> Interactive Automation Inspector
        </span>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          Zero-Login Autopilot Sandbox
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto">
          Tap any workflow below to inspect the exact Postgres trigger, QR verification, WhatsApp automation, and multi-tenant RLS guard running under the hood.
        </p>
      </div>

      <div className="glass-card rounded-3xl p-4 sm:p-6 lg:p-8 grid lg:grid-cols-12 gap-5 sm:gap-6">
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <p className="text-xs font-bold text-zinc-300 flex items-center gap-2 uppercase tracking-wider">
              <Play size={13} className="text-orange-400" /> Select Live Workflow
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {SANDBOX_PRESETS.map((preset) => {
                const active = selected.id === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className={`text-left p-3.5 rounded-2xl border text-xs sm:text-[13px] font-semibold transition flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-orange-500/14 border-orange-500/60 text-white shadow-lg shadow-orange-500/10'
                        : 'bg-[#131826]/80 border-white/8 text-zinc-300 hover:border-white/20 hover:bg-[#171e30]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base shrink-0">{preset.emoji}</span>
                      <span className="truncate">{preset.label}</span>
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">{preset.latency}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onStartDemo}
            className="w-full bg-orange-500 hover:bg-orange-400 text-[#090b10] font-bold py-3.5 px-4 rounded-2xl text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-xl shadow-orange-500/20"
          >
            Open Full Interactive Dashboard <ArrowRight size={16} />
          </button>
        </div>

        <div className="lg:col-span-7 bg-[#080a0f] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <span className="text-[11px] font-mono text-zinc-400 truncate">{selected.tag}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-mono text-zinc-500">exec #{runCount}</span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${TONE_CLASSES[selected.tone]}`}>
                {executing ? 'RUNNING…' : selected.status}
              </span>
            </div>
          </div>

          <pre className="bg-[#0d111a] border border-white/6 rounded-xl p-3.5 text-[11px] sm:text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed">
            <code>{selected.sql}</code>
          </pre>

          <div className={`space-y-2.5 transition-opacity duration-200 ${executing ? 'opacity-40' : 'opacity-100'}`}>
            <p className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
              {selected.title}
            </p>
            <div className="space-y-2">
              {selected.details.map((line, i) => (
                <p key={i} className="text-xs font-mono text-zinc-300 flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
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
