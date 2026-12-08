interface ReadingProgressProps {
  current: number
  total: number
  label?: string
  className?: string
}

export function ReadingProgress({ current, total, label = 'Progress', className }: ReadingProgressProps) {
  const progress = total > 0 ? Math.round((current / total) * 100) : 0

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-warm-gray dark:text-cream sepia:text-sepia-text/80">{label}</span>
        <span className="text-xs font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">{progress}%</span>
      </div>
      <div className="h-2 w-full bg-beige dark:bg-navy/40 sepia:bg-sepia-text/30 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-500 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
