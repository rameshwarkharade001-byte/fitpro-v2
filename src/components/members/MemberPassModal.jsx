import { useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, MessageCircle, Copy, CheckCircle2 } from 'lucide-react'
import Modal from '../ui/Modal'
import { StatusBadge, BatchBadge } from '../ui/Badge'
import { formatDate, getBatchLabel, getMemberStatus, openWhatsApp } from '../../lib/formatters'

export default function MemberPassModal({ member, gym, onClose, showToast }) {
  const qrWrapRef = useRef(null)

  if (!member) return null
  const status = getMemberStatus(member)

  function downloadPassPNG() {
    const svg = qrWrapRef.current?.querySelector('svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 720
      canvas.height = 960
      const ctx = canvas.getContext('2d')

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 720, 960)
      bg.addColorStop(0, '#090b10')
      bg.addColorStop(1, '#141a29')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 720, 960)

      // Top accent bar
      const bar = ctx.createLinearGradient(0, 0, 720, 0)
      bar.addColorStop(0, '#f97316')
      bar.addColorStop(1, '#06b6d4')
      ctx.fillStyle = bar
      ctx.fillRect(0, 0, 720, 14)

      // Gym title
      ctx.fillStyle = '#fb923c'
      ctx.font = 'bold 24px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('DIGITAL MEMBERSHIP PASS', 360, 78)

      ctx.fillStyle = '#ffffff'
      ctx.font = '800 42px sans-serif'
      ctx.fillText(gym?.gym_name || 'FitPro Gym', 360, 134)

      // White QR panel
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(140, 190, 440, 440, 36)
      ctx.fill()

      ctx.drawImage(img, 180, 230, 360, 360)

      // Member name & info
      ctx.fillStyle = '#ffffff'
      ctx.font = '800 40px sans-serif'
      ctx.fillText(member.full_name, 360, 705)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '600 24px sans-serif'
      ctx.fillText(`${getBatchLabel(member.batch).toUpperCase()} BATCH  •  ${member.phone}`, 360, 752)

      ctx.fillStyle = status.key === 'expired' ? '#fb7185' : '#34d399'
      ctx.font = 'bold 26px sans-serif'
      ctx.fillText(`VALID TILL ${formatDate(member.expiry_date).toUpperCase()}`, 360, 816)

      ctx.fillStyle = '#64748b'
      ctx.font = '500 20px sans-serif'
      ctx.fillText(`ID: ${member.id}  •  Powered by FitPro v2`, 360, 900)

      const link = document.createElement('a')
      link.download = `FitPro-Pass-${member.full_name.replace(/\s+/g, '-')}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      showToast?.('Digital QR Pass saved as PNG!', 'success')
    }
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgData)}`
  }

  function sharePassWhatsApp() {
    const text = `Hi ${member.full_name} 👋,\n\nHere is your *${gym?.gym_name}* Digital Membership Pass:\n• Member ID: ${member.id}\n• Batch: ${getBatchLabel(member.batch)}\n• Valid Till: *${formatDate(member.expiry_date)}*\n\nShow your QR pass at reception for instant check-in! 💪`
    openWhatsApp(member.phone, text)
  }

  function copyId() {
    navigator.clipboard?.writeText(member.id)
    showToast?.('Member ID copied!', 'info')
  }

  return (
    <Modal open={Boolean(member)} onClose={onClose} title="Digital QR Pass" subtitle={gym?.gym_name} maxWidth="max-w-sm">
      <div className="space-y-4">
        {/* Styled Pass Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0c1018] via-[#131929] to-[#0c1018] border border-white/12 overflow-hidden shadow-2xl">
          <div className="h-1.5 bg-gradient-to-r from-orange-500 via-amber-400 to-cyan-400" />
          <div className="p-5 text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <StatusBadge {...status} />
              <BatchBadge batch={member.batch} />
            </div>

            <div
              ref={qrWrapRef}
              className="mx-auto w-fit bg-white p-4 rounded-2xl shadow-xl shadow-black/40"
            >
              <QRCodeSVG value={member.id} size={184} level="M" includeMargin={false} />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-white">{member.full_name}</h3>
              <p className="text-xs text-zinc-400 font-mono">{member.phone}</p>
              <p className="text-xs font-semibold text-zinc-300 flex items-center justify-center gap-1.5 pt-1">
                <CheckCircle2 size={13} className={status.key === 'expired' ? 'text-rose-400' : 'text-emerald-400'} />
                Valid Till <span className="text-white">{formatDate(member.expiry_date)}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={copyId}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/6 hover:bg-white/12 text-[10px] font-mono text-zinc-400 hover:text-white transition"
            >
              ID: {member.id} <Copy size={11} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={downloadPassPNG}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-[#090b10] text-xs font-bold transition shadow-lg shadow-orange-500/20"
          >
            <Download size={15} /> Save Card PNG
          </button>
          <button
            type="button"
            onClick={sharePassWhatsApp}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-500/35 text-emerald-300 text-xs font-bold transition"
          >
            <MessageCircle size={15} /> WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  )
}
