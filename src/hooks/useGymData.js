import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import { FEATURE_FLAGS } from '../lib/features'
import {
  addDaysISO,
  addMonthsISO,
  daysUntil,
  getPaymentDateValue,
  getTodayISO,
  sanitizePhone,
  sanitizeText,
} from '../lib/formatters'
import {
  clearMemberLocalData,
  getGymExtras,
  getMemberPauses,
  getMemberPlans,
  getPaymentMeta,
  getRemindersSentToday,
  markReminderSent,
  saveGymExtras,
  saveMemberPlan,
  savePaymentMeta,
  setMemberPauseLocal,
} from '../lib/storage'

const ALLOWED_BATCHES = ['morning', 'evening', 'both']
const ALLOWED_PLANS = [1, 2, 3, 6, 12, 24]
const ALLOWED_MODES = ['upi', 'cash', 'card']

function detectRecoveryFromUrl() {
  try {
    const path = window.location.pathname || ''
    const hash = window.location.hash || ''
    const search = window.location.search || ''
    return path === '/reset-password' || /type=recovery/i.test(hash) || /type=recovery/i.test(search)
  } catch {
    return false
  }
}

export function useGymData({ showToast }) {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(() => detectRecoveryFromUrl())
  const [gym, setGym] = useState(null)
  const [gymLoading, setGymLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(false)

  const [members, setMembers] = useState([])
  const [todayAttendance, setTodayAttendance] = useState([])
  const [recentAttendance, setRecentAttendance] = useState([])
  const [payments, setPayments] = useState([])
  const [expenses, setExpenses] = useState([])
  const [enquiries, setEnquiries] = useState([])

  const [remindersSent, setRemindersSent] = useState({})
  const [memberPlans, setMemberPlans] = useState({})
  const [memberPauses, setMemberPauses] = useState({})
  const [paymentMeta, setPaymentMeta] = useState({})
  const [gymExtras, setGymExtras] = useState({})

  const syncLocalExtras = useCallback((gymId) => {
    if (!gymId) return
    setRemindersSent(getRemindersSentToday(gymId))
    setMemberPlans(getMemberPlans(gymId))
    setMemberPauses(getMemberPauses(gymId))
    setPaymentMeta(getPaymentMeta(gymId))
    setGymExtras(getGymExtras(gymId))
  }, [])

  const loadAllData = useCallback(async (gymId, { silent = false } = {}) => {
    if (!supabase || !gymId) return null
    if (!silent) setDataLoading(true)
    try {
      const today = getTodayISO()
      const thirtyDaysAgo = addDaysISO(today, -30)
      const [mRes, aRes, rRes, pRes, eRes, qRes] = await Promise.all([
        supabase.from('members').select('*').eq('gym_id', gymId).order('created_at', { ascending: false }),
        supabase.from('attendance').select('*').eq('gym_id', gymId).eq('check_in_date', today),
        supabase.from('attendance').select('member_id, check_in_date').eq('gym_id', gymId).gte('check_in_date', thirtyDaysAgo),
        supabase.from('payments').select('*').eq('gym_id', gymId),
        supabase.from('expenses').select('*').eq('gym_id', gymId).order('expense_date', { ascending: false }),
        supabase.from('enquiries').select('*').eq('gym_id', gymId).order('created_at', { ascending: false }),
      ])

      const firstError = mRes.error || aRes.error || pRes.error || eRes.error || qRes.error
      if (firstError) {
        showToast(firstError.message || 'Could not sync latest gym data.', 'error')
      }

      const sortedPayments = [...(pRes.data || [])].sort(
        (a, b) => new Date(getPaymentDateValue(b)) - new Date(getPaymentDateValue(a))
      )

      const snapshot = {
        members: mRes.data || [],
        todayAttendance: aRes.data || [],
        recentAttendance: rRes.data || [],
        payments: sortedPayments,
        expenses: eRes.data || [],
        enquiries: qRes.data || [],
      }

      setMembers(snapshot.members)
      setTodayAttendance(snapshot.todayAttendance)
      setRecentAttendance(snapshot.recentAttendance)
      setPayments(snapshot.payments)
      setExpenses(snapshot.expenses)
      setEnquiries(snapshot.enquiries)
      syncLocalExtras(gymId)
      return snapshot
    } finally {
      if (!silent) setDataLoading(false)
    }
  }, [showToast, syncLocalExtras])

  const fetchGym = useCallback(async (userId) => {
    if (!supabase || !userId) return
    setGymLoading(true)
    try {
      const { data, error } = await supabase
        .from('gyms')
        .select('*')
        .eq('owner_id', userId)
        .maybeSingle()
      if (error) {
        showToast(error.message || 'Failed to load gym profile.', 'error')
        return
      }
      if (data) {
        setGym(data)
        const status = data.approval_status || 'approved'
        const shouldGate = FEATURE_FLAGS.enforceApprovalGate && status !== 'approved'
        if (!shouldGate) {
          await loadAllData(data.id)
        } else {
          setMembers([])
          setTodayAttendance([])
          setRecentAttendance([])
          setPayments([])
          setExpenses([])
          setEnquiries([])
        }
      } else {
        setGym(null)
      }
    } finally {
      setGymLoading(false)
    }
  }, [loadAllData, showToast])

  useEffect(() => {
    if (!supabase) return
    let mounted = true
    const urlIsRecovery = detectRecoveryFromUrl()

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return
      setSession(s)
      setAuthReady(true)
      // Do NOT bypass the reset-password screen if in recovery flow
      if (s && !urlIsRecovery) fetchGym(s.user.id)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      if (!mounted) return
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
        setSession(s)
        setAuthReady(true)
        return
      }
      setSession(s)
      if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false)
        setGym(null)
        setMembers([])
        setTodayAttendance([])
        setRecentAttendance([])
        setPayments([])
        setExpenses([])
        setEnquiries([])
      } else if (!s) {
        setGym(null)
      } else if (s && !detectRecoveryFromUrl()) {
        fetchGym(s.user.id)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [fetchGym])

  const completePasswordReset = useCallback(async (newPassword) => {
    if (!supabase) return { error: 'Supabase not configured' }
    if (!newPassword || newPassword.length < 8) {
      return { error: 'Password must be at least 8 characters long.' }
    }
    const { data, error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { error: error.message }
    // Clean recovery path/hash/query so refresh doesn't reopen reset screen
    window.history.replaceState({}, '', '/')
    setIsPasswordRecovery(false)
    const uid = data?.user?.id || session?.user?.id
    if (uid) await fetchGym(uid)
    showToast('Password updated! You are now signed in.', 'success')
    return { ok: true }
  }, [fetchGym, session, showToast])

  const signOut = useCallback(async () => {
    if (detectRecoveryFromUrl()) {
      window.history.replaceState({}, '', '/')
    }
    setIsPasswordRecovery(false)
    setGym(null)
    setMembers([])
    setTodayAttendance([])
    setRecentAttendance([])
    setPayments([])
    setExpenses([])
    setEnquiries([])
    if (supabase && session) {
      await supabase.auth.signOut()
    }
    showToast('Signed out cleanly.', 'info')
  }, [session, showToast])

  const createGym = useCallback(async ({ gym_name, upi_id }) => {
    if (!supabase || !session) return { error: 'Not authenticated' }
    const cleanName = sanitizeText(gym_name, 80)
    const cleanUpi = sanitizeText(upi_id, 80)
    if (cleanName.length < 2) return { error: 'Gym name must be at least 2 characters.' }
    const { data, error } = await supabase
      .from('gyms')
      .insert({
        owner_id: session.user.id,
        gym_name: cleanName,
        upi_id: cleanUpi || null,
      })
      .select()
      .single()
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    setGym(data)
    const status = data.approval_status || 'approved'
    if (FEATURE_FLAGS.enforceApprovalGate && status === 'pending') {
      showToast(`${data.gym_name} submitted! Awaiting admin approval.`, 'info', 5500)
    } else {
      showToast(`${data.gym_name} is live!`, 'success')
      await loadAllData(data.id)
    }
    return { data }
  }, [loadAllData, session, showToast])

  const updateGymProfile = useCallback(async ({ gym_name, upi_id, extras }) => {
    if (extras && gym?.id) {
      const cleanExtras = {
        phone: sanitizeText(extras.phone, 20),
        address: sanitizeText(extras.address, 180),
        gstin: sanitizeText(extras.gstin, 24).toUpperCase(),
        receiptNote: sanitizeText(extras.receiptNote, 200),
      }
      saveGymExtras(gym.id, cleanExtras)
      setGymExtras(cleanExtras)
    }
    if (!supabase || !gym?.id || !session?.user?.id) return { error: 'Not connected to Supabase' }
    const cleanName = sanitizeText(gym_name, 80)
    const cleanUpi = sanitizeText(upi_id, 80)
    const { data, error } = await supabase
      .from('gyms')
      .update({ gym_name: cleanName, upi_id: cleanUpi || null })
      .eq('id', gym.id)
      .eq('owner_id', session.user.id)
      .select()
      .single()
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    setGym(data)
    showToast('Gym settings saved!', 'success')
    return { data }
  }, [gym, session, showToast])

  const validateMemberPayload = (payload) => {
    const full_name = sanitizeText(payload.full_name, 80)
    const phone = sanitizePhone(payload.phone)
    const batch = ALLOWED_BATCHES.includes(payload.batch) ? payload.batch : 'morning'
    const planNum = Number(payload.plan_months)
    const plan_months = ALLOWED_PLANS.includes(planNum) ? planNum : 1
    const fee_amount = Number(payload.fee_amount)
    const fee_status = payload.fee_status === 'paid' ? 'paid' : 'pending'
    const expiry_date = /^\d{4}-\d{2}-\d{2}$/.test(String(payload.expiry_date || ''))
      ? String(payload.expiry_date)
      : addMonthsISO(getTodayISO(), plan_months)

    if (full_name.length < 2) return { error: 'Member name must be at least 2 characters.' }
    if (phone.length !== 10) return { error: 'Enter a valid 10-digit Indian mobile number.' }
    if (!Number.isFinite(fee_amount) || fee_amount <= 0 || fee_amount > 1000000) {
      return { error: 'Fee amount must be between ₹1 and ₹10,00,000.' }
    }
    return { clean: { full_name, phone, batch, plan_months, fee_amount, fee_status, expiry_date } }
  }

  const addMember = useCallback(async (payload) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const { clean, error: valErr } = validateMemberPayload(payload)
    if (valErr) return { error: valErr }
    const { data, error } = await supabase
      .from('members')
      .insert({ gym_id: gym.id, ...clean })
      .select()
      .single()
    if (error) {
      const msg =
        /member limit/i.test(error.message || '') || error.hint === 'MEMBER_LIMIT_REACHED'
          ? error.message
          : /approval required/i.test(error.message || '') || error.hint === 'APPROVAL_REQUIRED'
          ? 'Your workspace must be approved before adding members.'
          : error.message
      showToast(msg, 'error', 6000)
      return { error: msg }
    }
    showToast(`${clean.full_name} registered!`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { data }
  }, [gym, loadAllData, showToast])

  const updateMember = useCallback(async (memberId, payload) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const { clean, error: valErr } = validateMemberPayload(payload)
    if (valErr) return { error: valErr }
    const { data, error } = await supabase
      .from('members')
      .update(clean)
      .eq('id', memberId)
      .eq('gym_id', gym.id)
      .select('id')
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    if (!data || data.length === 0) {
      showToast('Update blocked by permissions or member not found.', 'error')
      return { error: 'Member update failed' }
    }
    showToast(`${clean.full_name} updated.`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const deleteMember = useCallback(async (member) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const { data, error } = await supabase
      .from('members')
      .delete()
      .eq('id', member.id)
      .eq('gym_id', gym.id)
      .select('id')
    if (error) {
      const msg =
        error.code === '23503'
          ? 'Please run the FITPRO SQL migration (ON DELETE CASCADE) in Supabase SQL Editor first to delete members with payment history.'
          : error.message
      showToast(msg, 'error', 6000)
      return { error: msg }
    }
    if (!data || data.length === 0) {
      const msg = 'Delete blocked by Supabase RLS policy. Verify the DELETE policy on members.'
      showToast(msg, 'error', 5500)
      return { error: msg }
    }
    clearMemberLocalData(gym.id, member.id)
    showToast(`${member.full_name} and linked records deleted.`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  // Freeze / Pause or Resume membership (auto-shifts expiry_date on resume!)
  const toggleFreezeMember = useCallback(async (member, reason = '') => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const existingPause = memberPauses[member.id] || (member.paused_at ? { frozenAt: member.paused_at, remainingDays: member.paused_days_left } : null)

    if (existingPause) {
      const remaining = Math.max(1, Number(existingPause.remainingDays || 1))
      const newExpiry = addDaysISO(getTodayISO(), remaining)
      // Try updating DB pause columns if migrated, fallback gracefully
      let res = await supabase
        .from('members')
        .update({ expiry_date: newExpiry, paused_at: null, paused_days_left: null })
        .eq('id', member.id)
        .eq('gym_id', gym.id)
      if (res.error && (res.error.code === 'PGRST204' || res.error.code === '42703')) {
        res = await supabase
          .from('members')
          .update({ expiry_date: newExpiry })
          .eq('id', member.id)
          .eq('gym_id', gym.id)
      }
      if (res.error) {
        showToast(res.error.message, 'error')
        return { error: res.error.message }
      }
      setMemberPauses(setMemberPauseLocal(gym.id, member.id, null))
      showToast(`${member.full_name} resumed! Valid till ${newExpiry}.`, 'success')
      await loadAllData(gym.id, { silent: true })
      return { ok: true, resumed: true }
    }

    const left = daysUntil(member.expiry_date)
    if (left <= 0) {
      showToast('Cannot freeze an already expired membership.', 'error')
      return { error: 'Membership expired' }
    }
    const pauseObj = { frozenAt: getTodayISO(), remainingDays: left, reason: sanitizeText(reason, 80) }
    const dbTry = await supabase
      .from('members')
      .update({ paused_at: pauseObj.frozenAt, paused_days_left: pauseObj.remainingDays })
      .eq('id', member.id)
      .eq('gym_id', gym.id)
    if (dbTry.error && dbTry.error.code !== 'PGRST204' && dbTry.error.code !== '42703') {
      showToast(dbTry.error.message, 'error')
      return { error: dbTry.error.message }
    }
    setMemberPauses(setMemberPauseLocal(gym.id, member.id, pauseObj))
    showToast(`${member.full_name} paused (${left} days frozen).`, 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true, paused: true }
  }, [gym, loadAllData, memberPauses, showToast])

  // Daily Check-In (gracefully supports optional check_in_time column)
  const markPresent = useCallback(async (memberId, { silent = false } = {}) => {
    if (!supabase || !gym?.id) return { status: 'error', error: 'Not connected to Supabase' }
    const existing = todayAttendance.find((a) => a.member_id === memberId)
    if (existing) {
      if (!silent) showToast('Already checked in today.', 'info')
      return { status: 'duplicate', record: existing }
    }
    const nowIso = new Date().toISOString()
    let { error } = await supabase
      .from('attendance')
      .insert({ gym_id: gym.id, member_id: memberId, check_in_time: nowIso })
    if (error && (error.code === 'PGRST204' || error.code === '42703')) {
      const retry = await supabase.from('attendance').insert({ gym_id: gym.id, member_id: memberId })
      error = retry.error
    }
    if (error) {
      if (error.code === '23505') {
        if (!silent) showToast('Already checked in today.', 'info')
        return { status: 'duplicate' }
      }
      if (!silent) showToast(error.message, 'error')
      return { status: 'error', error: error.message }
    }
    await loadAllData(gym.id, { silent: true })
    if (!silent) showToast('Check-in logged live!', 'success')
    return { status: 'checked_in' }
  }, [gym, loadAllData, showToast, todayAttendance])

  // Daily Check-Out (updates check_out_time on today's attendance row)
  const checkOutMember = useCallback(async (memberId, { silent = false } = {}) => {
    if (!supabase || !gym?.id) return { status: 'error', error: 'Not connected to Supabase' }
    const today = getTodayISO()
    const nowIso = new Date().toISOString()
    const { data, error } = await supabase
      .from('attendance')
      .update({ check_out_time: nowIso })
      .eq('gym_id', gym.id)
      .eq('member_id', memberId)
      .eq('check_in_date', today)
      .select()
    if (error) {
      if (error.code === 'PGRST204' || error.code === '42703') {
        if (!silent) showToast('Run the SQL migration to enable Check-Out timestamps.', 'info')
        return { status: 'error', error: 'Migration pending' }
      }
      if (!silent) showToast(error.message, 'error')
      return { status: 'error', error: error.message }
    }
    if (!data || data.length === 0) {
      if (!silent) showToast('Member has not checked in today.', 'error')
      return { status: 'error', error: 'Not checked in' }
    }
    await loadAllData(gym.id, { silent: true })
    if (!silent) showToast('Check-out recorded!', 'success')
    return { status: 'checked_out', record: data[0] }
  }, [gym, loadAllData, showToast])

  // Fee Collection with Payment Mode (UPI/Cash/Card) + Partial Payment Balance Due
  const recordPayment = useCallback(async (member, { amount, monthsAdded, paymentMode = 'upi', balanceDue = 0 } = {}) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const cleanAmount = Number(amount ?? member.fee_amount)
    const cleanMonths = Number(monthsAdded ?? member.plan_months ?? 1)
    const cleanDue = Math.max(0, Number(balanceDue || 0))
    const cleanMode = ALLOWED_MODES.includes(paymentMode) ? paymentMode : 'upi'

    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || cleanAmount > 1000000) {
      showToast('Payment amount must be between ₹1 and ₹10,00,000.', 'error')
      return { error: 'Invalid payment amount' }
    }
    if (!Number.isInteger(cleanMonths) || cleanMonths < 0 || cleanMonths > 36) {
      showToast('Invalid plan months value.', 'error')
      return { error: 'Invalid plan months' }
    }

    let res = await supabase
      .from('payments')
      .insert({
        gym_id: gym.id,
        member_id: member.id,
        amount: cleanAmount,
        months_added: cleanMonths,
        payment_mode: cleanMode,
        balance_due: cleanDue,
      })
      .select()
      .single()

    // Backwards-compatible fallback before optional SQL migration columns exist
    if (res.error && (res.error.code === 'PGRST204' || res.error.code === '42703')) {
      res = await supabase
        .from('payments')
        .insert({
          gym_id: gym.id,
          member_id: member.id,
          amount: cleanAmount,
          months_added: cleanMonths,
        })
        .select()
        .single()
    }

    if (res.error) {
      showToast(res.error.message, 'error')
      return { error: res.error.message }
    }

    const paymentRow = res.data
    if (paymentRow?.id) {
      setPaymentMeta(savePaymentMeta(gym.id, paymentRow.id, { payment_mode: cleanMode, balance_due: cleanDue }))
    }

    // Clear pause if renewing
    if (memberPauses[member.id]) {
      setMemberPauses(setMemberPauseLocal(gym.id, member.id, null))
    }

    const snapshot = await loadAllData(gym.id, { silent: true })
    const refreshedMember = snapshot?.members?.find((m) => m.id === member.id) || {
      ...member,
      fee_status: cleanDue > 0 ? 'pending' : 'paid',
      expiry_date: cleanMonths > 0 ? addMonthsISO(member.expiry_date, cleanMonths) : member.expiry_date,
    }
    showToast(
      cleanDue > 0
        ? `₹${cleanAmount} received (${cleanMode.toUpperCase()}) • Balance ₹${cleanDue} pending.`
        : `₹${cleanAmount} collected (${cleanMode.toUpperCase()}) & pass extended!`,
      'success'
    )
    return {
      payment: { ...paymentRow, payment_mode: cleanMode, balance_due: cleanDue },
      member: refreshedMember,
      newExpiry: refreshedMember.expiry_date,
      paymentMode: cleanMode,
      balanceDue: cleanDue,
    }
  }, [gym, loadAllData, memberPauses, showToast])

  const addExpense = useCallback(async ({ title, amount, expense_date }) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const cleanTitle = sanitizeText(title, 100)
    const cleanAmount = Number(amount)
    if (!cleanTitle || !Number.isFinite(cleanAmount) || cleanAmount <= 0 || cleanAmount > 1000000) {
      showToast('Enter a valid expense title and amount (₹1–₹10,00,000).', 'error')
      return { error: 'Invalid expense' }
    }
    const payload = { gym_id: gym.id, title: cleanTitle, amount: cleanAmount }
    if (expense_date && /^\d{4}-\d{2}-\d{2}$/.test(expense_date)) payload.expense_date = expense_date
    const { error } = await supabase.from('expenses').insert(payload)
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Expense "${cleanTitle}" logged.`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const deleteExpense = useCallback(async (expense) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const { data, error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expense.id)
      .eq('gym_id', gym.id)
      .select('id')
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    if (!data || data.length === 0) {
      showToast('Delete blocked by RLS policy.', 'error')
      return { error: 'Blocked' }
    }
    showToast(`Deleted "${expense.title}".`, 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const addEnquiry = useCallback(async ({ full_name, phone, notes }) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const cleanName = sanitizeText(full_name, 80)
    const cleanPhone = sanitizePhone(phone)
    if (cleanName.length < 2 || cleanPhone.length !== 10) {
      showToast('Enter lead name and valid 10-digit phone.', 'error')
      return { error: 'Invalid lead details' }
    }
    const { error } = await supabase.from('enquiries').insert({
      gym_id: gym.id,
      full_name: cleanName,
      phone: cleanPhone,
      notes: sanitizeText(notes, 200),
    })
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Lead "${cleanName}" saved!`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const deleteEnquiry = useCallback(async (enquiryId, { silent = false } = {}) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const { data, error } = await supabase
      .from('enquiries')
      .delete()
      .eq('id', enquiryId)
      .eq('gym_id', gym.id)
      .select('id')
    if (error) {
      if (!silent) showToast(error.message, 'error')
      return { error: error.message }
    }
    if (!data || data.length === 0) {
      if (!silent) showToast('Delete blocked by RLS policy.', 'error')
      return { error: 'Blocked' }
    }
    if (!silent) showToast('Enquiry removed.', 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const recordReminderSent = useCallback((memberId) => {
    if (!gym?.id) return
    setRemindersSent(markReminderSent(gym.id, memberId))
  }, [gym])

  const assignMemberPlan = useCallback((memberId, plan) => {
    if (!gym?.id) return
    setMemberPlans(saveMemberPlan(gym.id, memberId, plan))
    showToast('Workout & Diet plan saved!', 'success')
  }, [gym, showToast])

  const approvalStatus = gym ? (gym.approval_status || 'approved') : null
  const planTier = gym?.plan_tier || 'free'
  const memberLimit = Number.isFinite(Number(gym?.member_limit))
    ? Number(gym.member_limit)
    : FEATURE_FLAGS.enforceMemberLimit
    ? FEATURE_FLAGS.freeTierMemberLimit
    : FEATURE_FLAGS.openTestingMemberLimit
  const isApproved = !FEATURE_FLAGS.enforceApprovalGate || approvalStatus === 'approved'
  const refreshGym = useCallback(() => {
    if (session?.user?.id) return fetchGym(session.user.id)
    return null
  }, [fetchGym, session])

  return {
    session,
    authReady,
    isPasswordRecovery,
    gym,
    approvalStatus,
    planTier,
    memberLimit,
    isApproved,
    gymLoading,
    dataLoading,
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
    completePasswordReset,
    signOut,
    createGym,
    updateGymProfile,
    refreshGym,
    refreshData: () => gym?.id && loadAllData(gym.id),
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
