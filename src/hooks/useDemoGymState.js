import { useState, useCallback } from 'react'
import { createDemoSeed } from '../lib/demoData'
import { FEATURE_FLAGS } from '../lib/features'
import { addDaysISO, addMonthsISO, daysUntil, getTodayISO, sanitizePhone, sanitizeText } from '../lib/formatters'

const ALLOWED_BATCHES = ['morning', 'evening', 'both']
const ALLOWED_PLANS = [1, 2, 3, 6, 12, 24]
const ALLOWED_MODES = ['upi', 'cash', 'card']

// 100% in-memory sandbox state — zero Supabase reads/writes and zero live localStorage pollution
export function useDemoGymState({ showToast, onExit }) {
  const [seed] = useState(() => createDemoSeed())
  const [gym, setGym] = useState(seed.gym)
  const [members, setMembers] = useState(seed.members)
  const [todayAttendance, setTodayAttendance] = useState(seed.todayAttendance)
  const [recentAttendance, setRecentAttendance] = useState(seed.recentAttendance)
  const [payments, setPayments] = useState(seed.payments)
  const [expenses, setExpenses] = useState(seed.expenses)
  const [enquiries, setEnquiries] = useState(seed.enquiries)
  const [gymExtras, setGymExtras] = useState(seed.gymExtras)
  const [remindersSent, setRemindersSent] = useState({})
  const [memberPlans, setMemberPlans] = useState({})
  const [memberPauses, setMemberPauses] = useState({})
  const [paymentMeta, setPaymentMeta] = useState({})

  const updateGymProfile = useCallback(async ({ gym_name, upi_id, extras }) => {
    setGym((prev) => ({
      ...prev,
      gym_name: sanitizeText(gym_name, 80) || prev.gym_name,
      upi_id: sanitizeText(upi_id, 80) || null,
    }))
    if (extras) {
      setGymExtras({
        phone: sanitizeText(extras.phone, 20),
        address: sanitizeText(extras.address, 180),
        gstin: sanitizeText(extras.gstin, 24).toUpperCase(),
        receiptNote: sanitizeText(extras.receiptNote, 200),
      })
    }
    showToast('Demo settings updated in-memory only.', 'info')
    return { ok: true }
  }, [showToast])

  const addMember = useCallback(async (payload) => {
    const limit = Number(gym.member_limit || FEATURE_FLAGS.openTestingMemberLimit)
    if (FEATURE_FLAGS.enforceMemberLimit && members.length >= limit) {
      const msg = `Demo limit reached (${members.length}/${limit} on FREE plan). In production, PostgreSQL enforces this cap server-side.`
      showToast(msg, 'error', 5500)
      return { error: msg }
    }
    const full_name = sanitizeText(payload.full_name, 80)
    const phone = sanitizePhone(payload.phone)
    const fee_amount = Number(payload.fee_amount)
    const plan_months = ALLOWED_PLANS.includes(Number(payload.plan_months)) ? Number(payload.plan_months) : 1
    if (full_name.length < 2) return { error: 'Member name must be at least 2 characters.' }
    if (phone.length !== 10) return { error: 'Enter a valid 10-digit Indian mobile number.' }
    if (!Number.isFinite(fee_amount) || fee_amount <= 0 || fee_amount > 1000000) {
      return { error: 'Fee amount must be between ₹1 and ₹10,00,000.' }
    }
    const row = {
      id: `demo-m-${Date.now()}`,
      gym_id: gym.id,
      full_name,
      phone,
      batch: ALLOWED_BATCHES.includes(payload.batch) ? payload.batch : 'morning',
      plan_months,
      fee_amount,
      fee_status: payload.fee_status === 'paid' ? 'paid' : 'pending',
      expiry_date: /^\d{4}-\d{2}-\d{2}$/.test(String(payload.expiry_date || ''))
        ? String(payload.expiry_date)
        : addMonthsISO(getTodayISO(), plan_months),
      created_at: new Date().toISOString(),
      paused_at: null,
      paused_days_left: null,
    }
    setMembers((prev) => [row, ...prev])
    showToast(
      FEATURE_FLAGS.enforceMemberLimit
        ? `${row.full_name} added in Demo Mode (${members.length + 1}/${limit} Free slots).`
        : `${row.full_name} added in Demo Mode!`,
      'success'
    )
    return { data: row }
  }, [gym.id, gym.member_limit, members.length, showToast])

  const updateMember = useCallback(async (memberId, payload) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              full_name: sanitizeText(payload.full_name, 80) || m.full_name,
              phone: sanitizePhone(payload.phone) || m.phone,
              batch: ALLOWED_BATCHES.includes(payload.batch) ? payload.batch : m.batch,
              plan_months: ALLOWED_PLANS.includes(Number(payload.plan_months)) ? Number(payload.plan_months) : m.plan_months,
              fee_amount: Number(payload.fee_amount || m.fee_amount),
              fee_status: payload.fee_status === 'paid' ? 'paid' : 'pending',
              expiry_date: payload.expiry_date || m.expiry_date,
            }
          : m
      )
    )
    showToast('Demo member updated in-memory.', 'success')
    return { ok: true }
  }, [showToast])

  const deleteMember = useCallback(async (member) => {
    setMembers((prev) => prev.filter((m) => m.id !== member.id))
    setTodayAttendance((prev) => prev.filter((a) => a.member_id !== member.id))
    setPayments((prev) => prev.filter((p) => p.member_id !== member.id))
    showToast(`${member.full_name} removed from Demo Mode.`, 'info')
    return { ok: true }
  }, [showToast])

  const toggleFreezeMember = useCallback(async (member, reason = '') => {
    if (memberPauses[member.id]) {
      const remaining = Math.max(1, Number(memberPauses[member.id].remainingDays || 1))
      const newExpiry = addDaysISO(getTodayISO(), remaining)
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, expiry_date: newExpiry, paused_at: null, paused_days_left: null } : m))
      )
      setMemberPauses((prev) => {
        const next = { ...prev }
        delete next[member.id]
        return next
      })
      showToast(`${member.full_name} resumed in Demo Mode.`, 'success')
      return { ok: true, resumed: true }
    }
    const left = daysUntil(member.expiry_date)
    if (left <= 0) {
      showToast('Cannot freeze an already expired membership.', 'error')
      return { error: 'Membership expired' }
    }
    const pauseObj = { frozenAt: getTodayISO(), remainingDays: left, reason: sanitizeText(reason, 80) }
    setMemberPauses((prev) => ({ ...prev, [member.id]: pauseObj }))
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, paused_at: pauseObj.frozenAt, paused_days_left: left } : m))
    )
    showToast(`${member.full_name} paused in Demo Mode.`, 'info')
    return { ok: true, paused: true }
  }, [memberPauses, showToast])

  const markPresent = useCallback(async (memberId, { silent = false } = {}) => {
    const existing = todayAttendance.find((a) => a.member_id === memberId)
    if (existing) {
      if (!silent) showToast('Already checked in today (Demo).', 'info')
      return { status: 'duplicate', record: existing }
    }
    const today = getTodayISO()
    const rec = { id: `demo-a-${Date.now()}`, gym_id: gym.id, member_id: memberId, check_in_date: today, check_in_time: new Date().toISOString(), check_out_time: null }
    setTodayAttendance((prev) => [rec, ...prev])
    setRecentAttendance((prev) => [{ member_id: memberId, check_in_date: today }, ...prev])
    if (!silent) showToast('Demo check-in logged!', 'success')
    return { status: 'checked_in' }
  }, [gym.id, showToast, todayAttendance])

  const checkOutMember = useCallback(async (memberId, { silent = false } = {}) => {
    const existing = todayAttendance.find((a) => a.member_id === memberId)
    if (!existing) {
      if (!silent) showToast('Member has not checked in today.', 'error')
      return { status: 'error', error: 'Not checked in' }
    }
    const updated = { ...existing, check_out_time: new Date().toISOString() }
    setTodayAttendance((prev) => prev.map((a) => (a.member_id === memberId ? updated : a)))
    if (!silent) showToast('Demo check-out recorded!', 'success')
    return { status: 'checked_out', record: updated }
  }, [showToast, todayAttendance])

  const recordPayment = useCallback(async (member, { amount, monthsAdded, paymentMode = 'upi', balanceDue = 0 } = {}) => {
    const cleanAmount = Number(amount ?? member.fee_amount)
    const cleanMonths = Number(monthsAdded ?? member.plan_months ?? 1)
    const cleanDue = Math.max(0, Number(balanceDue || 0))
    const cleanMode = ALLOWED_MODES.includes(paymentMode) ? paymentMode : 'upi'
    const newExpiry = cleanMonths > 0 ? addMonthsISO(member.expiry_date, cleanMonths) : member.expiry_date
    const paymentRow = {
      id: `demo-p-${Date.now()}`,
      gym_id: gym.id,
      member_id: member.id,
      amount: cleanAmount,
      months_added: cleanMonths,
      payment_mode: cleanMode,
      balance_due: cleanDue,
      payment_date: getTodayISO(),
    }
    const refreshedMember = {
      ...member,
      fee_status: cleanDue > 0 ? 'pending' : 'paid',
      expiry_date: newExpiry,
      paused_at: null,
      paused_days_left: null,
    }
    setPayments((prev) => [paymentRow, ...prev])
    setPaymentMeta((prev) => ({ ...prev, [paymentRow.id]: { payment_mode: cleanMode, balance_due: cleanDue } }))
    setMembers((prev) => prev.map((m) => (m.id === member.id ? refreshedMember : m)))
    setMemberPauses((prev) => {
      const next = { ...prev }
      delete next[member.id]
      return next
    })
    showToast(`Demo fee ₹${cleanAmount} recorded (${cleanMode.toUpperCase()})!`, 'success')
    return { payment: paymentRow, member: refreshedMember, newExpiry, paymentMode: cleanMode, balanceDue: cleanDue }
  }, [gym.id, showToast])

  const addExpense = useCallback(async ({ title, amount, expense_date }) => {
    const cleanTitle = sanitizeText(title, 100)
    const cleanAmount = Number(amount)
    if (!cleanTitle || !Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      showToast('Enter a valid expense title and amount.', 'error')
      return { error: 'Invalid expense' }
    }
    setExpenses((prev) => [
      { id: `demo-e-${Date.now()}`, gym_id: gym.id, title: cleanTitle, amount: cleanAmount, expense_date: expense_date || getTodayISO() },
      ...prev,
    ])
    showToast(`Demo expense "${cleanTitle}" logged.`, 'success')
    return { ok: true }
  }, [gym.id, showToast])

  const deleteExpense = useCallback(async (expense) => {
    setExpenses((prev) => prev.filter((e) => e.id !== expense.id))
    showToast(`Removed demo expense "${expense.title}".`, 'info')
    return { ok: true }
  }, [showToast])

  const addEnquiry = useCallback(async ({ full_name, phone, notes }) => {
    const cleanName = sanitizeText(full_name, 80)
    const cleanPhone = sanitizePhone(phone)
    if (cleanName.length < 2 || cleanPhone.length !== 10) {
      showToast('Enter lead name and valid 10-digit phone.', 'error')
      return { error: 'Invalid lead' }
    }
    setEnquiries((prev) => [
      { id: `demo-q-${Date.now()}`, gym_id: gym.id, full_name: cleanName, phone: cleanPhone, notes: sanitizeText(notes, 200), created_at: getTodayISO() },
      ...prev,
    ])
    showToast(`Demo lead "${cleanName}" saved.`, 'success')
    return { ok: true }
  }, [gym.id, showToast])

  const deleteEnquiry = useCallback(async (enquiryId, { silent = false } = {}) => {
    setEnquiries((prev) => prev.filter((q) => q.id !== enquiryId))
    if (!silent) showToast('Demo enquiry removed.', 'info')
    return { ok: true }
  }, [showToast])

  const recordReminderSent = useCallback((memberId) => {
    setRemindersSent((prev) => ({ ...prev, [memberId]: new Date().toISOString() }))
  }, [])

  const assignMemberPlan = useCallback((memberId, plan) => {
    setMemberPlans((prev) => ({ ...prev, [memberId]: { ...plan, updatedAt: new Date().toISOString() } }))
    showToast('Demo workout plan assigned!', 'success')
  }, [showToast])

  return {
    gym,
    approvalStatus: 'approved',
    planTier: gym.plan_tier,
    memberLimit: gym.member_limit,
    isApproved: true,
    dataLoading: false,
    members,
    todayAttendance,
    recentAttendance,
    payments,
    expenses,
    enquiries,
    remindersSent,
    memberPlans,
    memberPauses,
    paymentMeta,
    gymExtras,
    refreshData: () => showToast('Demo Mode runs strictly in-memory with sample data.', 'info'),
    signOut: onExit,
    updateGymProfile,
    addMember,
    updateMember,
    deleteMember,
    toggleFreezeMember,
    markPresent,
    checkOutMember,
    recordPayment,
    addExpense,
    deleteExpense,
    addEnquiry,
    deleteEnquiry,
    recordReminderSent,
    assignMemberPlan,
  }
}
