export function StatusBadge({ label, badgeClass, dotClass }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${badgeClass}`}>
      {dotClass && <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />}
      {label}
    </span>
  )
}

export function BatchBadge({ batch }) {
  const styles = {
    morning: 'bg-cyan-500/12 text-cyan-300 border-cyan-500/25',
    evening: 'bg-orange-500/12 text-orange-300 border-orange-500/25',
    both: 'bg-white/8 text-zinc-200 border-white/15',
  }
  const labels = { morning: 'Morning', evening: 'Evening', both: 'Both' }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider border whitespace-nowrap ${styles[batch] || styles.both}`}>
      {labels[batch] || batch}
    </span>
  )
}
