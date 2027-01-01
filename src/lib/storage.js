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

// Track WhatsApp reminders sent today (duplicate guard)
export function getRemindersSentToday(gymId) {
  const today = getTodayISO()
  const store = readJSON(`reminders_${gymId}`, {})
  return store[today] || {}
}

export function markReminderSent(gymId, memberId) {
  const today = getTodayISO()
  const store = readJSON(`reminders_${gymId}`, {})
  const todayMap = { ...(store[today] || {}), [memberId]: new Date().toISOString() }
  // Keep only last 3 days
  const pruned = { [today]: todayMap }
  writeJSON(`reminders_${gymId}`, pruned)
  return todayMap
}

// Member BMI / Body progress logs (client-persisted without altering Supabase schema)
export function getMemberProgress(gymId, memberId) {
  const all = readJSON(`progress_${gymId}`, {})
  return all[memberId] || []
}

export function saveMemberProgress(gymId, memberId, entries) {
  const all = readJSON(`progress_${gymId}`, {})
  all[memberId] = entries
  writeJSON(`progress_${gymId}`, all)
}

// Assigned Workout & Diet Plans per member
export function getMemberPlans(gymId) {
  return readJSON(`plans_${gymId}`, {})
}

export function saveMemberPlan(gymId, memberId, plan) {
  const all = readJSON(`plans_${gymId}`, {})
  all[memberId] = { ...plan, updatedAt: new Date().toISOString() }
  writeJSON(`plans_${gymId}`, all)
  return all
}

// Optional gym extra metadata (address, contact phone, Instagram, receipt footer)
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
