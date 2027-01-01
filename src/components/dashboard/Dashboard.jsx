import { useMemo, useState } from 'react'
import {
  Users,
  CheckCircle2,
  IndianRupee,
  Wallet,
  MessageCircle,
  QrCode,
  UserPlus,
  ReceiptText,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Sparkles,
} from 'lucide-react'
import {
  formatINR,
  formatDate,
  getMemberStatus,
  getPaymentDateValue,
  getReceiptNumber,
  monthKey,
  monthLabel,
} from '../../lib/formatters'
import { RevenueExpenseChart, BatchAttendanceChart } from './Charts'
import { StatusBadge, BatchBadge } from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

export default function Dashboard({
  gym,
  members,
  todayAttendance,
  payments,
  expenses,
  enquiries,
  remindersSent,
  onNavigate,
  onOpenAddMember,
  onCollectFee,
  onSendReminder,
  onOpenReceipt,
}) {
  const [todayRef] = useState(() => new Date())
  const presentIds = useMemo(() => new Set(todayAttendance.map((a) => a.member_id)), [todayAttendance])

  const totalIncome = useMemo(() => payments.reduce((sum, p) => sum + Number(p.amount || 0), 0), [payments])
  const totalExpense = useMemo(() => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0), [expenses])
  const netProfit = totalIncome - totalExpense
  const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0

  const dueMembers = useMemo(() => {
    return members
      .map((m) => ({ member: m, status: getMemberStatus(m) }))
      .filter(({ status }) => status.key !== 'active')
      .sort((a, b) => a.status.days - b.status.days)
  }, [members])

  const activeCount = useMemo(
    () => members.filter((m) => getMemberStatus(m).key !== 'expired').length,
    [members]
  )

  const attendancePct = members.length > 0 ? Math.round((presentIds.size / members.length) * 100) : 0

  // Monthly Revenue vs Expense series (aggregates actual records across last 6 active months)
  const monthlySeries = useMemo(() => {
    const map = new Map()
    for (let i = 4; i >= 0; i--) {
      const d = new Date(todayRef)
      d.setDate(1)
      d.setMonth(d.getMonth() - i)
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      map.set(k, { key: k, label: monthLabel(k), income: 0, expense: 0 })
    }

    payments.forEach((p) => {
      const k = monthKey(getPaymentDateValue(p))
      if (!k) return
      if (!map.has(k)) map.set(k, { key: k, label: monthLabel(k), income: 0, expense: 0 })
      map.get(k).income += Number(p.amount || 0)
    })

    expenses.forEach((e) => {
      const k = monthKey(e.expense_date || e.created_at)
      if (!k) return
      if (!map.has(k)) map.set(k, { key: k, label: monthLabel(k), income: 0, expense: 0 })
      map.get(k).expense += Number(e.amount || 0)
    })

    return Array.from(map.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6)
  }, [payments, expenses, todayRef])

  const batchSeries = useMemo(() => {
    const buckets = {
      morning: { name: 'Morning', total: 0, present: 0, color: '#22d3ee' },
      evening: { name: 'Evening', total: 0, present: 0, color: '#fb923c' },
      both: { name: 'Both', total: 0, present: 0, color: '#34d399' },
    }
    members.forEach((m) => {
      const key = buckets[m.batch] ? m.batch : 'both'
      buckets[key].total += 1
      if (presentIds.has(m.id)) buckets[key].present += 1
    })
    return Object.values(buckets)
  }, [members, presentIds])

  const memberById = useMemo(() => {
    const dict = {}
    members.forEach((m) => { dict[m.id] = m })
    return dict
  }, [members])

  const recentPayments = payments.slice(0, 5)
  const potentialRecovery = dueMembers.reduce((sum, item) => sum + Number(item.member.fee_amount || 0), 0)

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Greeting & Quick Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-zinc-400">
            Command Center • {todayRef.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white mt-0.5">
            {gym?.gym_name} Overview
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-bold transition whitespace-nowrap"
          >
            <QrCode size={15} /> Scan QR Gate
          </button>
          <button
            type="button"
            onClick={onOpenAddMember}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-[#090b10] text-xs font-bold transition shadow-lg shadow-orange-500/20 whitespace-nowrap"
          >
            <UserPlus size={15} /> Add Member
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Total Members</span>
            <Users size={16} className="text-cyan-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white">{members.length}</p>
          <p className="text-[11px] text-zinc-400">
            <span className="text-emerald-400 font-semibold">{activeCount} active</span> • {enquiries.length} leads
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-xs font-medium">Present Today</span>
            <CheckCircle2 size={16} />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white">{presentIds.size}</p>
          <div className="space-y-1">
            <div className="h-1.5 w-full bg-white/8 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, attendancePct)}%` }}
              />
            </div>
            <p className="text-[11px] text-zinc-400 tabular-nums">{attendancePct}% turnout rate</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-orange-400">
            <span className="text-xs font-medium">Due / Expiring</span>
            <AlertTriangle size={16} />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white">{dueMembers.length}</p>
          <p className="text-[11px] text-zinc-400 tabular-nums">
            <span className="text-orange-400 font-semibold">{formatINR(potentialRecovery, { compact: true })}</span> recoverable
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-cyan-400">
            <span className="text-xs font-medium">Net Profit</span>
            <Wallet size={16} />
          </div>
          <p className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${netProfit >= 0 ? 'text-white' : 'text-rose-400'}`}>
            {formatINR(netProfit, { compact: Math.abs(netProfit) >= 100000 })}
          </p>
          <p className="text-[11px] text-zinc-400 tabular-nums flex items-center gap-1">
            <TrendingUp size={12} className={netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'} />
            <span>{profitMargin}% margin</span>
          </p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid lg:grid-cols-12 gap-4">
        <section className="lg:col-span-8 glass-card rounded-2xl p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Revenue vs. Expenses</h3>
              <p className="text-[11px] text-zinc-400">
                Total Collected <span className="text-cyan-400 font-semibold tabular-nums">{formatINR(totalIncome)}</span> vs Spend{' '}
                <span className="text-orange-400 font-semibold tabular-nums">{formatINR(totalExpense)}</span>
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Revenue</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-400" /> Expenses</span>
            </div>
          </div>
          <RevenueExpenseChart data={monthlySeries} />
        </section>

        <section className="lg:col-span-4 glass-card rounded-2xl p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Batch Attendance</h3>
              <p className="text-[11px] text-zinc-400">Total members vs checked in today</p>
            </div>
            <Clock size={16} className="text-zinc-500" />
          </div>
          <BatchAttendanceChart data={batchSeries} />
          <div className="grid grid-cols-3 gap-2 pt-1">
            {batchSeries.map((b) => (
              <div key={b.name} className="bg-white/[0.03] border border-white/6 rounded-xl p-2 text-center">
                <p className="text-[10px] text-zinc-400">{b.name}</p>
                <p className="text-xs font-bold text-white tabular-nums mt-0.5">
                  {b.present}/{b.total}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Actionable Lists Row */}
      <div className="grid lg:grid-cols-12 gap-4">
        {/* Pending & Expiring Dues */}
        <section className="lg:col-span-7 glass-card rounded-2xl p-4 sm:p-5 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-orange-400 flex items-center gap-1.5">
                <IndianRupee size={14} /> Pending &amp; Expiring Fees
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                1-tap WhatsApp reminder with your UPI ID or collect payment to auto-extend.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('members')}
              className="text-[11px] font-semibold text-cyan-400 hover:underline flex items-center gap-0.5 shrink-0"
            >
              Members <ArrowUpRight size={13} />
            </button>
          </div>

          {dueMembers.length === 0 ? (
            <EmptyState
              icon={<Sparkles size={20} className="text-emerald-400" />}
              title="All fees are up to date!"
              description="Zero expired or overdue members right now. Keep crushing it."
            />
          ) : (
            <div className="space-y-2.5">
              {dueMembers.slice(0, 6).map(({ member, status }) => {
                const reminded = Boolean(remindersSent?.[member.id])
                return (
                  <div
                    key={member.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#151b2a]/85 border border-white/7 rounded-2xl p-3.5 hover:border-white/15 transition"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-sm text-white truncate">{member.full_name}</p>
                        <StatusBadge {...status} />
                        <BatchBadge batch={member.batch} />
                      </div>
                      <p className="text-xs text-zinc-400 tabular-nums">
                        <span className="text-zinc-200 font-semibold">{formatINR(member.fee_amount)}</span> • {member.plan_months}m • Exp: {formatDate(member.expiry_date)}
                        {reminded && <span className="text-emerald-400 ml-2">✓ Reminded today</span>}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSendReminder(member)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition"
                      >
                        <MessageCircle size={14} /> Remind
                      </button>
                      <button
                        type="button"
                        onClick={() => onCollectFee(member)}
                        className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-[#090b10] text-xs font-bold transition shadow-md shadow-orange-500/20"
                      >
                        Collect ₹
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Recent Payments */}
        <section className="lg:col-span-5 glass-card rounded-2xl p-4 sm:p-5 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-400 flex items-center gap-1.5">
                <ReceiptText size={14} /> Recent Payments
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">Tap any receipt to print or WhatsApp share.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('finance')}
              className="text-[11px] font-semibold text-cyan-400 hover:underline flex items-center gap-0.5 shrink-0"
            >
              Ledger <ArrowUpRight size={13} />
            </button>
          </div>

          {recentPayments.length === 0 ? (
            <EmptyState
              icon={<ReceiptText size={20} />}
              title="No payments recorded yet"
              description="Collect your first member fee to generate instant digital receipts."
            />
          ) : (
            <div className="space-y-2">
              {recentPayments.map((p, idx) => {
                const mem = memberById[p.member_id]
                const recNo = getReceiptNumber(p, idx)
                return (
                  <button
                    key={p.id || idx}
                    type="button"
                    onClick={() => onOpenReceipt({ payment: p, member: mem, receiptNo: recNo })}
                    className="w-full text-left flex items-center justify-between gap-3 bg-[#151b2a]/75 hover:bg-[#1a2236] border border-white/6 hover:border-white/15 rounded-xl p-3 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {mem?.full_name || 'Member Payment'}
                      </p>
                      <p className="text-[10px] font-mono text-zinc-400 truncate">
                        #{recNo} • {formatDate(getPaymentDateValue(p))} • {p.months_added || 1}m
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold text-emerald-400 tabular-nums">{formatINR(p.amount)}</p>
                      <p className="text-[10px] text-cyan-400 font-medium">Receipt →</p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
