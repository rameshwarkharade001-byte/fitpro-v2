export function StatusBadge({ label, badgeClass, dotClass }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-athletic text-[11px] font-bold tracking-[0.08em] border whitespace-nowrap ${badgeClass}`}>
      {dotClass && <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />}
      {label}
    </span>
  )
}

export function BatchBadge({ batch }) {
  const styles = {
    morning: 'bg-[#A3E635]/10 text-[#A3E635] border-[#A3E635]/30',
    evening: 'bg-[#FF5500]/12 text-[#FF7A33] border-[#FF5500]/35',
    both: 'bg-white/8 text-zinc-200 border-white/15',
  }
  const labels = { morning: 'MORNING', evening: 'EVENING', both: 'ALL-DAY' }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md font-athletic text-[11px] font-bold tracking-[0.08em] border whitespace-nowrap ${styles[batch] || styles.both}`}>
      {labels[batch] || String(batch || '').toUpperCase()}
    </span>
  )
}
