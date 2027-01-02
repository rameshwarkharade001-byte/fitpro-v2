import {
  ArrowRight,
  QrCode,
  Flame,
  Trophy,
  HeartPulse,
  ReceiptText,
  ShieldCheck,
  Dumbbell,
  Timer,
  FileSpreadsheet,
} from 'lucide-react'
import Navbar from './Navbar'
import Sandbox from './Sandbox'

const FEATURES = [
  {
    icon: <QrCode size={21} />,
    accent: 'text-[#A3E635] bg-[#A3E635]/12 border-[#A3E635]/30',
    title: 'Live Camera QR Gate',
    desc: 'Scan digital gym ID passes from any phone camera. Instant Lime ACTIVE, Orange EXPIRING, and Red EXPIRED flashes with sound alerts.',
  },
  {
    icon: <Flame size={21} />,
    accent: 'text-[#FF5500] bg-[#FF5500]/12 border-[#FF5500]/30',
    title: 'Front-Desk Command Bar',
    desc: 'Built for busy morning & evening rushes: 1-tap QR Check-In, New Admission, Collect Fee, and Pending Dues right at the top.',
  },
  {
    icon: <ReceiptText size={21} />,
    accent: 'text-[#A3E635] bg-[#A3E635]/12 border-[#A3E635]/30',
    title: 'Auto-Extend & PDF Receipts',
    desc: 'Collecting a fee fires your Supabase trigger to extend membership validity automatically and generates a WhatsApp-ready receipt.',
  },
  {
    icon: <Trophy size={21} />,
    accent: 'text-[#FF5500] bg-[#FF5500]/12 border-[#FF5500]/30',
    title: 'Live Profit & Batch Pulse',
    desc: '100% real-time revenue vs. expense trends and morning/evening batch turnout pulled straight from your gym database.',
  },
  {
    icon: <HeartPulse size={21} />,
    accent: 'text-[#A3E635] bg-[#A3E635]/12 border-[#A3E635]/30',
    title: 'Indian Diet & BMI Tracker',
    desc: 'Assign Veg/Non-Veg Indian meal plans & workout splits, track weight/BMI progress locally, and share updates over WhatsApp.',
  },
  {
    icon: <FileSpreadsheet size={21} />,
    accent: 'text-[#FF5500] bg-[#FF5500]/12 border-[#FF5500]/30',
    title: 'Walk-in CRM & CSV Export',
    desc: 'Log every gym tour lead, convert enquiries into admissions in 1 tap, and export Excel-ready CSV backups anytime.',
  },
]

const SPECS = [
  { label: 'Database Sync', value: '100% LIVE', sub: 'Zero Mock Data', tone: 'text-[#A3E635]' },
  { label: 'Hardware Needed', value: '₹0 COST', sub: 'Phone Camera QR', tone: 'text-[#FF5500]' },
  { label: 'Check-In Guard', value: 'UNIQUE', sub: 'No Duplicate Scans', tone: 'text-[#A3E635]' },
  { label: 'Data Isolation', value: 'STRICT RLS', sub: '6 Protected Tables', tone: 'text-white' },
]

