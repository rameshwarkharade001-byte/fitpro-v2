import { formatDate, formatINR, getBatchLabel, getPaymentDateValue, getPaymentModeLabel, sanitizeText } from './formatters'

export async function generateReceiptPngBlob({ gym, extras, member, payment, receiptNo, newExpiry, paymentMode, balanceDue }) {
  const paidDate = formatDate(getPaymentDateValue(payment))
  const expDate = formatDate(newExpiry || member?.expiry_date)
  const amount = formatINR(payment?.amount)
  const due = Number(balanceDue ?? payment?.balance_due ?? 0)
  const mode = getPaymentModeLabel(paymentMode || payment?.payment_mode)
  const batch = getBatchLabel(member?.batch)
  const months = Number(payment?.months_added ?? member?.plan_months ?? 1)
  const gymName = sanitizeText(gym?.gym_name || 'FITPRO GYM', 42).toUpperCase()
  const memberName = sanitizeText(member?.full_name || 'Member', 42)

  const canvas = document.createElement('canvas')
  canvas.width = 760
  canvas.height = due > 0 ? 1080 : 1000
  const ctx = canvas.getContext('2d')

  // Matte dark canvas
  ctx.fillStyle = '#0A0A0C'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Card shell
  ctx.fillStyle = '#121217'
  ctx.beginPath()
  ctx.roundRect(36, 36, 688, canvas.height - 72, 32)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 2
  ctx.stroke()

  // Top Volt Orange stripe
  ctx.fillStyle = '#FF5500'
  ctx.beginPath()
  ctx.roundRect(36, 36, 688, 18, [32, 32, 0, 0])
  ctx.fill()

  // Brand + Paid badge
  ctx.fillStyle = '#FF5500'
  ctx.font = '800 22px sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('OFFICIAL FEE RECEIPT', 76, 108)

  ctx.fillStyle = '#FFFFFF'
  ctx.font = '900 40px sans-serif'
  ctx.fillText(gymName, 76, 158)

  if (extras?.phone || gym?.upi_id) {
    ctx.fillStyle = '#A1A1AA'
    ctx.font = '500 20px sans-serif'
    const line = [extras?.phone ? `Ph: ${extras.phone}` : '', gym?.upi_id ? `UPI: ${gym.upi_id}` : ''].filter(Boolean).join('  •  ')
    ctx.fillText(line.slice(0, 52), 76, 192)
  }

  // PAID Stamp
  ctx.fillStyle = due > 0 ? 'rgba(255,85,0,0.2)' : 'rgba(163,230,53,0.18)'
  ctx.beginPath()
  ctx.roundRect(530, 86, 156, 52, 12)
  ctx.fill()
  ctx.strokeStyle = due > 0 ? '#FF5500' : '#A3E635'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = due > 0 ? '#FF7A33' : '#A3E635'
  ctx.font = '900 24px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(due > 0 ? 'PARTIAL' : 'PAID ✓', 608, 120)

  // Divider
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(76, 232)
  ctx.lineTo(684, 232)
  ctx.stroke()
  ctx.setLineDash([])

  const drawRow = (label, value, y, valueColor = '#FFFFFF') => {
    ctx.textAlign = 'left'
    ctx.fillStyle = '#71717A'
    ctx.font = '600 21px sans-serif'
    ctx.fillText(label.toUpperCase(), 76, y)
    ctx.textAlign = 'right'
    ctx.fillStyle = valueColor
    ctx.font = '800 25px sans-serif'
    ctx.fillText(value, 684, y)
  }

  drawRow('Receipt No', `#${receiptNo}`, 296)
  drawRow('Date', paidDate, 354)
  drawRow('Member', memberName, 412)
  drawRow('Batch', `${batch} Batch`, 470)
  drawRow('Plan', months > 0 ? `${months} Month${months > 1 ? 's' : ''}` : 'Balance Settlement', 528)
  drawRow('Payment Mode', mode, 586)

  // Amount Paid Highlight Box
  ctx.fillStyle = 'rgba(255,85,0,0.14)'
  ctx.beginPath()
  ctx.roundRect(76, 636, 608, 118, 20)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,85,0,0.5)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.textAlign = 'left'
  ctx.fillStyle = '#FF7A33'
  ctx.font = '800 22px sans-serif'
  ctx.fillText('AMOUNT PAID', 108, 704)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '900 48px sans-serif'
  ctx.fillText(amount, 652, 712)

  let nextY = 788
  if (due > 0) {
    ctx.fillStyle = 'rgba(239,68,68,0.16)'
    ctx.beginPath()
    ctx.roundRect(76, nextY, 608, 64, 16)
    ctx.fill()
    ctx.textAlign = 'left'
    ctx.fillStyle = '#FCA5A5'
    ctx.font = '700 21px sans-serif'
    ctx.fillText('BALANCE PENDING', 104, nextY + 40)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#F87171'
    ctx.font = '900 26px sans-serif'
    ctx.fillText(formatINR(due), 656, nextY + 40)
    nextY += 86
  }

  // Valid Till Box
  ctx.fillStyle = 'rgba(163,230,53,0.12)'
  ctx.beginPath()
  ctx.roundRect(76, nextY, 608, 74, 16)
  ctx.fill()
  ctx.strokeStyle = 'rgba(163,230,53,0.4)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.textAlign = 'left'
  ctx.fillStyle = '#D9F99D'
  ctx.font = '700 22px sans-serif'
  ctx.fillText('VALID TILL', 104, nextY + 45)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#A3E635'
  ctx.font = '900 28px sans-serif'
  ctx.fillText(expDate.toUpperCase(), 656, nextY + 47)

  // Footer
  ctx.textAlign = 'center'
  ctx.fillStyle = '#71717A'
  ctx.font = '700 20px sans-serif'
  ctx.fillText('POWERED BY FITPRO', 380, canvas.height - 64)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Could not generate receipt PNG'))
    }, 'image/png')
  })
}
