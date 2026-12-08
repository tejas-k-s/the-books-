import { Link } from 'react-router-dom'

interface SectionHeaderProps {
  title: string
  subtitle?: string
  actionLabel?: string
  actionPath?: string
}

export function SectionHeader({ title, subtitle, actionLabel, actionPath }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div>
        <h2 className="section-title text-gradient-navy underline-gold">{title}</h2>
        {subtitle && <p className="section-subtitle text-warm-gray dark:text-warm-gray sepia:text-sepia-text/80">{subtitle}</p>}
      </div>
      {actionLabel && actionPath && (
        <Link
          to={actionPath}
          className="btn-text text-sm font-semibold"
        >
          {actionLabel} <span className="ml-1">→</span>
        </Link>
      )}
    </div>
  )
}
