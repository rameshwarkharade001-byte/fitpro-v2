import { useState, useMemo } from 'react'
import {
  Search,
  UserPlus,
  QrCode,
  CheckCircle2,
  MessageCircle,
  Pencil,
  Trash2,
  Download,
  Scale,
  HeartPulse,
  IndianRupee,
  X,
  Dumbbell,
  Timer,
  LogOut,
} from 'lucide-react'
import {
  daysUntil,
  exportToCSV,
  formatDate,
  formatINR,
  formatPassCode,
  getBatchLabel,
  getMemberStatus,
} from '../../lib/formatters'
import { getMemberProgress } from '../../lib/storage'
import { StatusBadge, BatchBadge } from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

const STATUS_TABS = [
  { id: 'all', label: 'All Passes' },
  { id: 'active', label: 'Active' },
  { id: 'expiring', label: 'Expiring / Due' },
  { id: 'expired', label: 'Expired' },
  { id: 'at_risk', label: 'At-Risk 7d+' },
]

const BATCH_FILTERS = [
  { id: 'all', label: 'All Batches' },
  { id: 'morning', label: 'Morning' },
  { id: 'evening', label: 'Evening' },
  { id: 'both', label: 'All-Day' },
]

export default function Members({
  gym,
  members,
  todayAttendance,
  recentAttendance = [],
  memberPlans,
  memberPauses = {},
  initialStatusFilter = 'all',
  onAddMember,
  onEditMember,
  onDeleteMember,
  onMarkPresent,
  onCheckOut,
  onCollectFee,
  onShowPass,
  onSendReminder,
  onOpenProfile,
  onOpenWorkoutBuilder,
  memberLimitInfo = null,
  showToast,
}) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter)
  const [batchFilter, setBatchFilter] = useState('all')

  const attendanceByMember = useMemo(() => {
    const map = {}
    todayAttendance.forEach((a) => { map[a.member_id] = a })
    return map
  }, [todayAttendance])

  const lastVisitByMember = useMemo(() => {
    const map = {}
    recentAttendance.forEach((a) => {
      if (!a?.member_id || !a?.check_in_date) return
      if (!map[a.member_id] || a.check_in_date > map[a.member_id]) {
        map[a.member_id] = a.check_in_date
      }
    })
    return map
  }, [recentAttendance])

  const enriched = useMemo(
    () =>
      members.map((m) => {
        const pauseInfo = memberPauses[m.id] || null
        const status = getMemberStatus(m, pauseInfo)
        const lastVisit = lastVisitByMember[m.id] || null
        const daysSinceVisit = lastVisit ? Math.abs(daysUntil(lastVisit)) : null
        const isAtRisk = status.key === 'active' && (daysSinceVisit === null || daysSinceVisit >= 7)
        return { member: m, status, pauseInfo, lastVisit, daysSinceVisit, isAtRisk }
      }),
    [members, memberPauses, lastVisitByMember]
  )

  const counts = useMemo(() => {
    const c = { all: enriched.length, active: 0, expiring: 0, expired: 0, at_risk: 0 }
    enriched.forEach(({ status, isAtRisk }) => {
      if (status.key === 'expired') c.expired += 1
      else if (status.key === 'expiring' || status.key === 'pending') c.expiring += 1
      else if (status.key === 'active') c.active += 1
      if (isAtRisk) c.at_risk += 1
    })
    return c
  }, [enriched])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return enriched.filter(({ member, status, isAtRisk }) => {
      if (q) {
        const hitName = (member.full_name || '').toLowerCase().includes(q)
        const hitPhone = (member.phone || '').toLowerCase().includes(q)
        if (!hitName && !hitPhone) return false
      }
      if (statusFilter === 'active' && status.key !== 'active') return false
      if (statusFilter === 'expiring' && status.key !== 'expiring' && status.key !== 'pending') return false
      if (statusFilter === 'expired' && status.key !== 'expired') return false
      if (statusFilter === 'at_risk' && !isAtRisk) return false
      if (batchFilter !== 'all' && member.batch !== batchFilter) return false
      return true
    })
  }, [enriched, search, statusFilter, batchFilter])

  function handleExportCSV() {
    if (!filtered.length) {
      showToast?.('No members to export.', 'info')
      return
    }
    exportToCSV(
      `${(gym?.gym_name || 'FitPro').replace(/\s+/g, '-')}-Members.csv`,
      [
        { key: 'full_name', label: 'Full Name' },
        { key: 'phone', label: 'Phone' },
        { key: 'batch', label: 'Batch' },
        { key: 'plan_months', label: 'Plan (Months)' },
        { key: 'fee_amount', label: 'Fee (INR)' },
        { key: 'status', label: 'Status' },
        { key: 'expiry_date', label: 'Expiry Date' },
        { key: 'present_today', label: 'Checked In Today' },
      ],
      filtered.map(({ member, status }) => ({
        full_name: member.full_name,
        phone: member.phone,
        batch: getBatchLabel(member.batch),
        plan_months: member.plan_months,
        fee_amount: member.fee_amount,
        status: status.label,
        expiry_date: member.expiry_date,
        present_today: attendanceByMember[member.id] ? 'Yes' : 'No',
      }))
    )
    showToast?.(`Exported ${filtered.length} passes to CSV!`, 'success')
  }

  return (
    <div className="space-y-4 animate-tab-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-athletic text-3xl sm:text-4xl font-black text-white leading-none tracking-[0.04em]">
            Member ID Passes
          </h2>
          <p className="text-xs font-mono text-zinc-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{members.length} REGISTERED</span>
            <span>•</span>
            <span className="text-[#A3E635]">{Object.keys(attendanceByMember).length} ON FLOOR TODAY</span>
            {memberLimitInfo && (
              <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                memberLimitInfo.atLimit
                  ? 'bg-red-500/15 border-red-500/40 text-red-300'
                  : 'bg-[#FF5500]/12 border-[#FF5500]/30 text-[#FF7A33]'
              }`}>
                {memberLimitInfo.count}/{memberLimitInfo.limit} {memberLimitInfo.tier} slots
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#141419] hover:bg-[#1E1E26] border border-white/10 text-zinc-200 text-xs font-bold transition"
          >
            <Download size={14} /> CSV
          </button>
          <button
            type="button"
            onClick={onAddMember}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-base font-black tracking-wider transition shadow-lg shadow-[#FF5500]/20"
          >
            <UserPlus size={16} strokeWidth={2.6} /> New Admission
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="gym-card rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search athlete by name or phone..."
            className="w-full input-dark rounded-xl pl-10 pr-9 py-2.5 text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {STATUS_TABS.map((t) => {
            const active = statusFilter === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-athletic text-sm font-bold tracking-wider border transition ${
                  active
                    ? 'bg-[#FF5500] border-[#FF5500] text-[#0A0A0C]'
                    : 'bg-[#0B0B0F] border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono tabular-nums ${active ? 'bg-black/25 text-[#0A0A0C]' : 'bg-white/8 text-zinc-400'}`}>
                  {counts[t.id]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {BATCH_FILTERS.map((b) => {
            const active = batchFilter === b.id
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBatchFilter(b.id)}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono uppercase font-bold border transition ${
                  active
                    ? 'bg-[#A3E635]/15 border-[#A3E635]/50 text-[#A3E635]'
                    : 'bg-transparent border-white/8 text-zinc-500 hover:text-white'
                }`}
              >
                {b.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* DIGITAL GYM ID PASS CARDS */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Dumbbell size={22} />}
          title={members.length === 0 ? 'No Members Added Yet' : 'No Matching Passes'}
          description={
            members.length === 0
              ? 'Admit your first gym member to generate a Digital Gym ID Pass with live validity tracking.'
              : 'Try clearing your search or switching status/batch filters.'
          }
          action={
            members.length === 0 ? (
              <button
                type="button"
                onClick={onAddMember}
                className="px-5 py-2.5 rounded-xl bg-[#FF5500] text-[#0A0A0C] font-athletic text-base font-black tracking-wider"
              >
                + REGISTER FIRST MEMBER
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('all')
                  setBatchFilter('all')
                }}
                className="px-4 py-2 rounded-xl bg-white/8 text-white text-xs font-bold"
              >
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filtered.map(({ member, status, isAtRisk, daysSinceVisit }) => {
            const attRecord = attendanceByMember[member.id]
            const isPresent = Boolean(attRecord)
            const isCheckedOut = Boolean(attRecord?.check_out_time)
            const hasPlan = Boolean(memberPlans?.[member.id])
            const latestLog = gym?.id ? getMemberProgress(gym.id, member.id)[0] : null
            const serial = formatPassCode(member.id)

            return (
              <article
                key={member.id}
                className="gym-pass-card rounded-2xl overflow-hidden flex flex-col justify-between transition hover:border-white/20 min-w-0"
              >
                {/* Top pass accent bar */}
                <div className={`h-1.5 w-full ${status.key === 'expired' ? 'stripe-expired bg-red-500/40' : status.cardAccent}`} />

                <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
                  {/* Card Top Identity Row */}
                  <div className="flex items-start justify-between gap-2.5 min-w-0">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono text-zinc-500">
                        <span className="text-zinc-400 font-semibold">{serial}</span>
                        <span>•</span>
                        <span>{member.plan_months || 1}M PLAN</span>
                        {isPresent && (
                          <span className="text-[#A3E635] font-bold">
                            • {isCheckedOut ? 'CHECKED OUT' : 'ON FLOOR'}
                          </span>
                        )}
                        {isAtRisk && (
                          <span className="text-[#FF7A33] font-bold">
                            • {daysSinceVisit === null ? 'NO RECENT VISIT' : `${daysSinceVisit}D ABSENT`}
                          </span>
                        )}
                      </div>
                      <h3 className="font-athletic text-2xl font-black text-white leading-none truncate tracking-wide">
                        {member.full_name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <StatusBadge {...status} />
                        <BatchBadge batch={member.batch} />
                        {latestLog?.bmi && (
                          <span className="px-1.5 py-0.5 rounded bg-white/6 border border-white/10 text-zinc-200 text-[10px] font-mono font-semibold tabular-nums">
                            BMI {latestLog.bmi}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <p className="font-athletic text-xl font-black text-white tabular-nums leading-none">
                        {formatINR(member.fee_amount)}
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditMember(member)}
                          title="Edit or Freeze member"
                          aria-label={`Edit ${member.full_name}`}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/14 text-zinc-400 hover:text-white transition"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMember(member)}
                          title="Delete member"
                          aria-label={`Delete ${member.full_name}`}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Pass Validity Progress Bar */}
                  <div className="space-y-1.5 bg-[#09090B] border border-white/6 rounded-xl p-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className={`font-bold flex items-center gap-1 ${status.daysTextClass}`}>
                        <Timer size={12} /> {status.detail.toUpperCase()}
                      </span>
                      <span className="text-zinc-400">
                        {member.phone} • EXP {formatDate(member.expiry_date)}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#1C1C22] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${status.barClass}`}
                        style={{ width: `${status.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* 1-Tap Pass Actions */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isPresent ? (
                      <button
                        type="button"
                        onClick={() => onMarkPresent(member.id)}
                        className="flex-1 min-w-[90px] inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-athletic text-sm font-black tracking-wider border bg-[#A3E635] hover:bg-[#b8f04f] border-[#A3E635] text-[#0A0A0C] transition"
                      >
                        <CheckCircle2 size={14} strokeWidth={2.5} /> CHECK-IN
                      </button>
                    ) : !isCheckedOut && onCheckOut ? (
                      <button
                        type="button"
                        onClick={() => onCheckOut(member.id)}
                        className="flex-1 min-w-[90px] inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-athletic text-sm font-black tracking-wider border bg-[#A3E635]/15 hover:bg-[#FF5500]/20 border-[#A3E635]/40 hover:border-[#FF5500]/50 text-[#A3E635] hover:text-[#FF7A33] transition"
                      >
                        <LogOut size={13} strokeWidth={2.5} /> CHECK-OUT
                      </button>
                    ) : (
                      <span className="flex-1 min-w-[90px] inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-athletic text-sm font-black tracking-wider border bg-white/5 border-white/10 text-zinc-400">
                        <CheckCircle2 size={14} /> DONE TODAY
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onCollectFee(member)}
                      className="flex-1 min-w-[82px] inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-sm font-black tracking-wider transition"
                    >
                      <IndianRupee size={13} strokeWidth={2.8} /> PAY
                    </button>

                    <button
                      type="button"
                      onClick={() => onSendReminder(member)}
                      title="Send WhatsApp fee reminder"
                      aria-label="WhatsApp"
                      className="p-2 rounded-xl bg-[#A3E635]/12 hover:bg-[#A3E635]/24 border border-[#A3E635]/30 text-[#A3E635] transition"
                    >
                      <MessageCircle size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onShowPass(member)}
                      title="View & Download Digital QR ID"
                      aria-label="QR Pass"
                      className="p-2 rounded-xl bg-white/8 hover:bg-white/16 border border-white/12 text-white transition"
                    >
                      <QrCode size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenProfile(member)}
                      title="BMI & Body Progress"
                      aria-label="BMI tracker"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 text-zinc-300 transition"
                    >
                      <Scale size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenWorkoutBuilder(member)}
                      title={hasPlan ? 'Edit assigned plan' : 'Assign workout & diet'}
                      aria-label="Workout plan"
                      className={`p-2 rounded-xl border transition ${
                        hasPlan
                          ? 'bg-[#FF5500]/18 border-[#FF5500]/45 text-[#FF7A33]'
                          : 'bg-white/5 hover:bg-white/12 border-white/10 text-zinc-300'
                      }`}
                    >
                      <HeartPulse size={15} />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
