import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import { addMonthsISO, getPaymentDateValue, getTodayISO } from '../lib/formatters'
import {
  getGymExtras,
  getMemberPlans,
  getRemindersSentToday,
  markReminderSent,
  saveGymExtras,
  saveMemberPlan,
} from '../lib/storage'

export function useGymData({ showToast }) {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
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
        fetchGym(s.user.id)
      } else {
        setGym(null)
        setMembers([])
        setTodayAttendance([])
        setPayments([])
        setExpenses([])
        setEnquiries([])
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [fetchGym])

  const signOut = useCallback(async () => {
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
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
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
  }, [gym, showToast])

  const addMember = useCallback(async (payload) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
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
  }, [gym, loadAllData, showToast])

  const updateMember = useCallback(async (memberId, payload) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const clean = {
      full_name: payload.full_name.trim(),
      phone: payload.phone.trim(),
      batch: payload.batch,
      plan_months: Number(payload.plan_months),
      fee_amount: Number(payload.fee_amount),
      fee_status: payload.fee_status,
      expiry_date: payload.expiry_date,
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
  }, [gym, loadAllData, showToast])

  const deleteMember = useCallback(async (member) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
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
  }, [gym, loadAllData, showToast])

  const markPresent = useCallback(async (memberId, { silent = false } = {}) => {
    if (!supabase || !gym?.id) return { status: 'error', error: 'Not connected to Supabase' }
    const already = todayAttendance.some((a) => a.member_id === memberId)
    if (already) {
      if (!silent) showToast('Already checked in today.', 'info')
      return { status: 'duplicate' }
    }
    const { error } = await supabase
      .from('attendance')
      .insert({ gym_id: gym.id, member_id: memberId })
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

  const recordPayment = useCallback(async (member, customAmount, customMonths) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const amount = Number(customAmount ?? member.fee_amount)
    const monthsAdded = Number(customMonths ?? member.plan_months ?? 1)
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
    showToast(`₹${amount} collected & pass extended!`, 'success')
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
  }, [gym, loadAllData, showToast])

  const addExpense = useCallback(async ({ title, amount, expense_date }) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const payload = { gym_id: gym.id, title: title.trim(), amount: Number(amount) }
    if (expense_date) payload.expense_date = expense_date
    const { error } = await supabase.from('expenses').insert(payload)
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Expense "${title.trim()}" logged.`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const deleteExpense = useCallback(async (expense) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const { error } = await supabase.from('expenses').delete().eq('id', expense.id).eq('gym_id', gym.id)
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Deleted "${expense.title}".`, 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const addEnquiry = useCallback(async ({ full_name, phone, notes }) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const clean = {
      full_name: full_name.trim(),
      phone: phone.trim(),
      notes: notes?.trim() || '',
    }
    const { error } = await supabase.from('enquiries').insert({ gym_id: gym.id, ...clean })
    if (error) {
      showToast(error.message, 'error')
      return { error: error.message }
    }
    showToast(`Lead "${clean.full_name}" saved!`, 'success')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

  const deleteEnquiry = useCallback(async (enquiryId, { silent = false } = {}) => {
    if (!supabase || !gym?.id) return { error: 'Not connected to Supabase' }
    const { error } = await supabase.from('enquiries').delete().eq('id', enquiryId).eq('gym_id', gym.id)
    if (error) {
      if (!silent) showToast(error.message, 'error')
      return { error: error.message }
    }
    if (!silent) showToast('Enquiry removed.', 'info')
    await loadAllData(gym.id, { silent: true })
    return { ok: true }
  }, [gym, loadAllData, showToast])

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
    signOut,
    createGym,
    updateGymProfile,
    refreshData: () => gym?.id && loadAllData(gym.id),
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
