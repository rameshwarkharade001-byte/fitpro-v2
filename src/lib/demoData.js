import { addDaysISO, addMonthsISO, getTodayISO } from './formatters'

export function createDemoSeed() {
  const today = getTodayISO()
  const nowIso = new Date().toISOString()

  const gym = {
    id: 'demo-workspace',
    owner_id: 'demo-owner',
    gym_name: 'IronHouse (Demo)',
    upi_id: 'demo.ironhouse@okaxis',
    approval_status: 'approved',
    plan_tier: 'free',
    member_limit: 5,
    approved_at: addDaysISO(today, -30),
    subscription_ends_at: null,
  }

  // 4 realistic members so reviewers can test adding a 5th member and hitting the 5/5 Free Tier cap
  const members = [
    {
      id: 'demo-m-101',
      gym_id: gym.id,
      full_name: 'Aarav Deshmukh',
      phone: '9820111101',
      batch: 'morning',
      plan_months: 3,
      fee_amount: 2700,
      fee_status: 'paid',
      expiry_date: addDaysISO(today, 42),
      created_at: addDaysISO(today, -48),
      paused_at: null,
      paused_days_left: null,
    },
    {
      id: 'demo-m-102',
      gym_id: gym.id,
      full_name: 'Priya Kulkarni',
      phone: '9820222102',
      batch: 'evening',
      plan_months: 1,
      fee_amount: 1200,
      fee_status: 'paid',
      expiry_date: addDaysISO(today, 3),
      created_at: addDaysISO(today, -27),
      paused_at: null,
      paused_days_left: null,
    },
    {
      id: 'demo-m-103',
      gym_id: gym.id,
      full_name: 'Rohan Patil',
      phone: '9820333103',
      batch: 'both',
      plan_months: 6,
      fee_amount: 5000,
      fee_status: 'pending',
      expiry_date: addDaysISO(today, 18),
      created_at: addDaysISO(today, -15),
      paused_at: null,
      paused_days_left: null,
    },
    {
      id: 'demo-m-104',
      gym_id: gym.id,
      full_name: 'Sneha Joshi',
      phone: '9820444104',
      batch: 'morning',
      plan_months: 1,
      fee_amount: 1000,
      fee_status: 'pending',
      expiry_date: addDaysISO(today, -4),
      created_at: addDaysISO(today, -34),
      paused_at: null,
      paused_days_left: null,
    },
  ]

  const todayAttendance = [
    {
      id: 'demo-a-1',
      gym_id: gym.id,
      member_id: 'demo-m-101',
      check_in_date: today,
      check_in_time: nowIso,
      check_out_time: null,
    },
    {
      id: 'demo-a-2',
      gym_id: gym.id,
      member_id: 'demo-m-103',
      check_in_date: today,
      check_in_time: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
      check_out_time: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    },
  ]

  const recentAttendance = [
    { member_id: 'demo-m-101', check_in_date: today },
    { member_id: 'demo-m-101', check_in_date: addDaysISO(today, -2) },
    { member_id: 'demo-m-102', check_in_date: addDaysISO(today, -1) },
    { member_id: 'demo-m-103', check_in_date: today },
    { member_id: 'demo-m-104', check_in_date: addDaysISO(today, -12) },
  ]

  const payments = [
    {
      id: 'demo-p-301',
      gym_id: gym.id,
      member_id: 'demo-m-101',
      amount: 2700,
      months_added: 3,
      payment_mode: 'upi',
      balance_due: 0,
      payment_date: addDaysISO(today, -3),
    },
    {
      id: 'demo-p-302',
      gym_id: gym.id,
      member_id: 'demo-m-102',
      amount: 1200,
      months_added: 1,
      payment_mode: 'cash',
      balance_due: 0,
      payment_date: addDaysISO(today, -27),
    },
    {
      id: 'demo-p-303',
      gym_id: gym.id,
      member_id: 'demo-m-103',
      amount: 3000,
      months_added: 6,
      payment_mode: 'upi',
      balance_due: 2000,
      payment_date: addDaysISO(today, -45),
    },
    {
      id: 'demo-p-304',
      gym_id: gym.id,
      member_id: 'demo-m-104',
      amount: 1000,
      months_added: 1,
      payment_mode: 'card',
      balance_due: 0,
      payment_date: addMonthsISO(today, -2),
    },
  ]

  const expenses = [
    {
      id: 'demo-e-401',
      gym_id: gym.id,
      title: 'Electricity Bill',
      amount: 1800,
      expense_date: addDaysISO(today, -5),
    },
    {
      id: 'demo-e-402',
      gym_id: gym.id,
      title: 'Drinking Water',
      amount: 450,
      expense_date: addDaysISO(today, -20),
    },
    {
      id: 'demo-e-403',
      gym_id: gym.id,
      title: 'Equipment Service',
      amount: 1100,
      expense_date: addDaysISO(today, -52),
    },
  ]

  const enquiries = [
    {
      id: 'demo-q-501',
      gym_id: gym.id,
      full_name: 'Karan Verma',
      phone: '9820555201',
      notes: 'Interested in Morning Strength batch (trial requested).',
      created_at: addDaysISO(today, -1),
    },
    {
      id: 'demo-q-502',
      gym_id: gym.id,
      full_name: 'Meera Nair',
      phone: '9820666202',
      notes: 'Asked about 3-month fat-loss coaching plan.',
      created_at: addDaysISO(today, -3),
    },
  ]

  return {
    gym,
    members,
    todayAttendance,
    recentAttendance,
    payments,
    expenses,
    enquiries,
    gymExtras: {
      phone: '+91 98200 00000',
      address: 'FC Road, Pune, Maharashtra (Sample Address)',
      gstin: '',
      receiptNote: 'DEMO PREVIEW RECEIPT — Not a valid tax invoice.',
    },
  }
}
