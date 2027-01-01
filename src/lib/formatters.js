export function getTodayISO() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addMonthsISO(dateStr, months) {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const start = base > today ? base : today
  const result = new Date(start)
  result.setMonth(result.getMonth() + Number(months || 1))
  const y = result.getFullYear()
  const m = String(result.getMonth() + 1).padStart(2, '0')
  const d = String(result.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function daysUntil(dateStr) {
  if (!dateStr) return -999
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${dateStr.slice(0, 10)}T00:00:00`)
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

export function getMemberStatus(member) {
  const days = daysUntil(member?.expiry_date)
  if (days < 0) {
    return {
      key: 'expired',
      label: 'Expired',
      detail: `${Math.abs(days)}d ago`,
      days,
      badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      dotClass: 'bg-rose-400',
    }
  }
  if (days <= 5) {
    return {
      key: 'expiring',
      label: days === 0 ? 'Expires Today' : 'Expiring Soon',
      detail: days === 0 ? 'Today' : `in ${days}d`,
      days,
      badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      dotClass: 'bg-amber-400',
    }
  }
  if (member?.fee_status === 'pending') {
    return {
      key: 'pending',
      label: 'Fee Pending',
      detail: `${days}d left`,
      days,
      badgeClass: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
      dotClass: 'bg-orange-400',
    }
  }
  return {
    key: 'active',
    label: 'Active',
    detail: `${days}d left`,
    days,
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  }
}

export function formatINR(amount, { compact = false } = {}) {
  const num = Number(amount || 0)
  if (compact && Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(1).replace(/\.0$/, '')}L`
  }
  if (compact && Math.abs(num) >= 1000) {
    return `₹${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function buildWhatsAppUrl(phone, text) {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  const tenDigit = digits.length >= 10 ? digits.slice(-10) : digits
  const fullPhone = digits.length > 10 && digits.startsWith('91') ? digits : `91${tenDigit}`
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`
}

export function openWhatsApp(phone, text) {
  const url = buildWhatsAppUrl(phone, text)
  if (!url) return false
  window.open(url, '_blank', 'noopener,noreferrer')
  return true
}

export function exportToCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '')
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }
  const csvContent =
    '\uFEFF' +
    [
      headers.map((h) => escapeCell(h.label)).join(','),
      ...rows.map((row) => headers.map((h) => escapeCell(row[h.key])).join(',')),
    ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function getReceiptNumber(payment, index = 0) {
  const rawId = String(payment?.id || index + 1).replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  const suffix = rawId.slice(-6).padStart(6, '0')
  return `FP-${suffix}`
}

export function getPaymentDateValue(payment) {
  return payment?.payment_date || payment?.paid_at || payment?.created_at || getTodayISO()
}

export function computeBMI(weightKg, heightCm) {
  const w = Number(weightKg)
  const h = Number(heightCm) / 100
  if (!w || !h || w <= 0 || h <= 0) return null
  const bmi = w / (h * h)
  // Asian/Indian BMI cutoffs (WHO Asian-Pacific guideline)
  let category = 'Normal'
  let color = 'text-emerald-400'
  let bg = 'bg-emerald-500/15 border-emerald-500/30'
  if (bmi < 18.5) {
    category = 'Underweight'
    color = 'text-cyan-400'
    bg = 'bg-cyan-500/15 border-cyan-500/30'
  } else if (bmi >= 23 && bmi < 25) {
    category = 'Overweight'
    color = 'text-amber-300'
    bg = 'bg-amber-500/15 border-amber-500/30'
  } else if (bmi >= 25) {
    category = 'Obese'
    color = 'text-rose-400'
    bg = 'bg-rose-500/15 border-rose-500/30'
  }
  const minIdeal = Math.round(18.5 * h * h)
  const maxIdeal = Math.round(22.9 * h * h)
  return {
    value: Number(bmi.toFixed(1)),
    category,
    color,
    bg,
    idealRange: `${minIdeal}–${maxIdeal} kg`,
  }
}

// Offline Web Audio synthesizer for instant QR Scanner feedback chimes
let audioCtx = null
export function playScanSound(type = 'success') {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    if (!audioCtx) audioCtx = new AudioContextClass()
    if (audioCtx.state === 'suspended') audioCtx.resume()

    const now = audioCtx.currentTime
    const playTone = (freq, startOffset, duration, wave = 'sine', gainPeak = 0.14) => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = wave
      osc.frequency.setValueAtTime(freq, now + startOffset)
      gain.gain.setValueAtTime(0.0001, now + startOffset)
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(now + startOffset)
      osc.stop(now + startOffset + duration + 0.02)
    }

    if (type === 'success') {
      playTone(660, 0, 0.11, 'triangle', 0.16)
      playTone(990, 0.09, 0.18, 'triangle', 0.16)
      navigator.vibrate?.([60])
    } else if (type === 'warning') {
      playTone(520, 0, 0.11, 'sine', 0.13)
      playTone(520, 0.14, 0.11, 'sine', 0.13)
      navigator.vibrate?.([40, 40, 40])
    } else {
      playTone(220, 0, 0.22, 'sawtooth', 0.1)
      playTone(170, 0.16, 0.28, 'sawtooth', 0.1)
      navigator.vibrate?.([140, 60, 140])
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function getBatchLabel(batch) {
  if (batch === 'morning') return 'Morning'
  if (batch === 'evening') return 'Evening'
  if (batch === 'both') return 'Both'
  return batch || 'General'
}

export function monthKey(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(key) {
  if (!key) return ''
  const [y, m] = key.split('-')
  const d = new Date(Number(y), Number(m) - 1, 1)
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}

export function getReceiptText({ gym, member, payment, receiptNo, newExpiry }) {
  const paidDate = formatDate(getPaymentDateValue(payment))
  const expDate = formatDate(newExpiry || member?.expiry_date)
  return [
    `*PAYMENT RECEIPT — ${gym?.gym_name || 'FitPro Gym'}* ✅`,
    `Receipt No: #${receiptNo}`,
    `Date: ${paidDate}`,
    `--------------------------------`,
    `Member: ${member?.full_name || 'Member'}`,
    `Phone: ${member?.phone || '-'}`,
    `Batch: ${getBatchLabel(member?.batch)}`,
    `Plan: ${payment?.months_added || member?.plan_months || 1} Month(s)`,
    `Amount Paid: *${formatINR(payment?.amount)}*`,
    `New Expiry Date: *${expDate}*`,
    `Status: PAID ✅`,
    `--------------------------------`,
    `Thank you for training with *${gym?.gym_name}*! 💪`,
    `_Powered by FitPro v2 OS_`,
  ].join('\n')
}
