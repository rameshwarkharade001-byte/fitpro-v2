import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

const STYLES = {
  success: {
    wrap: 'bg-[#0e1a18]/95 border-emerald-500/35 text-emerald-100',
    icon: <CheckCircle2 size={17} className="text-emerald-400 shrink-0" />,
  },
  error: {
    wrap: 'bg-[#1c1015]/95 border-rose-500/40 text-rose-100',
    icon: <AlertTriangle size={17} className="text-rose-400 shrink-0" />,
  },
  info: {
    wrap: 'bg-[#101826]/95 border-cyan-500/35 text-cyan-50',
    icon: <Info size={17} className="text-cyan-400 shrink-0" />,
  },
}

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <div
      className="fixed bottom-24 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-[80] flex flex-col gap-2 pointer-events-none no-print"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = STYLES[toast.type] || STYLES.info
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-2xl border backdrop-blur-xl shadow-2xl animate-scale-in ${style.wrap}`}
          >
            <div className="mt-0.5">{style.icon}</div>
            <p className="text-xs sm:text-[13px] font-medium leading-snug flex-1 min-w-0 break-words">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-zinc-400 hover:text-white transition p-0.5 rounded-lg"
            >
              <X size={15} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
