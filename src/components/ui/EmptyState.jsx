export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="py-10 px-4 text-center flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.015]">
      <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">
        {icon}
      </div>
      <div className="max-w-xs space-y-1">
        <p className="text-sm font-semibold text-white">{title}</p>
        {description && <p className="text-xs text-zinc-400 leading-relaxed">{description}</p>}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  )
}
