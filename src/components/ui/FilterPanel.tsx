interface FilterPanelProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
}

export function FilterPanel({ open, onClose, children }: FilterPanelProps) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex">
        <div className="relative w-full max-w-md bg-cream dark:bg-navy sepia:bg-sepia-paper border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 rounded-3xl shadow-2xl p-6 flex flex-col">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-ivory dark:bg-navy/40 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text hover:bg-gold-50 dark:hover:bg-brand-500/30 sepia:hover:bg-gold-50/40 transition-colors"
            aria-label="Close filters"
          >
            <span className="w-0.5 h-5 bg-current rotate-45 absolute" />
            <span className="w-0.5 h-5 bg-current -rotate-45 absolute" />
          </button>
          {children}
        </div>
      </div>
    </>
  )
}
