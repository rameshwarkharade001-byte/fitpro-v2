import { LayoutDashboard, Users, ScanLine, Wallet, Sparkles } from 'lucide-react'

const ITEMS = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'scanner', label: 'Scan QR', icon: ScanLine, center: true },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'tools', label: 'Tools', icon: Sparkles },
]

export default function BottomNav({ tab, setTab, alertCount }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0d111a]/95 backdrop-blur-xl border-t border-white/10 safe-pb no-print"
    >
      <div className="grid grid-cols-5 items-end max-w-lg mx-auto px-1.5 pt-1.5">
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
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center shadow-xl transition active:scale-95 ring-4 ring-[#090b10] ${
                    active
                      ? 'bg-gradient-to-br from-cyan-400 to-teal-300 text-[#090b10] shadow-cyan-500/30'
                      : 'bg-gradient-to-br from-orange-500 to-amber-400 text-[#090b10] shadow-orange-500/35'
                  }`}
                >
                  <Icon size={24} strokeWidth={2.4} />
                </button>
                <span className={`text-[10px] font-bold mt-1 ${active ? 'text-cyan-400' : 'text-orange-400'}`}>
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
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition active:scale-95 ${
                active ? 'text-orange-400' : 'text-zinc-400'
              }`}
            >
              <div className="relative">
                <Icon size={19} strokeWidth={active ? 2.4 : 1.9} />
                {item.id === 'members' && alertCount > 0 && (
                  <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#0d111a]" />
                )}
              </div>
              <span className={`text-[10px] ${active ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