export default function LandingPage({ onOpenAuth, onNavigate, onOpenDemo }) {
  function go(e, path) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    if (onNavigate) {
      e.preventDefault()
      onNavigate(path)
    }
  }

  return (
    <div id="top" className="min-h-dvh bg-[#0A0A0C] text-white selection:bg-[#FF5500]/30 relative overflow-x-clip">
      {/* Subtle athletic top spotlight */}
      <div className="pointer-events-none fixed top-[-90px] left-1/2 -translate-x-1/2 w-[min(860px,130vw)] h-[380px] bg-[radial-gradient(ellipse_at_center,rgba(255,85,0,0.14),rgba(163,230,53,0.06)_48%,transparent_72%)] blur-3xl -z-10" />

      {/* Top Strip */}
      <div className="bg-[#111115] border-b border-white/8 text-[10px] sm:text-xs text-center py-2 px-3 text-zinc-300 font-mono tracking-wide uppercase">
        <span className="text-[#A3E635] font-bold">● LIVE CLOUD</span> — Digital Gym IDs • QR Gate Scanner • Auto-Extend Billing • WhatsApp Receipts
      </div>

      <Navbar onOpenAuth={onOpenAuth} onOpenDemo={onOpenDemo} />

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 pt-12 sm:pt-18 pb-10 text-center space-y-6 animate-fade-up">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold text-[#A3E635] tracking-[0.2em] uppercase">
          <Timer size={13} /> Built For High-Energy Indian Gyms
        </p>

        <h1 className="font-athletic text-[46px] sm:text-7xl lg:text-[84px] font-black tracking-[0.02em] leading-[0.96] max-w-4xl mx-auto text-white">
          Command Your Gym Floor.{' '}
          <span className="text-[#FF5500]">Run</span> On Autopilot.
        </h1>

        <p className="text-zinc-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Ditch registers and expensive biometric machines. Manage real members with Digital QR ID Passes, track morning &amp; evening turnout, collect fees with auto-extending expiry dates, and send WhatsApp receipts in one tap.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-3 pt-2 max-w-md mx-auto sm:max-w-none">
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-lg font-black tracking-wider px-8 py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-[#FF5500]/25 transition"
          >
            Launch Your Gym <ArrowRight size={19} />
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="bg-[#14141A] hover:bg-[#1C1C24] border border-white/15 text-white font-athletic text-lg font-bold tracking-wider px-7 py-3.5 rounded-2xl flex items-center justify-center transition"
          >
            Owner Sign In
          </button>
          {onOpenDemo && (
            <button
              type="button"
              onClick={onOpenDemo}
              className="bg-[#A3E635]/12 hover:bg-[#A3E635]/20 border border-[#A3E635]/35 text-[#A3E635] font-athletic text-lg font-bold tracking-wider px-6 py-3.5 rounded-2xl flex items-center justify-center transition"
            >
              Try Safe Demo
            </button>
          )}
        </div>
        <p className="text-[11px] font-mono text-zinc-500">
          Free open access during testing • Safe Demo uses in-memory sample data (no live DB writes)
        </p>

        {/* 3-Step Gym Floor Flow */}
        <div className="grid sm:grid-cols-3 gap-3.5 pt-8 text-left">
          <div className="gym-card rounded-2xl p-5 space-y-1.5 border-l-2 border-l-[#A3E635]">
            <p className="font-mono text-[11px] font-bold text-[#A3E635] uppercase tracking-wider">01 / ADMISSION</p>
            <p className="font-athletic text-xl font-extrabold text-white">Digital Gym ID Pass</p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Every member gets a downloadable QR pass showing batch, live status, and days remaining.
            </p>
          </div>
          <div className="gym-card rounded-2xl p-5 space-y-1.5 border-l-2 border-l-[#FF5500]">
            <p className="font-mono text-[11px] font-bold text-[#FF5500] uppercase tracking-wider">02 / FRONT DESK</p>
            <p className="font-athletic text-xl font-extrabold text-white">1-Second QR Check-In</p>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Flash alerts stop expired entries at the door while active members buzz straight onto the floor.
            </p>
          </div>
          <div className="gym-card rounded-2xl p-5 space-y-1.5 border-l-2 border-l-white/40">
            <p className="font-mono text-[11px] font-bold text-zinc-300 uppercase tracking-wider">03 / COLLECTIONS</p>
            <p className="font-athletic text-xl font-extrabold text-white">Auto-Extend &amp; Profit</p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Record payment once — Postgres extends expiry, fires receipts, and updates net profit live.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-12 sm:py-16 space-y-8">
        <div className="text-center space-y-2">
          <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1 rounded bg-[#A3E635]/10 text-[#A3E635] border border-[#A3E635]/30">
            Gym Floor Toolkit
          </span>
          <h2 className="font-athletic text-3xl sm:text-5xl font-black text-white">
            Engineered For Real Gym Owners
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feat) => (
            <div key={feat.title} className="gym-card gym-card-interactive rounded-2xl p-5 space-y-3">
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${feat.accent}`}>
                {feat.icon}
              </div>
              <h3 className="font-athletic text-xl font-extrabold text-white tracking-wide">{feat.title}</h3>
              <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Engine Inspector */}
      <Sandbox onOpenAuth={onOpenAuth} />

      {/* Architecture Specs */}
      <section id="benchmarks" className="max-w-6xl mx-auto px-4 py-12 sm:py-16 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="font-athletic text-3xl sm:text-4xl font-black text-white">Production Spec Sheet</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {SPECS.map((item) => (
            <div key={item.label} className="gym-card rounded-2xl p-5 text-center space-y-1">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">{item.label}</p>
              <p className={`font-athletic text-3xl sm:text-4xl font-black tabular-nums ${item.tone}`}>{item.value}</p>
              <p className="text-[11px] font-mono text-zinc-500">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="gym-card rounded-3xl p-6 sm:p-10 text-center space-y-4 border-[#FF5500]/35">
          <div className="w-13 h-13 mx-auto rounded-2xl bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shadow-lg shadow-[#FF5500]/25">
            <Dumbbell size={26} strokeWidth={2.7} />
          </div>
          <h2 className="font-athletic text-3xl sm:text-5xl font-black text-white">
            Ready To Take Over The Floor?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
            Sign in with Google or owner email and start tracking real admissions, attendance, and profits in under 30 seconds.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-base sm:text-lg font-black tracking-wider px-5 sm:px-8 py-3 rounded-xl transition shadow-lg shadow-[#FF5500]/20 whitespace-nowrap"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="bg-white/6 hover:bg-white/12 border border-white/14 text-white font-athletic text-base sm:text-lg font-bold tracking-wider px-5 sm:px-8 py-3 rounded-xl transition whitespace-nowrap"
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/8 py-6 px-4 text-center text-[11px] font-mono text-zinc-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#A3E635] shrink-0" />
            © 2027 Rameshwar Kharade • RK Tech Solutions. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="/privacy" onClick={(e) => go(e, '/privacy')} className="hover:text-white transition">
              Privacy Policy
            </a>
            <a href="/terms" onClick={(e) => go(e, '/terms')} className="hover:text-white transition">
              Terms &amp; Disclaimer
            </a>
            <a href="/demo" onClick={(e) => go(e, '/demo')} className="text-[#A3E635] hover:text-[#b8f04f] transition">
              Demo Preview
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
