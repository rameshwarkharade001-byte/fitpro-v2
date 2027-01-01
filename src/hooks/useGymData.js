import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import { createDemoSeed } from '../lib/demoData'
import { addMonthsISO, getPaymentDateValue, getTodayISO } from '../lib/formatters'
import { getGymExtras, getMemberPlans, getRemindersSentToday, markReminderSent, saveGymExtras, saveMemberPlan } from '../lib/storage'

export function useGymData({ showToast }) {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [demoMode, setDemoMode] = useState(false)
  const [gym, setGym] = useState(null)
  const [gymLoading, setGymLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(false)

  const [members, setMembers] = useState([])
  const [todayAttendance, setTodayAttendance] = useState([])
  const [payments, setPayments] = useState([])
  const [expenses, setExpenses] = useState([])
  const [enquiries, setEnquiries] = useState([])

  const [remindersSent, setRemindersSent] = useState({})
  const [memberPlans, setMemberPlans] = useState({})
  const [gymExtras, setGymExtras] = useState({})

  const syncLocalExtras = useCallback((gymId) => {
    if (!gymId) return
    setRemindersSent(getRemindersSentToday(gymId))
    setMemberPlans(getMemberPlans(gymId))
    setGymExtras(getGymExtras(gymId))
  }, [])

  const loadAllData = useCallback(async (gymId, { silent = false } = {}) => {
    if (!supabase || !gymId) return null
    if (!silent) setDataLoading(true)
    try {
      const today = getTodayISO()
      const [mRes, aRes, pRes, eRes, qRes] = await Promise.all([
        supabase.from('members').select('*').eq('gym_id', gymId).order('created_at', { ascending: false }),
        supabase.from('attendance').select('*').eq('gym_id', gymId).eq('check_in_date', today),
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
        payments: sortedPayments,
        expenses: eRes.data || [],
        enquiries: qRes.data || [],
      }

      setMembers(snapshot.members)
      setTodayAttendance(snapshot.todayAttendance)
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
        await loadAllData(data.id)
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
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return
      setSession(s)
      setAuthReady(true)
      if (s) fetchGym(s.user.id)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!mounted) return
      setSession(s)
      if (s) {
        setDemoMode(false)
        fetchGym(s.user.id)
      } else {
        setGym((prev) => (prev?.id === 'demo-royal-fitness' ? prev : null))
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [fetchGym])

  const startDemo = useCallback(() => {
    const seed = createDemoSeed()
    setDemoMode(true)
    setGym(seed.gym)
    setMembers(seed.members)
    setTodayAttendance(seed.todayAttendance)
    setPayments(seed.payments)
    setExpenses(seed.expenses)
    setEnquiries(seed.enquiries)
    syncLocalExtras(seed.gym.id)
    showToast('Live Demo loaded — try QR Scan, Payments, Receipts & Charts!', 'success')
  }, [showToast, syncLocalExtras])

  const signOut = useCallback(async () => {
    setDemoMode(false)
    setGym(null)
    setMembers([])
    setTodayAttendance([])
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
    const { data, error } = await supabase
      .from('gyms')
      .insert({
        owner_id: session.user.id,
        gym_name: gym_name.trim(),
        upi_id: upi_id.trim() || null,
      })
      .select()
      .single()
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    setGym(data)
    showToast(`${data.gym_name} is live!`, 'success')
    await loadAllData(data.id)
    return { data }
  }, [loadAllData, session, showToast])

  const updateGymProfile = useCallback(async ({ gym_name, upi_id, extras }) => {
    if (extras && gym?.id) {
      saveGymExtras(gym.id, extras)
      setGymExtras(extras)
    }
    if (demoMode) {
      setGym((prev) => ({ ...prev, gym_name: gym_name.trim(), upi_id: upi_id.trim() }))
      showToast('Gym settings updated (Demo).', 'success')
      return { ok: true }
    }
    const { data, error } = await supabase
      .from('gyms')
      .update({ gym_name: gym_name.trim(), upi_id: upi_id.trim() || null })
      .eq('id', gym.id)
      .select()
      .single()
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    setGym(data)
    showToast('Gym settings saved!', 'success')
    return { data }
  }, [demoMode, gym, showToast])

  const addMember = useCallback(async (payload) => {
    const expiryDate = payload.expiry_date || addMonthsISO(getTodayISO(), Number(payload.plan_months))
    const clean = {
      full_name: payload.full_name.trim(),
      phone: payload.phone.trim(),
      batch: payload.batch,
      plan_months: Number(payload.plan_months),
      fee_amount: Number(payload.fee_amount),
      fee_status: payload.fee_status || 'pending',
      expiry_date: expiryDate,
    }
    if (demoMode) {
      const created = { id: `m_${Date.now()}`, ...clean, created_at: new Date().toISOString() }
      setMembers((prev) => [created, ...prev])
      showToast(`${clean.full_name} added to ${clean.batch} batch!`, 'success')
      return { data: created }
    }
    const { data, error } = await supabase
      .from('members')
      .insert({ gym_id: gym.id, ...clean })
      .select()
      .single()
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`${clean.full_name} registered!`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { data }
  }, [demoMode, gym, loadAllData, showToast])

  const updateMember = useCallback(async (memberId, payload) => {
    const clean = {
      full_name: payload.full_name.trim(),
      phone: payload.phone.trim(),
      batch: payload.batch,
      plan_months: Number(payload.plan_months),
      fee_amount: Number(payload.fee_amount),
      fee_status: payload.fee_status,
      expiry_date: payload.expiry_date,
    }
    if (demoMode) {
      setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, ...clean } : m)))
      showToast(`${clean.full_name} updated.`, 'success')
      return { ok: true }
    }
    const { error } = await supabase
      .from('members')
      .update(clean)
      .eq('id', memberId)
      .eq('gym_id', gym.id)
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`${clean.full_name} updated.`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [demoMode, gym, loadAllData, showToast])

  const deleteMember = useCallback(async (member) => {
    if (demoMode) {
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
      setTodayAttendance((prev) => prev.filter((a) => a.member_id !== member.id))
      setPayments((prev) => prev.filter((p) => p.member_id !== member.id))
      showToast(`${member.full_name} removed.`, 'info')
      return { ok: true }
    }
    const { error } = await supabase
      .from('members')
      .delete()
      .eq('id', member.id)
      .eq('gym_id', gym.id)
    if (error) {
      showToast(
        error.code === '23503'
          ? 'Member has linked payment/attendance history and cannot be deleted directly.'
          : error.message,
        'error'
      )
      return { error: error.message }
    }
    showToast(`${member.full_name} removed.`, 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [demoMode, gym, loadAllData, showToast])

  const markPresent = useCallback(async (memberId, { silent = false } = {}) => {
    const today = getTodayISO()
    const already = todayAttendance.some((a) => a.member_id === memberId)
    if (already) {
      if (!silent) showToast('Already marked present today.', 'info')
      return { status: 'duplicate' }
    }
    if (demoMode) {
      setTodayAttendance((prev) => [
        { id: `att_${Date.now()}`, member_id: memberId, check_in_date: today, created_at: new Date().toISOString() },
        ...prev,
      ])
      if (!silent) showToast('Attendance marked!', 'success')
      return { status: 'checked_in' }
    }
    const { error } = await supabase
      .from('attendance')
      .insert({ gym_id: gym.id, member_id: memberId })
    if (error) {
      if (error.code === '23505') {
        if (!silent) showToast('Already marked present today.', 'info')
        return { status: 'duplicate' }
      }
      if (!silent) showToast(error.message, 'error')
      return { status: 'error', error: error.message }
    }
    await loadAllData(gym.id, { silent: true })
    if (!silent) showToast('Attendance synced to cloud!', 'success')
    return { status: 'checked_in' }
  }, [demoMode, gym, loadAllData, showToast, todayAttendance])

  const recordPayment = useCallback(async (member, customAmount, customMonths) => {
    const amount = Number(customAmount ?? member.fee_amount)
    const monthsAdded = Number(customMonths ?? member.plan_months ?? 1)
    if (demoMode) {
      const newExpiry = addMonthsISO(member.expiry_date, monthsAdded)
      const payment = {
        id: `pay_${Date.now().toString().slice(-6)}`,
        member_id: member.id,
        amount,
        months_added: monthsAdded,
        created_at: new Date().toISOString(),
      }
      const updatedMember = { ...member, fee_status: 'paid', expiry_date: newExpiry }
      setPayments((prev) => [payment, ...prev])
      setMembers((prev) => prev.map((m) => (m.id === member.id ? updatedMember : m)))
      showToast(`₹${amount} recorded! Extended to ${newExpiry}.`, 'success')
      return { payment, member: updatedMember, newExpiry }
    }
    const { data, error } = await supabase
      .from('payments')
      .insert({
        gym_id: gym.id,
        member_id: member.id,
        amount,
        months_added: monthsAdded,
      })
      .select()
      .single()
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    const snapshot = await loadAllData(gym.id, { silent: true })
    const refreshedMember = snapshot?.members?.find((m) => m.id === member.id) || {
      ...member,
      fee_status: 'paid',
      expiry_date: addMonthsISO(member.expiry_date, monthsAdded),
    }
    showToast(`₹${amount} payment recorded & validity extended!`, 'success')
    return {
      payment: data || {
        id: `pay_${Date.now().toString().slice(-6)}`,
        member_id: member.id,
        amount,
        months_added: monthsAdded,
        created_at: new Date().toISOString(),
      },
      member: refreshedMember,
      newExpiry: refreshedMember.expiry_date,
    }
  }, [demoMode, gym, loadAllData, showToast])

  const addExpense = useCallback(async ({ title, amount, expense_date }) => {
    const cleanAmount = Number(amount)
    const expDate = expense_date || getTodayISO()
    if (demoMode) {
      const item = { id: `e_${Date.now()}`, title: title.trim(), amount: cleanAmount, expense_date: expDate }
      setExpenses((prev) => [item, ...prev])
      showToast(`Expense "${item.title}" added.`, 'success')
      return { ok: true }
    }
    const payload = { gym_id: gym.id, title: title.trim(), amount: cleanAmount }
    if (expense_date) payload.expense_date = expense_date
    const { error } = await supabase.from('expenses').insert(payload)
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Expense "${title.trim()}" added.`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [demoMode, gym, loadAllData, showToast])

  const deleteExpense = useCallback(async (expense) => {
    if (demoMode) {
      setExpenses((prev) => prev.filter((e) => e.id !== expense.id))
      showToast(`Deleted "${expense.title}".`, 'info')
      return { ok: true }
    }
    const { error } = await supabase.from('expenses').delete().eq('id', expense.id).eq('gym_id', gym.id)
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Deleted "${expense.title}".`, 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [demoMode, gym, loadAllData, showToast])

  const addEnquiry = useCallback(async ({ full_name, phone, notes }) => {
    const clean = {
      full_name: full_name.trim(),
      phone: phone.trim(),
      notes: notes?.trim() || '',
    }
    if (demoMode) {
      const item = { id: `q_${Date.now()}`, ...clean, created_at: new Date().toISOString() }
      setEnquiries((prev) => [item, ...prev])
      showToast(`Lead "${clean.full_name}" saved!`, 'success')
      return { ok: true }
    }
    const { error } = await supabase.from('enquiries').insert({ gym_id: gym.id, ...clean })
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Lead "${clean.full_name}" saved!`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [demoMode, gym, loadAllData, showToast])

  const deleteEnquiry = useCallback(async (enquiryId, { silent = false } = {}) => {
    if (demoMode) {
      setEnquiries((prev) => prev.filter((q) => q.id !== enquiryId))
      if (!silent) showToast('Enquiry removed.', 'info')
      return { ok: true }
    }
    const { error } = await supabase.from('enquiries').delete().eq('id', enquiryId).eq('gym_id', gym.id)
    if (error) {
      if (!silent) showToast(error.message, 'error')
      return { error: error.message }
    }
    if (!silent) showToast('Enquiry removed.', 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [demoMode, gym, loadAllData, showToast])

  const recordReminderSent = useCallback((memberId) => {
    if (!gym?.id) return
    const updated = markReminderSent(gym.id, memberId)
    setRemindersSent(updated)
  }, [gym])

  const assignMemberPlan = useCallback((memberId, plan) => {
    if (!gym?.id) return
    const updated = saveMemberPlan(gym.id, memberId, plan)
    setMemberPlans(updated)
    showToast('Workout & Diet plan saved!', 'success')
  }, [gym, showToast])

  return {
    session,
    authReady,
    demoMode,
    gym,
    gymLoading,
    dataLoading,
    members,
    todayAttendance,
    payments,
    expenses,
    enquiries,
    remindersSent,
    memberPlans,
    gymExtras,
    startDemo,
    signOut,
    createGym,
    updateGymProfile,
    refreshData: () => gym?.id && !demoMode && loadAllData(gym.id),
    addMember,
    updateMember,
    deleteMember,
    markPresent,
    recordPayment,
    addExpense,
    deleteExpense,
    addEnquiry,
    deleteEnquiry,
    recordReminderSent,
    assignMemberPlan,
  }
}
