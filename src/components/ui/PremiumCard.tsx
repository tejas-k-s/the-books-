export function PremiumCard({
  children,
  className = '',
  hover = true,
}: {
  children: React.ReactNode
  className?: string
  hover?: boolean
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-ink-200/60 bg-paper shadow-sm transition-all duration-300 ${
        hover ? 'hover:shadow-xl hover:-translate-y-1' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export interface StatCardProps {
  title: string
  value: string | number
  icon: React.ComponentType<any>
  trend?: { label: string; value: string; positive: boolean }
  color?: string
}

export function StatCard({ title, value: valueProp, icon: Icon, trend, color = 'text-brand-500' }: StatCardProps) {
  return (
    <div className="p-5 rounded-3xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/50 sepia:bg-sepia-paper/50 shadow-sm glow-soft">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold text-charcoal dark:text-cream sepia:text-sepia-text">{valueProp}</p>
      <p className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 mt-1">{title}</p>
      {trend && (
        <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trend.positive ? 'text-green-600 dark:text-green-400 sepia:text-green-700' : 'text-red-600 dark:text-red-400 sepia:text-red-800'}`}>
          {trend.positive ? '↑' : '↓'} {trend.value} {trend.label}
        </div>
      )}
    </div>
  )
}
