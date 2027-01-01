import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-md', children }) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in no-print"
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidth} max-h-[92dvh] flex flex-col bg-[#111115] border border-white/12 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-slide-up sm:animate-scale-in`}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/8 shrink-0">
            <div className="min-w-0">
              {title && <h2 className="font-athletic text-xl sm:text-2xl font-black text-white leading-none tracking-wide">{title}</h2>}
              {subtitle && <p className="text-xs text-zinc-400 mt-1 leading-snug">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/12 text-zinc-400 hover:text-white transition shrink-0"
            >
              <X size={18} />
            </button>
          </div>
        )}
        <div className="overflow-y-auto overscroll-contain p-5 safe-pb">{children}</div>
      </div>
    </div>
  )
}
