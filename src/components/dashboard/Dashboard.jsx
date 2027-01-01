import { useMemo, useState } from 'react'
import {
  Dumbbell,
  Flame,
  HeartPulse,
  Trophy,
  Timer,
  QrCode,
  UserPlus,
  IndianRupee,
  AlertTriangle,
  MessageCircle,
  ReceiptText,
  ArrowUpRight,
  Zap,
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
  onOpenQuickCollect,
  onOpenPendingDues,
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

  // 100% real monthly series derived strictly from Supabase rows
  const monthlySeries = useMemo(() => {
    const map = new Map()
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
  }, [payments, expenses])

  const batchSeries = useMemo(() => {
    const buckets = {
      morning: { name: 'Morning', total: 0, present: 0, color: '#A3E635' },
      evening: { name: 'Evening', total: 0, present: 0, color: '#FF5500' },
      both: { name: 'All-Day', total: 0, present: 0, color: '#FACC15' },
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
    <div className="space-y-5 animate-tab-in">
      {/* Live Floor Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#A3E635] flex items-center gap-1.5">
            <HeartPulse size={13} /> LIVE FLOOR PULSE • {todayRef.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase()}
          </p>
          <h2 className="font-athletic text-3xl sm:text-4xl font-black text-white leading-none mt-1 tracking-[0.04em]">
            {gym?.gym_name} Command Deck
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400">
          <Timer size={14} className="text-[#FF5500]" />
          <span>{enquiries.length} Open Walk-in Lead{enquiries.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      {/* GYM FRONT-DESK ACTION BAR */}
      <section aria-label="Front-desk quick actions" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="group bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] rounded-2xl p-3.5 sm:p-4 text-left flex items-center gap-3 shadow-xl shadow-[#FF5500]/20 transition active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#0A0A0C]/15 flex items-center justify-center shrink-0">
            <QrCode size={22} strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <p className="font-athletic text-base sm:text-lg font-black leading-none truncate">Scan QR Check-In</p>
            <p className="text-[10px] font-bold opacity-80 mt-1 truncate">Launch gate camera</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenAddMember}
          className="gym-card gym-card-interactive rounded-2xl p-3.5 sm:p-4 text-left flex items-center gap-3 border-[#A3E635]/25 hover:border-[#A3E635]/60 active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#A3E635]/15 border border-[#A3E635]/35 text-[#A3E635] flex items-center justify-center shrink-0">
            <UserPlus size={20} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p className="font-athletic text-base sm:text-lg font-black text-white leading-none truncate">+ New Admission</p>
            <p className="text-[10px] text-zinc-400 mt-1 truncate">Create Gym ID pass</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenQuickCollect}
          className="gym-card gym-card-interactive rounded-2xl p-3.5 sm:p-4 text-left flex items-center gap-3 active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FF5500]/15 border border-[#FF5500]/35 text-[#FF7A33] flex items-center justify-center shrink-0">
            <IndianRupee size={20} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p className="font-athletic text-base sm:text-lg font-black text-white leading-none truncate">Collect Fee</p>
            <p className="text-[10px] text-zinc-400 mt-1 truncate">Auto-extend + receipt</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenPendingDues}
          className="gym-card gym-card-interactive rounded-2xl p-3.5 sm:p-4 text-left flex items-center gap-3 active:scale-[0.98]"
        >
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
            dueMembers.length > 0
              ? 'bg-red-500/15 border-red-500/40 text-red-400'
              : 'bg-white/6 border-white/12 text-zinc-400'
          }`}>
            <AlertTriangle size={20} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p className="font-athletic text-base sm:text-lg font-black text-white leading-none truncate">
              Pending Dues ({dueMembers.length})
            </p>
            <p className="text-[10px] text-zinc-400 mt-1 truncate tabular-nums">
              {dueMembers.length > 0 ? `${formatINR(potentialRecovery, { compact: true })} due` : 'All cleared'}
            </p>
          </div>
        </button>
      </section>

      {/* ATHLETIC KPI STRIP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="gym-card rounded-2xl p-4 space-y-1.5 border-t-2 border-t-[#A3E635]">
          <div className="flex items-center justify-between">
            <span className="font-athletic text-xs font-bold tracking-[0.12em] text-zinc-400">Active Roster</span>
            <Dumbbell size={16} className="text-[#A3E635]" />
          </div>
          <p className="font-athletic text-4xl font-black tabular-nums text-white leading-none">{members.length}</p>
          <p className="text-[11px] font-mono text-zinc-400">
            <span className="text-[#A3E635] font-bold">{activeCount}</span> valid passes
          </p>
        </div>

        <div className="gym-card rounded-2xl p-4 space-y-1.5 border-t-2 border-t-[#FF5500]">
          <div className="flex items-center justify-between">
            <span className="font-athletic text-xs font-bold tracking-[0.12em] text-zinc-400">Checked In Today</span>
            <Flame size={16} className="text-[#FF5500]" />
          </div>
          <p className="font-athletic text-4xl font-black tabular-nums text-white leading-none">{presentIds.size}</p>
          <div className="space-y-1 pt-0.5">
            <div className="h-1.5 w-full bg-[#1F1F26] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF5500] to-[#A3E635] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, attendancePct)}%` }}
              />
            </div>
            <p className="text-[11px] font-mono text-zinc-400 tabular-nums">{attendancePct}% turnout</p>
          </div>
        </div>

        <div className="gym-card rounded-2xl p-4 space-y-1.5 border-t-2 border-t-red-500">
          <div className="flex items-center justify-between">
            <span className="font-athletic text-xs font-bold tracking-[0.12em] text-zinc-400">Dues / Expired</span>
            <Zap size={16} className="text-red-400" />
          </div>
          <p className="font-athletic text-4xl font-black tabular-nums text-white leading-none">{dueMembers.length}</p>
          <p className="text-[11px] font-mono text-zinc-400 tabular-nums">
            <span className={dueMembers.length > 0 ? 'text-red-400 font-bold' : 'text-[#A3E635] font-bold'}>
              {formatINR(potentialRecovery, { compact: true })}
            </span> pending
          </p>
        </div>

        <div className="gym-card rounded-2xl p-4 space-y-1.5 border-t-2 border-t-white/40">
          <div className="flex items-center justify-between">
            <span className="font-athletic text-xs font-bold tracking-[0.12em] text-zinc-400">Net Profit</span>
            <Trophy size={16} className="text-[#A3E635]" />
          </div>
          <p className={`font-athletic text-4xl font-black tabular-nums leading-none ${netProfit >= 0 ? 'text-white' : 'text-red-400'}`}>
            {formatINR(netProfit, { compact: Math.abs(netProfit) >= 100000 })}
          </p>
          <p className="text-[11px] font-mono text-zinc-400 tabular-nums">
            {totalIncome > 0 ? `${profitMargin}% margin` : 'No collections yet'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-12 gap-4">
        <section className="lg:col-span-8 gym-card rounded-2xl p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-athletic text-lg font-black text-white tracking-wide">Revenue vs. Expenses</h3>
              <p className="text-[11px] font-mono text-zinc-400">
                IN <span className="text-[#A3E635] font-bold tabular-nums">{formatINR(totalIncome)}</span> • OUT{' '}
                <span className="text-[#FF5500] font-bold tabular-nums">{formatINR(totalExpense)}</span>
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#A3E635]" /> IN</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#FF5500]" /> OUT</span>
            </div>
          </div>
          <RevenueExpenseChart data={monthlySeries} />
        </section>

        <section className="lg:col-span-4 gym-card rounded-2xl p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-athletic text-lg font-black text-white tracking-wide">Batch Heat</h3>
              <p className="text-[11px] font-mono text-zinc-400">Registered vs checked in today</p>
            </div>
            <Flame size={16} className="text-[#FF5500]" />
          </div>
          <BatchAttendanceChart data={batchSeries} />
          {members.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {batchSeries.map((b) => (
                <div key={b.name} className="bg-[#0B0B0F] border border-white/8 rounded-xl p-2 text-center">
                  <p className="text-[10px] font-mono uppercase text-zinc-400">{b.name}</p>
                  <p className="font-athletic text-lg font-black text-white tabular-nums leading-tight mt-0.5">
                    {b.present}/{b.total}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Actionable Lists */}
      <div className="grid lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 gym-card rounded-2xl p-4 sm:p-5 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-athletic text-lg font-black text-[#FF5500] tracking-wide flex items-center gap-1.5">
                <AlertTriangle size={16} /> Due &amp; Expiring Passes
              </h3>
              <p className="text-[11px] text-zinc-400">Send 1-tap WhatsApp reminder or collect fee to auto-extend.</p>
            </div>
            <button
              type="button"
              onClick={onOpenPendingDues}
              className="text-[11px] font-mono font-bold text-[#A3E635] hover:underline flex items-center gap-0.5 shrink-0"
            >
              VIEW ALL <ArrowUpRight size={13} />
            </button>
          </div>

          {members.length === 0 ? (
            <EmptyState
              icon={<Dumbbell size={21} />}
              title="No Members On The Floor Yet"
              description="Register your first athlete admission to issue Digital Gym ID passes and track fees."
              action={
                <button
                  type="button"
                  onClick={onOpenAddMember}
                  className="px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-sm font-black tracking-wider"
                >
                  + NEW ADMISSION
                </button>
              }
            />
          ) : dueMembers.length === 0 ? (
            <EmptyState
              icon={<Trophy size={21} className="text-[#A3E635]" />}
              title="Zero Pending Dues"
              description="Every single member pass is active and paid up. Strong work!"
            />
          ) : (
            <div className="space-y-2.5">
              {dueMembers.slice(0, 6).map(({ member, status }) => {
                const reminded = Boolean(remindersSent?.[member.id])
                return (
                  <div
                    key={member.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0C0C10] border border-white/8 rounded-2xl p-3.5"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-athletic text-lg font-extrabold text-white truncate leading-none">
                          {member.full_name}
                        </p>
                        <StatusBadge {...status} />
                        <BatchBadge batch={member.batch} />
                      </div>
                      <p className="text-xs font-mono text-zinc-400 tabular-nums">
                        <span className="text-white font-bold">{formatINR(member.fee_amount)}</span> • EXP {formatDate(member.expiry_date)}
                        {reminded && <span className="text-[#A3E635] ml-2">✓ SENT TODAY</span>}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSendReminder(member)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#A3E635]/14 hover:bg-[#A3E635]/24 border border-[#A3E635]/35 text-[#A3E635] text-xs font-bold transition"
                      >
                        <MessageCircle size={14} /> Remind
                      </button>
                      <button
                        type="button"
                        onClick={() => onCollectFee(member)}
                        className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-sm font-black tracking-wide transition"
                      >
                        COLLECT ₹
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 gym-card rounded-2xl p-4 sm:p-5 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-athletic text-lg font-black text-[#A3E635] tracking-wide flex items-center gap-1.5">
                <ReceiptText size={16} /> Live Collections
              </h3>
              <p className="text-[11px] text-zinc-400">Tap any entry for printable receipt.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('finance')}
              className="text-[11px] font-mono font-bold text-[#FF7A33] hover:underline flex items-center gap-0.5 shrink-0"
            >
              LEDGER <ArrowUpRight size={13} />
            </button>
          </div>

          {recentPayments.length === 0 ? (
            <EmptyState
              icon={<ReceiptText size={20} />}
              title="No Collections Logged Yet"
              description="Tap Collect Fee to log your first payment and auto-generate a digital receipt."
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
                    className="w-full text-left flex items-center justify-between gap-3 bg-[#0C0C10] hover:bg-[#16161D] border border-white/8 hover:border-[#A3E635]/40 rounded-xl p-3 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{mem?.full_name || 'Member Payment'}</p>
                      <p className="text-[10px] font-mono text-zinc-400 truncate">
                        #{recNo} • {formatDate(getPaymentDateValue(p))} • {p.months_added || 1}m
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-athletic text-xl font-black text-[#A3E635] tabular-nums leading-none">
                        {formatINR(p.amount)}
                      </p>
                      <p className="text-[10px] font-mono text-zinc-400 mt-0.5">RECEIPT →</p>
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
