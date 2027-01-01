import { getTodayISO } from './formatters'

function offsetDate(days) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function monthsAgoDate(months, day = 12) {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() - months)
  d.setDate(Math.min(day, 26))
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

export function createDemoSeed() {
  const today = getTodayISO()
  return {
    gym: {
      id: 'demo-royal-fitness',
      gym_name: 'Royal Fitness Pro',
      upi_id: 'royalfitness@okaxis',
    },
    members: [
      { id: 'm1', full_name: 'Rahul Deshmukh', phone: '9822011223', batch: 'morning', plan_months: 3, fee_amount: 2700, fee_status: 'paid', expiry_date: offsetDate(73), created_at: monthsAgoDate(3, 5) },
      { id: 'm2', full_name: 'Sanket Patil', phone: '9850044556', batch: 'evening', plan_months: 1, fee_amount: 1200, fee_status: 'pending', expiry_date: offsetDate(2), created_at: monthsAgoDate(2, 10) },
      { id: 'm3', full_name: 'Omkar Jadhav', phone: '9765099887', batch: 'morning', plan_months: 6, fee_amount: 5000, fee_status: 'paid', expiry_date: offsetDate(142), created_at: monthsAgoDate(4, 15) },
      { id: 'm4', full_name: 'Priya Kulkarni', phone: '9890123456', batch: 'morning', plan_months: 3, fee_amount: 2700, fee_status: 'paid', expiry_date: offsetDate(38), created_at: monthsAgoDate(2, 1) },
      { id: 'm5', full_name: 'Rohan Pawar', phone: '9422556677', batch: 'evening', plan_months: 1, fee_amount: 1200, fee_status: 'pending', expiry_date: offsetDate(-4), created_at: monthsAgoDate(5, 8) },
      { id: 'm6', full_name: 'Sneha Joshi', phone: '9158778899', batch: 'both', plan_months: 12, fee_amount: 9500, fee_status: 'paid', expiry_date: offsetDate(248), created_at: monthsAgoDate(3, 20) },
      { id: 'm7', full_name: 'Aditya Shinde', phone: '9923441122', batch: 'evening', plan_months: 3, fee_amount: 2700, fee_status: 'paid', expiry_date: offsetDate(4), created_at: monthsAgoDate(3, 2) },
      { id: 'm8', full_name: 'Tanvi More', phone: '9860334455', batch: 'morning', plan_months: 1, fee_amount: 1200, fee_status: 'paid', expiry_date: offsetDate(19), created_at: monthsAgoDate(1, 14) },
      { id: 'm9', full_name: 'Kunal Bhosale', phone: '9049887766', batch: 'both', plan_months: 3, fee_amount: 3000, fee_status: 'pending', expiry_date: offsetDate(-9), created_at: monthsAgoDate(4, 3) },
      { id: 'm10', full_name: 'Neha Deshpande', phone: '9764112299', batch: 'evening', plan_months: 6, fee_amount: 5200, fee_status: 'paid', expiry_date: offsetDate(112), created_at: monthsAgoDate(2, 18) },
    ],
    todayAttendance: [
      { id: 'a1', member_id: 'm1', check_in_date: today, created_at: `${today}T06:15:00` },
      { id: 'a2', member_id: 'm3', check_in_date: today, created_at: `${today}T06:42:00` },
      { id: 'a3', member_id: 'm4', check_in_date: today, created_at: `${today}T07:10:00` },
      { id: 'a4', member_id: 'm6', check_in_date: today, created_at: `${today}T07:28:00` },
      { id: 'a5', member_id: 'm8', check_in_date: today, created_at: `${today}T08:05:00` },
      { id: 'a6', member_id: 'm2', check_in_date: today, created_at: `${today}T17:12:00` },
    ],
    payments: [
      { id: 'pay_9012', member_id: 'm1', amount: 2700, months_added: 3, created_at: monthsAgoDate(0, 4) },
      { id: 'pay_9011', member_id: 'm4', amount: 2700, months_added: 3, created_at: monthsAgoDate(0, 8) },
      { id: 'pay_9010', member_id: 'm8', amount: 1200, months_added: 1, created_at: monthsAgoDate(0, 11) },
      { id: 'pay_9009', member_id: 'm10', amount: 5200, months_added: 6, created_at: monthsAgoDate(0, 15) },
      { id: 'pay_9008', member_id: 'm6', amount: 9500, months_added: 12, created_at: monthsAgoDate(1, 7) },
      { id: 'pay_9007', member_id: 'm3', amount: 5000, months_added: 6, created_at: monthsAgoDate(1, 14) },
      { id: 'pay_9006', member_id: 'm7', amount: 2700, months_added: 3, created_at: monthsAgoDate(2, 3) },
      { id: 'pay_9005', member_id: 'm9', amount: 3000, months_added: 3, created_at: monthsAgoDate(2, 16) },
      { id: 'pay_9004', member_id: 'm1', amount: 2700, months_added: 3, created_at: monthsAgoDate(2, 22) },
      { id: 'pay_9003', member_id: 'm2', amount: 1200, months_added: 1, created_at: monthsAgoDate(3, 9) },
      { id: 'pay_9002', member_id: 'm4', amount: 2700, months_added: 3, created_at: monthsAgoDate(3, 18) },
      { id: 'pay_9001', member_id: 'm5', amount: 1200, months_added: 1, created_at: monthsAgoDate(4, 12) },
      { id: 'pay_9000', member_id: 'm10', amount: 5200, months_added: 6, created_at: monthsAgoDate(4, 21) },
    ],
    expenses: [
      { id: 'e1', title: 'Electricity Bill (AC & Treadmills)', amount: 4200, expense_date: monthsAgoDate(0, 5) },
      { id: 'e2', title: 'Water Cans & Housekeeping', amount: 1400, expense_date: monthsAgoDate(0, 9) },
      { id: 'e3', title: 'Gym Floor Rent', amount: 6500, expense_date: monthsAgoDate(1, 2) },
      { id: 'e4', title: 'Cable Machine Servicing', amount: 1850, expense_date: monthsAgoDate(1, 18) },
      { id: 'e5', title: 'Gym Floor Rent', amount: 6500, expense_date: monthsAgoDate(2, 2) },
      { id: 'e6', title: 'Instagram Local Ads', amount: 1200, expense_date: monthsAgoDate(2, 15) },
      { id: 'e7', title: 'Gym Floor Rent', amount: 6500, expense_date: monthsAgoDate(3, 2) },
      { id: 'e8', title: 'Electricity Bill', amount: 3800, expense_date: monthsAgoDate(4, 5) },
    ],
    enquiries: [
      { id: 'q1', full_name: 'Vikas Shinde', phone: '9011223344', notes: 'Morning batch • Interested in 3 months plan', created_at: offsetDate(-1) },
      { id: 'q2', full_name: 'Aarti Naik', phone: '9823556611', notes: 'Fat loss + Personal Training enquiry', created_at: offsetDate(-2) },
      { id: 'q3', full_name: 'Pratik Gawde', phone: '9762004433', notes: 'Asked for couple discount offer', created_at: offsetDate(-5) },
    ],
  }
}
