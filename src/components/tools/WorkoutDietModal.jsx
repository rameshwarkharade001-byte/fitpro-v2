import { useState } from 'react'
import { MessageCircle, Copy, Save, Sparkles } from 'lucide-react'
import Modal from '../ui/Modal'
import { WORKOUT_DIET_TEMPLATES } from '../../lib/constants'
import { openWhatsApp } from '../../lib/formatters'

function WorkoutDietInner({ member, gym, existingPlan, onSavePlan, onClose, showToast }) {
  const [selectedId, setSelectedId] = useState(() => existingPlan?.id || WORKOUT_DIET_TEMPLATES[0].id)
  const [plan, setPlan] = useState(() => existingPlan || { ...WORKOUT_DIET_TEMPLATES[0] })

  function applyTemplate(tpl) {
    setSelectedId(tpl.id)
    setPlan({ ...tpl })
  }

  function formatWhatsAppMessage() {
    return [
      `*${plan.name}* — ${gym?.gym_name || 'FitPro Gym'} 💪`,
      member ? `Prepared for: *${member.full_name}*` : '',
      `Goal: ${plan.goal} | ${plan.dietType}`,
      `Target: *${plan.calories}* • Protein: *${plan.protein}*`,
      ``,
      `🏋️ *WEEKLY WORKOUT SPLIT*`,
      plan.workout,
      ``,
      `🥗 *DAILY INDIAN DIET PLAN*`,
      plan.diet,
      ``,
      `Consistency beats perfection. Stay hydrated! 🔥`,
    ]
      .filter(Boolean)
      .join('\n')
  }

  function handleSave() {
    if (member) onSavePlan(member.id, plan)
    else showToast?.('Select a member to assign this plan, or share via WhatsApp/Copy.', 'info')
    onClose()
  }

  function handleShare() {
    const msg = formatWhatsAppMessage()
    if (member?.phone) {
      openWhatsApp(member.phone, msg)
      showToast?.('Opened WhatsApp plan share!', 'success')
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
    }
  }

  function handleCopy() {
    navigator.clipboard?.writeText(formatWhatsAppMessage())
    showToast?.('Workout & Diet plan copied!', 'info')
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {WORKOUT_DIET_TEMPLATES.map((tpl) => {
          const active = selectedId === tpl.id
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className={`text-left p-3 rounded-xl border transition ${
                active
                  ? 'bg-[#FF5500]/16 border-[#FF5500] text-white'
                  : 'bg-[#0C0C10] border-white/8 text-zinc-300 hover:border-white/20'
              }`}
            >
              <p className="text-xs font-bold leading-snug">{tpl.name}</p>
              <p className="text-[10px] text-zinc-400 mt-1">{tpl.calories} • {tpl.protein} protein</p>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div className="col-span-2 sm:col-span-1">
          <label className="text-[10px] text-zinc-400 uppercase font-semibold">Plan Name</label>
          <input
            value={plan.name}
            onChange={(e) => setPlan((p) => ({ ...p, name: e.target.value }))}
            className="w-full mt-1 input-dark rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-[10px] text-zinc-400 uppercase font-semibold">Calories</label>
          <input
            value={plan.calories}
            onChange={(e) => setPlan((p) => ({ ...p, calories: e.target.value }))}
            className="w-full mt-1 input-dark rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-[10px] text-zinc-400 uppercase font-semibold">Protein</label>
          <input
            value={plan.protein}
            onChange={(e) => setPlan((p) => ({ ...p, protein: e.target.value }))}
            className="w-full mt-1 input-dark rounded-xl px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="font-athletic text-sm font-black text-[#FF5500] tracking-wider flex items-center gap-1.5">
          <Sparkles size={13} /> Weekly Workout Split
        </label>
        <textarea
          rows={5}
          value={plan.workout}
          onChange={(e) => setPlan((p) => ({ ...p, workout: e.target.value }))}
          className="w-full input-dark rounded-xl p-3 text-xs leading-relaxed font-mono resize-y"
        />
      </div>

      <div className="space-y-1.5">
        <label className="font-athletic text-sm font-black text-[#A3E635] tracking-wider">Daily Indian Diet Chart</label>
        <textarea
          rows={5}
          value={plan.diet}
          onChange={(e) => setPlan((p) => ({ ...p, diet: e.target.value }))}
          className="w-full input-dark rounded-xl p-3 text-xs leading-relaxed font-mono resize-y"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-bold transition"
        >
          <Copy size={14} /> Copy Text
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#A3E635]/18 hover:bg-[#A3E635]/28 border border-[#A3E635]/40 text-[#A3E635] text-xs font-bold transition"
        >
          <MessageCircle size={14} /> WhatsApp
        </button>
        {member && (
          <button
            type="button"
            onClick={handleSave}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-athletic text-sm font-black tracking-wider transition"
          >
            <Save size={14} /> SAVE PLAN
          </button>
        )}
      </div>
    </div>
  )
}

export default function WorkoutDietModal({ open, member, gym, existingPlan, onSavePlan, onClose, showToast }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={member ? `Workout & Diet Plan — ${member.full_name}` : 'Indian Workout & Diet Plan Builder'}
      subtitle="Editable templates tuned for Indian kitchens • 1-click WhatsApp share"
      maxWidth="max-w-xl"
    >
      {open && (
        <WorkoutDietInner
          key={`${member?.id || 'general'}-${existingPlan?.updatedAt || 'new'}`}
          member={member}
          gym={gym}
          existingPlan={existingPlan}
          onSavePlan={onSavePlan}
          onClose={onClose}
          showToast={showToast}
        />
      )}
    </Modal>
  )
}
