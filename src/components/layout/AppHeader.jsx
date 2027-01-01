import { useState, useRef, useEffect } from 'react'
import {
  Dumbbell,
  LogOut,
  Bell,
  RefreshCw,
  LayoutDashboard,
  Users,
  ScanLine,
  Wallet,
  Sparkles,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react'
import { formatINR, formatDate, getMemberStatus } from '../../lib/formatters'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'scanner', label: 'QR Gate', icon: ScanLine },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'tools', label: 'Tools', icon: Sparkles },
]

export default function AppHeader({
  gym,
  demoMode,
  tab,
  setTab,
  dataLoading,
  onRefresh,
  onSignOut,
  alertMembers,
  remindersSent,
  onSendReminder,
  onCollectFee,
}) {
  const [bellOpen, setBellOpen] = useState(false)
  const bellRef = useRef(null)

  useEffect(() => {
    const closeOnOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false)
      }
    }
    document.addEventListener('mousedown', closeOnOutside)
    return () => document.removeEventListener('mousedown', closeOnOutside)
  }, [])

  return (
    <header className="sticky top-0 z-30 bg-[#0b0e16]/88 backdrop-blur-xl border-b border-white/8 safe-pt no-print">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand + Gym name */}
        <button
          type="button"
          onClick={() => setTab('dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-[#090b10] shadow-lg shadow-orange-500/20 shrink-0">
            <Dumbbell size={18} strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-sm sm:text-base text-white leading-tight truncate">
              {gym?.gym_name || 'FitPro Gym'}
            </h1>
            <p className="text-[10px] sm:text-[11px] font-medium flex items-center gap-1.5 truncate">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${demoMode ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className={demoMode ? 'text-cyan-400' : 'text-emerald-400'}>
                {demoMode ? 'Live Demo Mode' : 'Autopilot Cloud Active'}
              </span>
            </p>
          </div>
        </button>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-[#121724] border border-white/8 p-1 rounded-2xl">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                  active
                    ? 'bg-orange-500 text-[#090b10] shadow-md shadow-orange-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={14} />
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!demoMode && (
            <button
              type="button"
              onClick={onRefresh}
              title="Sync cloud data"
              aria-label="Sync cloud data"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition"
            >
              <RefreshCw size={15} className={dataLoading ? 'animate-spin text-cyan-400' : ''} />
            </button>
          )}

          {/* Automated Expiry Alerts Bell */}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBellOpen((o) => !o)}
              aria-label="Expiry alerts"
              className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition"
            >
              <Bell size={16} />
              {alertMembers.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#0b0e16] tabular-nums">
                  {alertMembers.length > 9 ? '9+' : alertMembers.length}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="fixed sm:absolute right-3 left-3 sm:left-auto sm:right-0 top-[70px] sm:top-full sm:mt-2 sm:w-80 bg-[#121724] border border-white/12 rounded-2xl shadow-2xl overflow-hidden z-50 animate-scale-in">
                <div className="px-4 py-3 border-b border-white/8 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">Expiry &amp; Fee Alerts</p>
                    <p className="text-[10px] text-zinc-400">{alertMembers.length} member{alertMembers.length === 1 ? '' : 's'} need follow-up</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBellOpen(false)
                      setTab('members')
                    }}
                    className="text-[11px] font-semibold text-cyan-400 hover:underline"
                  >
                    View all
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-white/6">
                  {alertMembers.length === 0 ? (
                    <div className="p-6 text-center space-y-1.5">
                      <CheckCircle2 size={22} className="text-emerald-400 mx-auto" />
                      <p className="text-xs font-semibold text-white">Zero pending dues!</p>
                      <p className="text-[11px] text-zinc-400">Every member plan is active.</p>
                    </div>
                  ) : (
                    alertMembers.slice(0, 8).map((m) => {
                      const st = getMemberStatus(m)
                      const reminded = Boolean(remindersSent?.[m.id])
                      return (
                        <div key={m.id} className="p-3 hover:bg-white/[0.03] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{m.full_name}</p>
                            <p className="text-[10px] text-zinc-400 truncate">
                              {formatINR(m.fee_amount)} • <span className={st.key === 'expired' ? 'text-rose-400' : 'text-amber-300'}>{st.label} ({formatDate(m.expiry_date)})</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onSendReminder(m)}
                              title={reminded ? 'Reminder sent today (click to resend)' : 'Send WhatsApp fee reminder'}
                              className={`p-1.5 rounded-lg border transition ${
                                reminded
                                  ? 'bg-emerald-500/20 border-emerald-500/35 text-emerald-300'
                                  : 'bg-white/5 border-white/10 text-emerald-400 hover:bg-emerald-500/15'
                              }`}
                            >
                              <MessageCircle size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setBellOpen(false)
                                onCollectFee(m)
                              }}
                              className="px-2 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-[#090b10] text-[10px] font-bold transition"
                            >
                              Pay
                            </button>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 text-zinc-400 hover:text-rose-400 transition"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
