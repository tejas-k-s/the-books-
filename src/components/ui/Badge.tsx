import type { HTMLAttributes } from 'react'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'brand' | 'outline' | 'success' | 'info'
  children: React.ReactNode
}

export function Badge({ className = '', variant = 'brand', children, ...props }: BadgeProps) {
  const variants: Record<string, string> = {
    brand: 'border-brand-200 bg-brand-50 text-navy dark:border-brand-700 dark:bg-brand-500 dark:text-cream sepia:border-brand-300 sepia:bg-brand-50 sepia:text-sepia-text font-semibold',
    outline: 'border-ink-200/40 bg-cream text-charcoal dark:border-ink-700 dark:text-cream sepia:border-sepia-text/40 sepia:bg-sepia-paper sepia:text-sepia-text',
    success: 'border-green-200 bg-green-50 text-green-700 dark:border-green-800/30 dark:bg-green-900/20 dark:text-green-400 sepia:border-green-300 sepia:bg-green-50/50 sepia:text-green-700',
    info: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/30 dark:bg-blue-900/20 dark:text-blue-400 sepia:border-blue-300 sepia:bg-blue-50/50 sepia:text-blue-700',
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-medium uppercase tracking-wider glow-soft ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
