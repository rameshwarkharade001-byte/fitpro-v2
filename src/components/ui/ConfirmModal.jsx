import Modal from './Modal'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'orange',
  loading = false,
  onConfirm,
  onCancel,
}) {
  const isDanger = variant === 'danger'
  return (
    <Modal open={open} onClose={onCancel} maxWidth="max-w-sm" title={title}>
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDanger
                ? 'bg-red-500/15 text-red-400 border border-red-500/35'
                : 'bg-[#FF5500]/15 text-[#FF5500] border border-[#FF5500]/35'
            }`}
          >
            {isDanger ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed">{message}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="py-2.5 px-4 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-sm font-bold transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`py-2.5 px-4 rounded-xl font-athletic text-base font-black tracking-wider transition disabled:opacity-60 ${
              isDanger
                ? 'bg-red-500 hover:bg-red-400 text-white'
                : 'bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C]'
            }`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
