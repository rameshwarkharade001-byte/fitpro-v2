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
  Sparkles,
  IndianRupee,
  X,
} from 'lucide-react'
import {
  exportToCSV,
  formatDate,
  formatINR,
  getBatchLabel,
  getMemberStatus,
} from '../../lib/formatters'
import { getMemberProgress } from '../../lib/storage'
import { StatusBadge, BatchBadge } from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'expiring', label: 'Expiring Soon' },
  { id: 'expired', label: 'Expired' },
]

const BATCH_FILTERS = [
  { id: 'all', label: 'All Batches' },
  { id: 'morning', label: 'Morning' },
  { id: 'evening', label: 'Evening' },
  { id: 'both', label: 'Both' },
]

export default function Members({
  gym,
  members,
  todayAttendance,
  memberPlans,
  onAddMember,
  onEditMember,
  onDeleteMember,
  onMarkPresent,
  onCollectFee,
  onShowPass,
  onSendReminder,
  onOpenProfile,
  onOpenWorkoutBuilder,
  showToast,
}) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [batchFilter, setBatchFilter] = useState('all')

  const presentIds = useMemo(() => new Set(todayAttendance.map((a) => a.member_id)), [todayAttendance])

  const enriched = useMemo(
    () => members.map((m) => ({ member: m, status: getMemberStatus(m) })),
    [members]
  )

  const counts = useMemo(() => {
    const c = { all: enriched.length, active: 0, expiring: 0, expired: 0 }
    enriched.forEach(({ status }) => {
      if (status.key === 'expired') c.expired += 1
      else if (status.key === 'expiring' || status.key === 'pending') c.expiring += 1
      else c.active += 1
    })
    return c
  }, [enriched])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return enriched.filter(({ member, status }) => {
      if (q) {
        const hitName = (member.full_name || '').toLowerCase().includes(q)
        const hitPhone = (member.phone || '').toLowerCase().includes(q)
        if (!hitName && !hitPhone) return false
      }
      if (statusFilter === 'active' && status.key !== 'active') return false
      if (statusFilter === 'expiring' && status.key !== 'expiring' && status.key !== 'pending') return false
      if (statusFilter === 'expired' && status.key !== 'expired') return false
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
        { key: 'present_today', label: 'Present Today' },
      ],
      filtered.map(({ member, status }) => ({
        full_name: member.full_name,
        phone: member.phone,
        batch: getBatchLabel(member.batch),
        plan_months: member.plan_months,
        fee_amount: member.fee_amount,
        status: status.label,
        expiry_date: member.expiry_date,
        present_today: presentIds.has(member.id) ? 'Yes' : 'No',
      }))
    )
    showToast?.(`Exported ${filtered.length} members to CSV!`, 'success')
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">Smart Members</h2>
          <p className="text-xs text-zinc-400">
            {members.length} total • {presentIds.size} checked in today
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold transition"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            onClick={onAddMember}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-[#090b10] text-xs font-bold transition shadow-lg shadow-orange-500/20"
          >
            <UserPlus size={15} /> Add Member
          </button>
        </div>
      </div>

      {/* Search & Filters Card */}
      <div className="glass-card rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Instant search by member name or phone number..."
            className="w-full input-dark input-dark-cyan rounded-xl pl-10 pr-9 py-2.5 text-sm"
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

        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {STATUS_TABS.map((t) => {
            const active = statusFilter === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  active
                    ? 'bg-orange-500/18 border-orange-500/50 text-orange-300'
                    : 'bg-white/[0.03] border-white/8 text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
                <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono tabular-nums ${active ? 'bg-orange-500/25 text-white' : 'bg-white/6 text-zinc-400'}`}>
                  {counts[t.id]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Batch Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {BATCH_FILTERS.map((b) => {
            const active = batchFilter === b.id
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBatchFilter(b.id)}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                  active
                    ? 'bg-cyan-500/18 border-cyan-500/45 text-cyan-300'
                    : 'bg-transparent border-white/8 text-zinc-400 hover:text-white'
                }`}
              >
                {b.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Member Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search size={22} />}
          title="No matching members found"
          description={members.length === 0 ? 'Add your first member to unlock QR attendance and automated billing.' : 'Try adjusting your search or filter tabs.'}
          action={
            members.length === 0 ? (
              <button
                type="button"
                onClick={onAddMember}
                className="px-4 py-2 rounded-xl bg-orange-500 text-[#090b10] text-xs font-bold"
              >
                + Add First Member
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('all')
                  setBatchFilter('all')
                }}
                className="px-4 py-2 rounded-xl bg-white/8 text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filtered.map(({ member, status }) => {
            const isPresent = presentIds.has(member.id)
            const hasPlan = Boolean(memberPlans?.[member.id])
            const latestLog = gym?.id ? getMemberProgress(gym.id, member.id)[0] : null
            return (
              <article
                key={member.id}
                className="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3.5 hover:border-white/15 transition min-w-0"
              >
                <div className="flex items-start justify-between gap-3 min-w-0">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-white truncate">{member.full_name}</h3>
                      <StatusBadge {...status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400">
                      <span className="font-mono">{member.phone}</span>
                      <BatchBadge batch={member.batch} />
                      {latestLog?.bmi && (
                        <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[10px] font-mono font-semibold tabular-nums">
                          BMI {latestLog.bmi}
                        </span>
                      )}
                      <span className="tabular-nums text-zinc-300 font-semibold">{formatINR(member.fee_amount)}</span>
                      <span className="text-[11px]">Exp: {formatDate(member.expiry_date)} ({status.detail})</span>
                    </div>
                  </div>

                  {/* Secondary utility icons */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditMember(member)}
                      title="Edit member"
                      aria-label={`Edit ${member.full_name}`}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/12 text-zinc-400 hover:text-white transition"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMember(member)}
                      title="Delete member"
                      aria-label={`Delete ${member.full_name}`}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/18 text-zinc-400 hover:text-rose-400 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Action Bar (wraps cleanly on narrow phones!) */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/6">
                  <button
                    type="button"
                    disabled={isPresent}
                    onClick={() => onMarkPresent(member.id)}
                    className={`flex-1 min-w-[92px] inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold border transition ${
                      isPresent
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 cursor-default'
                        : 'bg-white/6 hover:bg-white/12 border-white/10 text-white'
                    }`}
                  >
                    <CheckCircle2 size={13} />
                    {isPresent ? 'Present' : 'Check In'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onCollectFee(member)}
                    className="flex-1 min-w-[82px] inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-orange-500/18 hover:bg-orange-500/28 border border-orange-500/35 text-orange-300 text-xs font-bold transition"
                  >
                    <IndianRupee size={13} /> Pay
                  </button>

                  <button
                    type="button"
                    onClick={() => onShowPass(member)}
                    title="View & Download QR Pass"
                    aria-label="QR Pass"
                    className="p-2 rounded-xl bg-cyan-500/14 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-300 transition"
                  >
                    <QrCode size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSendReminder(member)}
                    title="Send WhatsApp fee reminder"
                    aria-label="WhatsApp reminder"
                    className="p-2 rounded-xl bg-emerald-500/14 hover:bg-emerald-500/25 border border-emerald-500/25 text-emerald-300 transition"
                  >
                    <MessageCircle size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenProfile(member)}
                    title="BMI & Body Progress Tracker"
                    aria-label="BMI and progress"
                    className="p-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 transition"
                  >
                    <Scale size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenWorkoutBuilder(member)}
                    title={hasPlan ? 'Edit assigned Workout & Diet plan' : 'Assign Workout & Diet plan'}
                    aria-label="Workout and diet plan"
                    className={`p-2 rounded-xl border transition ${
                      hasPlan
                        ? 'bg-orange-500/18 border-orange-500/35 text-orange-300'
                        : 'bg-white/6 hover:bg-white/12 border-white/10 text-zinc-300'
                    }`}
                  >
                    <Sparkles size={15} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
