export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="py-10 px-5 text-center flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/12 bg-[#0D0D11]">
      <div className="w-12 h-12 rounded-xl bg-[#FF5500]/12 border border-[#FF5500]/30 flex items-center justify-center text-[#FF5500]">
        {icon}
      </div>
      <div className="max-w-xs space-y-1">
        <p className="font-athletic text-lg font-extrabold text-white tracking-wide">{title}</p>
        {description && <p className="text-xs text-zinc-400 leading-relaxed">{description}</p>}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  )
}
