import { useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, MessageCircle, Copy, CheckCircle2, Link2 } from 'lucide-react'
import Modal from '../ui/Modal'
import { StatusBadge, BatchBadge } from '../ui/Badge'
import {
  buildSharePassUrl,
  formatDate,
  getBatchLabel,
  getMemberStatus,
  openWhatsApp,
} from '../../lib/formatters'

export default function MemberPassModal({ member, gym, pauseInfo, assignedPlan, onClose, showToast }) {
  const qrWrapRef = useRef(null)

  if (!member) return null
  const status = getMemberStatus(member, pauseInfo)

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

      const bg = ctx.createLinearGradient(0, 0, 720, 960)
      bg.addColorStop(0, '#0A0A0C')
      bg.addColorStop(1, '#141419')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 720, 960)

      const bar = ctx.createLinearGradient(0, 0, 720, 0)
      bar.addColorStop(0, '#FF5500')
      bar.addColorStop(1, status.key === 'expired' ? '#EF4444' : '#A3E635')
      ctx.fillStyle = bar
      ctx.fillRect(0, 0, 720, 16)

      ctx.fillStyle = '#FF5500'
      ctx.font = 'bold 24px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('DIGITAL GYM ID PASS', 360, 78)

      ctx.fillStyle = '#ffffff'
      ctx.font = '900 44px sans-serif'
      ctx.fillText((gym?.gym_name || 'FITPRO GYM').toUpperCase(), 360, 134)

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(140, 190, 440, 440, 32)
      ctx.fill()

      ctx.drawImage(img, 180, 230, 360, 360)

      ctx.fillStyle = '#ffffff'
      ctx.font = '900 42px sans-serif'
      ctx.fillText(member.full_name.toUpperCase(), 360, 705)

      ctx.fillStyle = '#A1A1AA'
      ctx.font = '700 24px sans-serif'
      ctx.fillText(`${getBatchLabel(member.batch).toUpperCase()} BATCH  •  ${member.phone}`, 360, 752)

      ctx.fillStyle = status.key === 'expired' ? '#EF4444' : status.key === 'expiring' ? '#FF5500' : '#A3E635'
      ctx.font = 'bold 26px sans-serif'
      ctx.fillText(
        status.key === 'paused' ? `PAUSED (${status.days} DAYS FROZEN)` : `VALID TILL ${formatDate(member.expiry_date).toUpperCase()}`,
        360,
        816
      )

      ctx.fillStyle = '#71717A'
      ctx.font = '700 20px sans-serif'
      ctx.fillText(`ID: ${member.id}  •  FITPRO`, 360, 900)

      const link = document.createElement('a')
      link.download = `FITPRO-Pass-${member.full_name.replace(/\s+/g, '-')}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      showToast?.('Digital Gym ID saved as PNG!', 'success')
    }
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgData)}`
  }

  function getShareLink() {
    return buildSharePassUrl({
      gym,
      member,
      status,
      planName: assignedPlan?.name || '',
    })
  }

  function sharePassWhatsApp() {
    const passUrl = getShareLink()
    const text = `Hi ${member.full_name} 👋,\n\nHere is your *${gym?.gym_name}* Digital Gym ID Pass:\n• Batch: ${getBatchLabel(member.batch)}\n• Status: *${status.label}*\n• Valid Till: *${formatDate(member.expiry_date)}*\n\n📲 Open your pass anytime (no app install needed):\n${passUrl}\n\n_Powered by FITPRO_`
    openWhatsApp(member.phone, text)
  }

  function copyPassLink() {
    const passUrl = getShareLink()
    navigator.clipboard?.writeText(passUrl)
    showToast?.('Read-only pass link copied (no phone/fee PII)!', 'success')
  }

  function copyId() {
    navigator.clipboard?.writeText(member.id)
    showToast?.('Member ID copied!', 'info')
  }

  return (
    <Modal open={Boolean(member)} onClose={onClose} title="Digital Gym ID Pass" subtitle={gym?.gym_name} maxWidth="max-w-sm">
      <div className="space-y-3.5">
        <div className="rounded-3xl bg-[#0D0D11] border border-white/12 overflow-hidden shadow-2xl">
          <div className={`h-2 ${status.key === 'expired' ? 'stripe-expired bg-red-500/40' : 'bg-gradient-to-r from-[#FF5500] to-[#A3E635]'}`} />
          <div className="p-5 text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <StatusBadge {...status} />
              <BatchBadge batch={member.batch} />
            </div>

            <div
              ref={qrWrapRef}
              className="mx-auto w-fit bg-white p-4 rounded-2xl shadow-xl shadow-black/50"
            >
              <QRCodeSVG value={member.id} size={184} level="M" includeMargin={false} />
            </div>

            <div className="space-y-1">
              <h3 className="font-athletic text-2xl font-black text-white tracking-wide">{member.full_name}</h3>
              <p className="text-xs text-zinc-400 font-mono">{member.phone}</p>
              <p className="text-xs font-semibold text-zinc-300 flex items-center justify-center gap-1.5 pt-1">
                <CheckCircle2 size={13} className={status.daysTextClass} />
                {status.key === 'paused' ? `${status.days}d Frozen` : <>Valid Till <span className="text-white font-bold">{formatDate(member.expiry_date)}</span></>}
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
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-base font-black tracking-wider transition shadow-lg shadow-[#FF5500]/20"
          >
            <Download size={15} /> Save PNG
          </button>
          <button
            type="button"
            onClick={sharePassWhatsApp}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#A3E635]/18 hover:bg-[#A3E635]/28 border border-[#A3E635]/40 text-[#A3E635] text-xs font-bold transition"
          >
            <MessageCircle size={15} /> WhatsApp
          </button>
        </div>

        <button
          type="button"
          onClick={copyPassLink}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-bold transition"
        >
          <Link2 size={14} className="text-[#FF7A33]" /> Copy Shareable Member Pass Link
        </button>
      </div>
    </Modal>
  )
}
