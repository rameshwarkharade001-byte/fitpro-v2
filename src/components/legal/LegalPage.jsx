import { ArrowLeft, Dumbbell, ShieldCheck, FileText, Mail } from 'lucide-react'

const PRIVACY_SECTIONS = [
  {
    title: '1. Ownership & Scope',
    body: [
      'FITPRO is proprietary software owned and operated by Rameshwar Kharade / RK Tech Solutions. Copyright (c) 2027 Rameshwar Kharade. All rights reserved.',
      'This Privacy Policy explains how personal data is collected, processed, stored, and protected across https://fitpro-v2.vercel.app, designed with India’s Digital Personal Data Protection Act, 2023 (DPDP Act) principles in mind.',
    ],
  },
  {
    title: '2. Data Fiduciary Roles',
    body: [
      'RK Tech Solutions acts as the Data Fiduciary for gym owner authentication accounts, onboarding approval status, and subscription configuration.',
      'Each gym owner acts as the Data Fiduciary for their own members’ records (names, mobile numbers, attendance, payments, workout/diet notes, and enquiries). FITPRO isolates each gym’s records using PostgreSQL Row Level Security (RLS).',
    ],
  },
  {
    title: '3. Information Stored',
    body: [
      'Supabase (PostgreSQL + Auth): Owner email/OAuth ID, gym workspace profile (name, optional UPI ID, approval status, plan tier, member limit), member passes, attendance timestamps, fee ledger, expenses, and walk-in enquiries.',
      'Browser localStorage (fitpro_v2_*): Convenience items kept strictly on your device — same-day WhatsApp reminder flags, workout/diet assignments, BMI progress entries, and receipt branding extras.',
      'Read-Only Passes (/pass#data=...): Payload stays inside the URL fragment (#data=...) and includes only gym name, display name, pass ID, batch, expiry date, plan months, optional plan title, and pause state — zero phone numbers or fee history.',
      'Safe Demo Preview (/demo): Runs strictly in-memory with fictional sample data. Zero database reads or writes.',
    ],
  },
  {
    title: '4. How Information Is Used',
    body: [
      'We use your information solely to authenticate owners, enforce tenant isolation and server-side plan limits, generate QR check-ins and receipts, support user-initiated WhatsApp (wa.me) and UPI (upi://pay) actions, and maintain platform security.',
      'We never sell, rent, or monetize gym owner or member data, and we do not embed third-party advertising trackers.',
    ],
  },
  {
    title: '5. Infrastructure & Sub-Processors',
    body: [
      'FITPRO relies on Vercel (web hosting & security headers), Supabase (PostgreSQL, RLS, Auth, optional Edge Functions), Google Identity (only if using Continue with Google), and Google Fonts.',
      'User-initiated WhatsApp messages and UPI payments open directly in those third-party apps and are governed by their own policies.',
    ],
  },
  {
    title: '6. Security Controls',
    body: [
      'All 6 application tables enforce strict RLS scoped to auth.uid() and qualified gym_id checks with anon table access revoked. Commercial plan and approval columns are guarded by PostgreSQL triggers.',
      'Client bundles only expose the public Supabase URL and publishable/anon key — never service-role keys or server secrets. Security headers (CSP, HSTS, X-Frame-Options: DENY, Referrer-Policy) protect browser sessions.',
    ],
  },
  {
    title: '7. Retention, Export & Deletion',
    body: [
      'Gym owners can export CSV backups anytime and delete members (cascading linked attendance and payments), expenses, or enquiries directly in the app.',
      'To request complete workspace or account deletion under applicable law (including the DPDP Act 2023), email rameshwarkharade001@gmail.com from your registered owner email.',
    ],
  },
]

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: [
      'By accessing, evaluating, creating an account on, or using FITPRO, you agree to these Terms of Service & Disclaimer and our Privacy Policy.',
    ],
  },
  {
    title: '2. Intellectual Property ("All Rights Reserved")',
    body: [
      'Copyright (c) 2027 Rameshwar Kharade. All rights reserved.',
      'All source code, UI/UX designs, database schemas, RLS policies, triggers, Edge Functions, documentation, and brand assets belonging to FITPRO are the exclusive proprietary intellectual property of Rameshwar Kharade / RK Tech Solutions.',
      'No part of this software may be copied, redistributed, modified, reverse-engineered, sublicensed, or resold without prior written permission.',
    ],
  },
  {
    title: '3. Open Testing, Approval & Plan Limits',
    body: [
      'During the open testing period, new gym workspaces may be granted immediate free access without manual approval or member caps. Proprietary code ownership ("All Rights Reserved") remains fully unchanged.',
      'When commercial onboarding is active, newly registered workspaces start in pending status until approved by RK Tech Solutions, and Free Tier workspaces are capped at 5 members (configurable per workspace). Expanding beyond the limit requires upgrading to a paid Pro or Enterprise subscription.',
      'Approval status, plan tier, member limits, and subscription expiration dates are enforced server-side in PostgreSQL whenever enabled. Attempting to bypass access controls or access another gym’s records is strictly prohibited and may result in suspension.',
    ],
  },
  {
    title: '4. Payments, UPI & Tax Responsibility',
    body: [
      'RK Tech Solutions is not a payment gateway, bank, escrow agent, or aggregator. Dynamic upi://pay QR codes route fees directly from gym members to the gym owner’s own UPI ID.',
      'Gym owners remain solely responsible for verifying bank settlements, tax/GST compliance, receipt accuracy, and member refunds or disputes.',
    ],
  },
  {
    title: '5. Health, Workout & Diet Disclaimer',
    body: [
      'Built-in BMI calculations and Indian workout/diet templates are provided for administrative convenience only and do not constitute medical, physiotherapy, or nutritional advice. Consult qualified professionals before recommending or following any regimen.',
    ],
  },
  {
    title: '6. Acceptable Use & Availability',
    body: [
      'Owners must obtain lawful notice/consent before storing member personal data, comply with WhatsApp messaging rules, keep credentials secure, and maintain independent CSV backups.',
      'FITPRO is provided "AS IS" and "AS AVAILABLE". To the maximum extent permitted by Indian law, Rameshwar Kharade and RK Tech Solutions disclaim indirect, incidental, or consequential damages arising from platform use or third-party downtime.',
    ],
  },
  {
    title: '7. Governing Law & Jurisdiction',
    body: [
      'These Terms are governed by the laws of India, with exclusive jurisdiction in the competent courts of Maharashtra, India.',
    ],
  },
]

