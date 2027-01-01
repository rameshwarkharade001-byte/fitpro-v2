import { getTodayISO } from './formatters'

const PREFIX = 'fitpro_v2_'

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors
  }
}

export function getRemindersSentToday(gymId) {
  const today = getTodayISO()
  const store = readJSON(`reminders_${gymId}`, {})
  return store[today] || {}
}

export function markReminderSent(gymId, memberId) {
  const today = getTodayISO()
  const store = readJSON(`reminders_${gymId}`, {})
  const todayMap = { ...(store[today] || {}), [memberId]: new Date().toISOString() }
  writeJSON(`reminders_${gymId}`, { [today]: todayMap })
  return todayMap
}

export function getMemberProgress(gymId, memberId) {
  const all = readJSON(`progress_${gymId}`, {})
  return all[memberId] || []
}

export function saveMemberProgress(gymId, memberId, entries) {
  const all = readJSON(`progress_${gymId}`, {})
  all[memberId] = entries
  writeJSON(`progress_${gymId}`, all)
}

export function getMemberPlans(gymId) {
  return readJSON(`plans_${gymId}`, {})
}

export function saveMemberPlan(gymId, memberId, plan) {
  const all = readJSON(`plans_${gymId}`, {})
  all[memberId] = { ...plan, updatedAt: new Date().toISOString() }
  writeJSON(`plans_${gymId}`, all)
  return all
}

// Membership freeze / pause records (synced to DB columns when migrated, local backup always)
export function getMemberPauses(gymId) {
  return readJSON(`pauses_${gymId}`, {})
}

export function setMemberPauseLocal(gymId, memberId, pauseObj) {
  const all = readJSON(`pauses_${gymId}`, {})
  if (!pauseObj) delete all[memberId]
  else all[memberId] = pauseObj
  writeJSON(`pauses_${gymId}`, all)
  return all
}

// Payment mode & balance due metadata (fallback when DB columns aren't migrated yet)
export function getPaymentMeta(gymId) {
  return readJSON(`paymeta_${gymId}`, {})
}

export function savePaymentMeta(gymId, paymentId, meta) {
  if (!paymentId) return {}
  const all = readJSON(`paymeta_${gymId}`, {})
  all[paymentId] = meta
  writeJSON(`paymeta_${gymId}`, all)
  return all
}

// Clean up all client-side records for a deleted member
export function clearMemberLocalData(gymId, memberId) {
  if (!gymId || !memberId) return
  const progress = readJSON(`progress_${gymId}`, {})
  if (memberId in progress) {
    delete progress[memberId]
    writeJSON(`progress_${gymId}`, progress)
  }
  const plans = readJSON(`plans_${gymId}`, {})
  if (memberId in plans) {
    delete plans[memberId]
    writeJSON(`plans_${gymId}`, plans)
  }
  const pauses = readJSON(`pauses_${gymId}`, {})
  if (memberId in pauses) {
    delete pauses[memberId]
    writeJSON(`pauses_${gymId}`, pauses)
  }
}

export function getGymExtras(gymId) {
  return readJSON(`gym_extras_${gymId}`, {
    phone: '',
    address: '',
    gstin: '',
    receiptNote: 'Fees once paid are non-refundable. Bring clean indoor shoes.',
  })
}

export function saveGymExtras(gymId, extras) {
  writeJSON(`gym_extras_${gymId}`, extras)
}
