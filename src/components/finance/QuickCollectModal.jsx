import { useState, useMemo } from 'react'
import { Search, IndianRupee, UserPlus } from 'lucide-react'
import Modal from '../ui/Modal'
import { StatusBadge, BatchBadge } from '../ui/Badge'
import EmptyState from '../ui/EmptyState'
import { formatDate, formatINR, getMemberStatus } from '../../lib/formatters'

export default function QuickCollectModal({ open, members, onClose, onSelectMember, onAddMember }) {
  const [query, setQuery] = useState('')

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase()
    return members
      .filter((m) => !q || m.full_name.toLowerCase().includes(q) || m.phone.includes(q))
      .map((m) => ({ member: m, status: getMemberStatus(m) }))
      .sort((a, b) => a.status.days - b.status.days)
  }, [members, query])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Collect Member Fee"
      subtitle="Due and expired passes are pinned to the top"
      maxWidth="max-w-md"
    >
      <div className="space-y-3.5">
        {members.length === 0 ? (
          <EmptyState
            icon={<UserPlus size={20} />}
            title="No Members Registered Yet"
            description="Add your first member admission before collecting a membership fee."
            action={
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onAddMember()
                }}
                className="px-4 py-2 rounded-xl bg-[#FF5500] text-[#0A0A0C] text-xs font-black uppercase"
              >
                + New Admission
              </button>
            }
          />
        ) : (
          <>
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                placeholder="Search athlete name or phone..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full input-dark rounded-xl pl-9 pr-3 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
              {sorted.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">No matching members found.</p>
              ) : (
                sorted.map(({ member, status }) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 bg-[#0C0C10] border border-white/8 rounded-xl p-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-bold text-white truncate">{member.full_name}</p>
                        <StatusBadge {...status} />
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                        <BatchBadge batch={member.batch} />
                        <span className="font-mono">Exp: {formatDate(member.expiry_date)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onSelectMember(member)
                      }}
                      className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-sm font-black tracking-wide transition"
                    >
                      <IndianRupee size={13} strokeWidth={2.8} />
                      {formatINR(member.fee_amount).replace('₹', '')}
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
