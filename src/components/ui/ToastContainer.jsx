import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

const STYLES = {
  success: {
    wrap: 'bg-[#11150D]/96 border-[#A3E635]/45 text-white',
    icon: <CheckCircle2 size={17} className="text-[#A3E635] shrink-0" />,
  },
  error: {
    wrap: 'bg-[#180E0E]/96 border-red-500/45 text-white',
    icon: <AlertTriangle size={17} className="text-red-400 shrink-0" />,
  },
  info: {
    wrap: 'bg-[#141419]/96 border-[#FF5500]/45 text-white',
    icon: <Info size={17} className="text-[#FF5500] shrink-0" />,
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
            <p className="text-xs sm:text-[13px] font-semibold leading-snug flex-1 min-w-0 break-words">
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
