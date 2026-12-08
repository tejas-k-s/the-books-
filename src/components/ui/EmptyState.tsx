export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionPath,
}: {
  icon: React.ReactNode
  title: string
  description?: string
  actionLabel?: string
  actionPath?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center glow-soft">
      <div className="w-16 h-16 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mb-5">
        {icon}
      </div>
      <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">
        {title}
      </h3>
      {description && (
        <p className="text-warm-gray text-sm max-w-xs mx-auto mb-8 dark:text-cream sepia:text-sepia-text/80">
          {description}
        </p>
      )}
      {actionLabel && actionPath && (
        <a href={actionPath} className="btn-primary text-sm btn-glow">
          {actionLabel}
        </a>
      )}
    </div>
  )
}
