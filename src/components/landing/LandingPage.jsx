import {
  ArrowRight,
  QrCode,
  MessageCircle,
  IndianRupee,
  BarChart3,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  FileSpreadsheet,
  HeartPulse,
  Dumbbell,
} from 'lucide-react'
import Navbar from './Navbar'
import Sandbox from './Sandbox'

const FEATURES = [
  {
    icon: <QrCode size={20} />,
    accent: 'text-cyan-400 bg-cyan-500/12 border-cyan-500/25',
    title: 'Live Camera QR Gate',
    desc: 'Scan member passes with any phone camera. Instant ACTIVE / EXPIRED flash banner, audio chime, haptic buzz, and zero biometric hardware cost.',
  },
  {
    icon: <IndianRupee size={20} />,
    accent: 'text-orange-400 bg-orange-500/12 border-orange-500/25',
    title: 'Auto-Extend Fee Engine',
    desc: 'One tap on Paid inserts into Supabase payments and fires Postgres triggers to calculate the new expiry date automatically.',
  },
  {
    icon: <ReceiptText size={20} />,
    accent: 'text-emerald-400 bg-emerald-500/12 border-emerald-500/25',
    title: 'Digital Receipts + WhatsApp',
    desc: 'Generate clean printable PDF receipts with Gym Name, amount, and expiry date, and send them over WhatsApp in one tap.',
  },
  {
    icon: <BarChart3 size={20} />,
    accent: 'text-cyan-400 bg-cyan-500/12 border-cyan-500/25',
    title: 'Profit & Batch Analytics',
    desc: 'Interactive Revenue vs. Expense charts, morning vs. evening batch attendance breakdown, and complete payment audit logs.',
  },
  {
    icon: <HeartPulse size={20} />,
    accent: 'text-orange-400 bg-orange-500/12 border-orange-500/25',
    title: 'Desi Diet & BMI Tracker',
    desc: 'Built-in Indian workout & veg/non-veg diet templates, Asian-cutoff BMI progress logger, and 1-click WhatsApp plan sharing.',
  },
  {
    icon: <FileSpreadsheet size={20} />,
    accent: 'text-emerald-400 bg-emerald-500/12 border-emerald-500/25',
    title: 'CRM, Alerts & CSV Export',
    desc: 'Track walk-in enquiries, convert leads into members in 1 tap, guard duplicate fee reminders, and export Excel-ready CSVs.',
  },
]

const BENCHMARKS = [
  { label: 'Auto-Extend Accuracy', value: '100%', sub: 'PostgreSQL Trigger', tone: 'text-emerald-400' },
  { label: 'QR Check-In Speed', value: '0.02s', sub: 'Zero Hardware Cost', tone: 'text-cyan-400' },
  { label: 'Fee Reminder Lead', value: '2 Days', sub: '1-Tap WhatsApp Alert', tone: 'text-orange-400' },
  { label: 'Cross-Gym Leak Rate', value: '0.00%', sub: 'Strict RLS Isolation', tone: 'text-emerald-400' },
]

