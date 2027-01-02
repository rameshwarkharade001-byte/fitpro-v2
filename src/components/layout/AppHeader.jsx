import { useState, useRef, useEffect } from 'react'
import {
  Dumbbell,
  LogOut,
  Bell,
  RefreshCw,
  Flame,
  Users,
  ScanLine,
  Wallet,
  HeartPulse,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react'
import { formatINR, formatDate, getMemberStatus } from '../../lib/formatters'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Floor', icon: Flame },
  { id: 'members', label: 'Passes', icon: Users },
  { id: 'scanner', label: 'QR Gate', icon: ScanLine },
  { id: 'finance', label: 'Cashflow', icon: Wallet },
  { id: 'tools', label: 'Coach Hub', icon: HeartPulse },
]

export default function AppHeader({
  gym,
  tab,
  setTab,
  isDemo = false,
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
    <header className="sticky top-0 z-30 bg-[#0A0A0C]/92 backdrop-blur-xl border-b border-white/8 safe-pt no-print">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setTab('dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#FF5500] flex items-center justify-center text-[#0A0A0C] shadow-lg shadow-[#FF5500]/20 shrink-0">
            <Dumbbell size={19} strokeWidth={2.7} />
          </div>
          <div className="min-w-0">
            <h1 className="font-athletic font-black text-lg sm:text-xl text-white leading-none truncate tracking-[0.06em]">
              {gym?.gym_name || 'FITPRO GYM'}
            </h1>
            <p className="text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 mt-0.5 truncate text-[#A3E635]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635] shrink-0" />
              {isDemo ? 'In-Memory Demo' : 'Live Supabase Sync'}
            </p>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-1 bg-[#121217] border border-white/8 p-1 rounded-2xl">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-athletic text-sm font-bold tracking-wider transition whitespace-nowrap ${
                  active
                    ? 'bg-[#FF5500] text-[#0A0A0C] shadow-md shadow-[#FF5500]/25'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={14} strokeWidth={2.4} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            title="Refresh live Supabase data"
            aria-label="Refresh live Supabase data"
            className="p-2 rounded-xl bg-[#141419] hover:bg-[#1E1E26] border border-white/10 text-zinc-300 hover:text-[#A3E635] transition"
          >
            <RefreshCw size={15} className={dataLoading ? 'animate-spin text-[#A3E635]' : ''} />
          </button>

          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBellOpen((o) => !o)}
              aria-label="Pending dues and expiry alerts"
              className="relative p-2 rounded-xl bg-[#141419] hover:bg-[#1E1E26] border border-white/10 text-zinc-300 hover:text-white transition"
            >
              <Bell size={16} />
              {alertMembers.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-mono font-bold flex items-center justify-center ring-2 ring-[#0A0A0C] tabular-nums">
                  {alertMembers.length > 9 ? '9+' : alertMembers.length}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="fixed sm:absolute right-3 left-3 sm:left-auto sm:right-0 top-[70px] sm:top-full sm:mt-2 sm:w-80 bg-[#121217] border border-white/14 rounded-2xl shadow-2xl overflow-hidden z-50 animate-scale-in">
                <div className="px-4 py-3 border-b border-white/8 flex items-center justify-between">
                  <div>
                    <p className="font-athletic text-base font-extrabold text-white tracking-wide">Due &amp; Expiry Alerts</p>
                    <p className="text-[10px] font-mono text-zinc-400">
                      {alertMembers.length} ATHLETE{alertMembers.length === 1 ? '' : 'S'} NEED ACTION
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBellOpen(false)
                      setTab('members')
                    }}
                    className="text-[11px] font-bold text-[#FF7A33] hover:underline"
                  >
                    View all
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-white/6">
                  {alertMembers.length === 0 ? (
                    <div className="p-6 text-center space-y-1.5">
                      <CheckCircle2 size={22} className="text-[#A3E635] mx-auto" />
                      <p className="font-athletic text-base font-bold text-white">All Clear!</p>
                      <p className="text-[11px] text-zinc-400">No pending fees or expired passes.</p>
                    </div>
                  ) : (
                    alertMembers.slice(0, 8).map((m) => {
                      const st = getMemberStatus(m)
                      const reminded = Boolean(remindersSent?.[m.id])
                      return (
                        <div key={m.id} className="p-3 hover:bg-white/[0.03] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{m.full_name}</p>
                            <p className="text-[10px] text-zinc-400 truncate">
                              {formatINR(m.fee_amount)} •{' '}
                              <span className={st.daysTextClass}>
                                {st.label} ({formatDate(m.expiry_date)})
                              </span>
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onSendReminder(m)}
                              title={reminded ? 'Sent today — click to resend' : 'WhatsApp fee reminder'}
                              className={`p-1.5 rounded-lg border transition ${
                                reminded
                                  ? 'bg-[#A3E635]/20 border-[#A3E635]/40 text-[#A3E635]'
                                  : 'bg-white/5 border-white/10 text-[#A3E635] hover:bg-[#A3E635]/15'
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
                              className="px-2.5 py-1 rounded-lg bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] text-[10px] font-black uppercase transition"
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
            className="p-2 rounded-xl bg-[#141419] hover:bg-red-500/15 border border-white/10 hover:border-red-500/35 text-zinc-400 hover:text-red-400 transition"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
