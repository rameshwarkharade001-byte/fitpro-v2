import { useState } from 'react'
import { Scale, Plus, Trash2, Sparkles, MessageCircle, Activity } from 'lucide-react'
import Modal from '../ui/Modal'
import { computeBMI, formatDate, getTodayISO, openWhatsApp } from '../../lib/formatters'
import { getMemberProgress, saveMemberProgress } from '../../lib/storage'

function MemberProfileInner({ member, gym, assignedPlan, onClose, onOpenWorkoutBuilder, showToast }) {
  const [entries, setEntries] = useState(() => getMemberProgress(gym.id, member.id))
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState(() => {
    const saved = getMemberProgress(gym.id, member.id)
    return saved.length > 0 && saved[0].heightCm ? String(saved[0].heightCm) : '172'
  })
  const [waist, setWaist] = useState('')
  const [note, setNote] = useState('')

  const liveBMI = computeBMI(weight || entries[0]?.weightKg, height || entries[0]?.heightCm)

  function handleAddLog(e) {
    e.preventDefault()
    const w = Number(weight)
    const h = Number(height)
    if (!w || w < 20 || w > 250 || !h || h < 100 || h > 250) {
      showToast?.('Enter valid weight (kg) and height (cm).', 'error')
      return
    }
    const bmi = computeBMI(w, h)
    const newEntry = {
      id: `log_${Date.now()}`,
      date: getTodayISO(),
      weightKg: w,
      heightCm: h,
      waistCm: waist ? Number(waist) : null,
      bmi: bmi?.value || null,
      category: bmi?.category || '',
      note: note.trim(),
    }
    const next = [newEntry, ...entries]
    setEntries(next)
    saveMemberProgress(gym.id, member.id, next)
    setWeight('')
    setWaist('')
    setNote('')
    showToast?.('Progress log saved locally!', 'success')
  }

  function removeLog(id) {
    const next = entries.filter((e) => e.id !== id)
    setEntries(next)
    saveMemberProgress(gym.id, member.id, next)
  }

  function shareProgressWhatsApp() {
    const latest = entries[0]
    if (!latest) return
    const prev = entries[1]
    const diff = prev ? (latest.weightKg - prev.weightKg).toFixed(1) : null
    const text = `Hi ${member.full_name} 💪,\n\nHere is your *${gym?.gym_name}* Fitness Progress Update (${formatDate(latest.date)}):\n• Weight: *${latest.weightKg} kg*${diff ? ` (${Number(diff) > 0 ? '+' : ''}${diff} kg vs last check)` : ''}\n• BMI: *${latest.bmi}* (${latest.category})${latest.waistCm ? `\n• Waist: ${latest.waistCm} cm` : ''}${latest.note ? `\n• Coach Note: ${latest.note}` : ''}\n\nKeep showing up! 🔥`
    openWhatsApp(member.phone, text)
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#0C0C10] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#A3E635]/15 border border-[#A3E635]/35 flex items-center justify-center text-[#A3E635]">
            <Scale size={19} />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Current BMI</p>
            {liveBMI ? (
              <p className="font-athletic text-2xl font-black text-white tabular-nums">
                {liveBMI.value}{' '}
                <span className={`font-sans text-xs font-bold px-2 py-0.5 rounded-full border ml-1 ${liveBMI.bg} ${liveBMI.color}`}>
                  {liveBMI.category}
                </span>
              </p>
            ) : (
              <p className="text-xs text-zinc-400">Log weight &amp; height below to calculate</p>
            )}
          </div>
        </div>
        {liveBMI && (
          <div className="text-right">
            <p className="text-[10px] text-zinc-400 uppercase tracking-wider">Ideal Weight</p>
            <p className="text-xs font-mono font-bold text-[#A3E635]">{liveBMI.idealRange}</p>
          </div>
        )}
      </div>

      <form onSubmit={handleAddLog} className="space-y-3 bg-[#0C0C10] border border-white/8 rounded-2xl p-4">
        <p className="font-athletic text-base font-black text-[#FF5500] tracking-wider flex items-center gap-1.5">
          <Activity size={14} /> Log Body Measurement
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="text-[10px] text-zinc-400">Weight (kg) *</label>
            <input
              type="number"
              step="0.1"
              placeholder="72.5"
              required
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full mt-1 input-dark rounded-xl px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[10px] text-zinc-400">Height (cm) *</label>
            <input
              type="number"
              step="0.5"
              placeholder="172"
              required
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full mt-1 input-dark rounded-xl px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[10px] text-zinc-400">Waist (cm)</label>
            <input
              type="number"
              step="0.5"
              placeholder="84"
              value={waist}
              onChange={(e) => setWaist(e.target.value)}
              className="w-full mt-1 input-dark rounded-xl px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            placeholder="Coach note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="flex-1 min-w-0 input-dark rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-sm font-black tracking-wider px-4 py-2 rounded-xl transition"
          >
            <Plus size={14} strokeWidth={2.7} /> ADD LOG
          </button>
        </div>
      </form>

      <div className="rounded-2xl bg-[#0C0C10] border border-white/8 p-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-white flex items-center gap-1.5">
            <Sparkles size={13} className="text-[#FF5500]" />
            {assignedPlan ? assignedPlan.name : 'No Workout / Diet Plan Assigned'}
          </p>
          <p className="text-[11px] text-zinc-400 truncate mt-0.5">
            {assignedPlan ? `${assignedPlan.goal} • ${assignedPlan.calories} • Protein ${assignedPlan.protein}` : 'Assign a custom Indian diet & workout plan in 1 tap.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose()
            onOpenWorkoutBuilder(member)
          }}
          className="shrink-0 px-3 py-2 rounded-xl bg-[#A3E635]/14 hover:bg-[#A3E635]/24 border border-[#A3E635]/35 text-[#A3E635] text-xs font-bold transition"
        >
          {assignedPlan ? 'Edit Plan' : 'Assign'}
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-zinc-300">Measurement History ({entries.length})</p>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={shareProgressWhatsApp}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A3E635] hover:underline"
            >
              <MessageCircle size={13} /> Share Latest on WhatsApp
            </button>
          )}
        </div>

        {entries.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-5 border border-dashed border-white/10 rounded-xl">
            No progress entries logged yet.
          </p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {entries.map((entry, idx) => {
              const prev = entries[idx + 1]
              const delta = prev ? Number((entry.weightKg - prev.weightKg).toFixed(1)) : null
              return (
                <div key={entry.id} className="flex items-center justify-between gap-3 bg-[#0C0C10] border border-white/8 rounded-xl px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white tabular-nums">
                      {entry.weightKg} kg
                      {delta !== null && (
                        <span className={`ml-1.5 text-[10px] font-mono ${delta <= 0 ? 'text-[#A3E635]' : 'text-[#FF7A33]'}`}>
                          ({delta > 0 ? `+${delta}` : delta} kg)
                        </span>
                      )}
                      <span className="text-zinc-400 font-normal ml-2">BMI {entry.bmi}</span>
                      {entry.waistCm && <span className="text-zinc-400 font-normal ml-2">• Waist {entry.waistCm}cm</span>}
                    </p>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                      {formatDate(entry.date)}{entry.note ? ` • ${entry.note}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLog(entry.id)}
                    aria-label="Delete progress entry"
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/15 transition shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default function MemberProfileModal({ member, gym, assignedPlan, onClose, onOpenWorkoutBuilder, showToast }) {
  return (
    <Modal
      open={Boolean(member)}
      onClose={onClose}
      title={member ? `${member.full_name} — Progress & BMI` : ''}
      subtitle="Asian/Indian BMI cutoffs • Logs stored privately on this device"
      maxWidth="max-w-lg"
    >
      {member && gym && (
        <MemberProfileInner
          key={`${gym.id}-${member.id}`}
          member={member}
          gym={gym}
          assignedPlan={assignedPlan}
          onClose={onClose}
          onOpenWorkoutBuilder={onOpenWorkoutBuilder}
          showToast={showToast}
        />
      )}
    </Modal>
  )
}