export default function LegalPage({ type = 'privacy', onNavigate }) {
  const isPrivacy = type === 'privacy'
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS

  function go(e, path) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    if (onNavigate) {
      e.preventDefault()
      onNavigate(path)
    }
  }

  return (
    <div className="min-h-dvh bg-[#0A0A0C] text-white relative overflow-x-clip">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[min(780px,120vw)] h-[260px] bg-[radial-gradient(ellipse_at_top,rgba(255,85,0,0.10),transparent_70%)] blur-3xl -z-10" />

      <header className="sticky top-0 z-20 bg-[#0A0A0C]/92 backdrop-blur-xl border-b border-white/8">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => go(e, '/')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-zinc-300 hover:text-white transition"
          >
            <ArrowLeft size={16} /> Back to FITPRO
          </a>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FF5500] flex items-center justify-center text-[#0A0A0C]">
              <Dumbbell size={17} strokeWidth={2.7} />
            </div>
            <span className="font-athletic font-black text-lg tracking-[0.06em]">
              FIT<span className="text-[#FF5500]">PRO</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 sm:py-14 space-y-8 animate-fade-up">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#FF5500]/12 border border-[#FF5500]/30 text-[#FF7A33] font-mono text-[11px] font-bold uppercase tracking-wider">
            {isPrivacy ? <ShieldCheck size={14} /> : <FileText size={14} />}
            {isPrivacy ? 'Legal • Privacy Policy' : 'Legal • Terms & Disclaimer'}
          </div>
          <h1 className="font-athletic text-4xl sm:text-5xl font-black tracking-wide leading-none">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service & Disclaimer'}
          </h1>
          <p className="text-xs sm:text-sm font-mono text-zinc-400">
            Effective January 2, 2027 • Last updated January 2, 2027 • Rameshwar Kharade / RK Tech Solutions
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/privacy"
            onClick={(e) => go(e, '/privacy')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              isPrivacy
                ? 'bg-[#FF5500] border-[#FF5500] text-[#0A0A0C]'
                : 'bg-[#141419] border-white/10 text-zinc-300 hover:text-white'
            }`}
          >
            Privacy Policy
          </a>
          <a
            href="/terms"
            onClick={(e) => go(e, '/terms')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              !isPrivacy
                ? 'bg-[#FF5500] border-[#FF5500] text-[#0A0A0C]'
                : 'bg-[#141419] border-white/10 text-zinc-300 hover:text-white'
            }`}
          >
            Terms &amp; Disclaimer
          </a>
          <a
            href="/demo"
            onClick={(e) => go(e, '/demo')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border bg-[#A3E635]/10 border-[#A3E635]/30 text-[#A3E635] hover:bg-[#A3E635]/20 transition"
          >
            Safe Demo Preview
          </a>
        </div>

        <div className="space-y-4">
          {sections.map((section) => (
            <section key={section.title} className="gym-card rounded-2xl p-5 sm:p-6 space-y-2.5">
              <h2 className="font-athletic text-xl sm:text-2xl font-extrabold text-white tracking-wide">
                {section.title}
              </h2>
              <div className="space-y-2">
                {section.body.map((para, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="gym-card rounded-2xl p-5 sm:p-6 border-[#A3E635]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-athletic text-xl font-black text-white tracking-wide">Contact &amp; Licensing Inquiries</h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Rameshwar Kharade — RK Tech Solutions • Copyright (c) 2027. All rights reserved.
            </p>
          </div>
          <a
            href="mailto:rameshwarkharade001@gmail.com"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#A3E635] hover:bg-[#b8f04f] text-[#0A0A0C] text-xs font-black uppercase tracking-wider shrink-0 transition"
          >
            <Mail size={14} /> rameshwarkharade001@gmail.com
          </a>
        </section>
      </main>

      <footer className="border-t border-white/8 py-6 px-4 text-center text-[11px] font-mono text-zinc-500">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2027 Rameshwar Kharade • RK Tech Solutions. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <a href="/privacy" onClick={(e) => go(e, '/privacy')} className="hover:text-white transition">
              Privacy Policy
            </a>
            <a href="/terms" onClick={(e) => go(e, '/terms')} className="hover:text-white transition">
              Terms &amp; Disclaimer
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
