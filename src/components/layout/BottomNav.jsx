import { Flame, Users, ScanLine, Wallet, HeartPulse } from 'lucide-react'

const ITEMS = [
  { id: 'dashboard', label: 'FLOOR', icon: Flame },
  { id: 'members', label: 'PASSES', icon: Users },
  { id: 'scanner', label: 'SCAN QR', icon: ScanLine, center: true },
  { id: 'finance', label: 'CASH', icon: Wallet },
  { id: 'tools', label: 'COACH', icon: HeartPulse },
]

export default function BottomNav({ tab, setTab, alertCount }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0D0D11]/97 backdrop-blur-xl border-t border-white/10 safe-pb no-print"
    >
      <div className="grid grid-cols-5 items-end max-w-lg mx-auto px-1.5 pt-1">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          if (item.center) {
            return (
              <div key={item.id} className="flex flex-col items-center -mt-6">
                <button
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-label="Scan Member QR Pass"
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-200 active:scale-90 ring-4 ring-[#0A0A0C] ${
                    active
                      ? 'bg-[#A3E635] text-[#0A0A0C] shadow-[#A3E635]/35'
                      : 'bg-[#FF5500] text-[#0A0A0C] shadow-[#FF5500]/40'
                  }`}
                >
                  <Icon size={25} strokeWidth={2.7} />
                </button>
                <span className={`font-athletic text-[11px] font-black tracking-wider mt-1 ${active ? 'text-[#A3E635]' : 'text-[#FF5500]'}`}>
                  {item.label}
                </span>
              </div>
            )
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-all duration-200 active:scale-90 ${
                active ? 'text-[#FF5500]' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {/* Active top volt bar */}
              <span
                className={`absolute top-0 w-7 h-0.5 rounded-full transition-all duration-200 ${
                  active ? 'bg-[#FF5500] opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
                }`}
              />
              <div className="relative mt-0.5">
                <Icon size={19} strokeWidth={active ? 2.6 : 1.9} />
                {item.id === 'members' && alertCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-red-500 text-white text-[9px] font-mono font-bold flex items-center justify-center ring-2 ring-[#0D0D11]">
                    {alertCount > 9 ? '9+' : alertCount}
                  </span>
                )}
              </div>
              <span className={`font-athletic text-[11px] tracking-wider ${active ? 'font-black' : 'font-semibold'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