export default function LandingPage({ onOpenAuth, onStartDemo }) {
  return (
    <div id="top" className="min-h-dvh bg-[#090b10] text-white selection:bg-orange-500/30 relative overflow-x-clip">
      {/* Ambient top lighting */}
      <div className="pointer-events-none fixed top-[-80px] left-1/2 -translate-x-1/2 w-[min(920px,130vw)] h-[440px] bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.16),rgba(6,182,212,0.10)_45%,transparent_72%)] blur-3xl -z-10" />

      {/* Top status bar */}
      <div className="bg-[#0e131e] border-b border-white/8 text-[10px] sm:text-xs text-center py-2 px-3 text-zinc-300 tracking-wide">
        <span className="text-emerald-400 font-bold">FITPRO v2 LIVE:</span> Camera QR Scanner • Auto-Extend Triggers • Digital PDF Receipts • WhatsApp Automation • RLS Privacy
      </div>

      <Navbar onOpenAuth={onOpenAuth} onStartDemo={onStartDemo} />

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 pt-12 sm:pt-18 pb-10 text-center space-y-6 animate-fade-up">
        <p className="text-[11px] sm:text-xs font-mono font-semibold text-cyan-400 tracking-[0.2em] uppercase">
          Built for Modern Indian Gym Owners
        </p>

        <h1 className="text-[34px] sm:text-6xl lg:text-[66px] font-extrabold tracking-[-0.035em] leading-[1.06] max-w-4xl mx-auto">
          Run Your Gym on Autopilot.{' '}
          <span className="text-orange-400">Zero</span> Fee Leakage.
        </h1>

        <p className="text-zinc-400 max-w-2xl mx-auto text-sm sm:text-base lg:text-lg leading-relaxed">
          Replace notebooks and expensive biometric machines with a single lightning-fast OS. Live QR camera gate, automatic validity extension, WhatsApp receipts, profit charts, and Indian diet plan sharing.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-3 pt-2 max-w-xl mx-auto sm:max-w-none">
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="bg-orange-500 hover:bg-orange-400 text-[#090b10] font-bold text-sm px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-orange-500/25 transition"
          >
            Launch Free Gym <ArrowRight size={17} />
          </button>
          <button
            type="button"
            onClick={onStartDemo}
            className="bg-[#131926] hover:bg-[#1a2234] border border-white/14 text-white font-semibold text-sm px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition"
          >
            <Sparkles size={16} className="text-cyan-400" />
            Open Live Demo Dashboard
          </button>
          <a
            href="#sandbox"
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-semibold text-sm px-5 py-3.5 rounded-2xl flex items-center justify-center transition"
          >
            Inspect Sandbox
          </a>
        </div>

        {/* 3-Step Architecture Flow */}
        <div className="grid sm:grid-cols-3 gap-3.5 pt-8 text-left">
          <div className="glass-card rounded-2xl p-5 space-y-1.5">
            <p className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">Step 01</p>
            <p className="text-sm font-bold text-white">Member QR &amp; Walk-In CRM</p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Generate downloadable QR passes, manage morning/evening batches, and convert walk-in enquiries in one tap.
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5 space-y-1.5 ring-1 ring-orange-500/35">
            <p className="text-[11px] font-mono text-orange-400 uppercase tracking-wider">Step 02 • Core Engine</p>
            <p className="text-sm font-bold text-white">FitPro v2 Autopilot Core</p>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Postgres triggers auto-extend expiry dates, RLS locks down every tenant row, and WhatsApp reminders fire cleanly.
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5 space-y-1.5">
            <p className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">Step 03</p>
            <p className="text-sm font-bold text-white">Owner Profit &amp; Receipts</p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Live net profit dashboards, revenue vs. expense trends, instant PDF receipts, and CSV exports built for growth.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-12 sm:py-16 space-y-8">
        <div className="text-center space-y-2.5">
          <span className="text-[10px] font-bold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-cyan-500/12 text-cyan-400 border border-cyan-500/25">
            Everything Gym Owners Actually Use
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Built to Beat Every Legacy Gym App
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feat) => (
            <div key={feat.title} className="glass-card glass-card-interactive rounded-2xl p-5 space-y-3">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${feat.accent}`}>
                {feat.icon}
              </div>
              <h3 className="text-base font-bold text-white">{feat.title}</h3>
              <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sandbox */}
      <Sandbox onStartDemo={onStartDemo} />

      {/* Benchmarks */}
      <section id="metrics" className="max-w-6xl mx-auto px-4 py-12 sm:py-16 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-bold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-400 border border-emerald-500/25">
            Audited Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Engineered for Speed &amp; Privacy</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {BENCHMARKS.map((item) => (
            <div key={item.label} className="glass-card rounded-2xl p-5 text-center space-y-1">
              <p className="text-[11px] sm:text-xs text-zinc-400 font-medium">{item.label}</p>
              <p className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${item.tone}`}>{item.value}</p>
              <p className="text-[10px] sm:text-[11px] font-mono text-zinc-500">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="glass-card rounded-3xl p-6 sm:p-10 text-center space-y-4 border-orange-500/25">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-[#090b10] shadow-lg shadow-orange-500/25">
            <Dumbbell size={24} strokeWidth={2.5} />
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">
            Ready to upgrade your gym floor today?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
            Set up your gym in 30 seconds with private multi-tenant cloud sync, or test every pro feature right now with zero signup.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="bg-orange-500 hover:bg-orange-400 text-[#090b10] font-bold text-sm px-6 py-3 rounded-xl transition shadow-lg shadow-orange-500/20"
            >
              Create Free Owner Account
            </button>
            <button
              type="button"
              onClick={onStartDemo}
              className="bg-white/6 hover:bg-white/12 border border-white/12 text-white font-semibold text-sm px-6 py-3 rounded-xl transition"
            >
              Try Live Demo First
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/8 py-6 px-4 text-center text-[11px] text-zinc-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            FitPro v2 Autonomous Gym OS • Multi-Tenant RLS Secured
          </span>
          <span className="flex items-center gap-1.5">
            <MessageCircle size={13} className="text-emerald-400" />
            Made for Indian Fitness Studios
          </span>
        </div>
      </footer>
    </div>
  )
}
