import type { ButtonHTMLAttributes } from 'react'
import { forwardRef, type ReactNode } from 'react'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline' | 'text'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  children: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none'
    const variants: Record<string, string> = {
      primary: 'bg-brand-500 text-cream hover:bg-brand-600 hover:shadow-lg hover:-translate-y-0.5 btn-glow focus:ring-brand-400/60 dark:bg-brand-500 dark:text-cream dark:hover:bg-brand-600 dark:focus:ring-brand-300/50 sepia:bg-brand-500 sepia:text-cream sepia:hover:bg-brand-600 sepia:focus:ring-brand-400',
      ghost: 'bg-transparent border border-ink-200/40 text-charcoal hover:bg-brand-50 hover:text-brand-500 hover:border-brand-300 focus:ring-brand-400/50 dark:border-ink-700 dark:text-cream dark:hover:bg-brand-500 dark:hover:text-cream dark:hover:border-brand-400 dark:focus:ring-brand-300/40 sepia:border-sepia-text/40 sepia:text-sepia-text sepia:hover:bg-brand-50 sepia:hover:text-brand-600 sepia:hover:border-brand-400 sepia:focus:ring-brand-400',
      outline: 'bg-transparent border border-ink-200/40 text-charcoal hover:bg-brand-50 hover:text-brand-500 hover:border-brand-300 focus:ring-brand-400/50 dark:border-ink-700 dark:text-cream dark:hover:bg-brand-500 dark:hover:text-cream dark:hover:border-brand-400 dark:focus:ring-brand-300/40 sepia:border-sepia-text/40 sepia:text-sepia-text sepia:hover:bg-brand-50 sepia:hover:text-brand-600 sepia:hover:border-brand-400',
      text: 'text-brand-500 underline-gold hover:text-brand-600 dark:text-blue-400 dark:hover:text-blue-300 sepia:text-brand-600 sepia:hover:text-brand-500',
    }
    const sizes: Record<string, string> = {
      sm: 'px-4 py-2.5 text-xs',
      md: 'px-6 py-3.5 text-sm',
      lg: 'px-8 py-4 text-base',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className ?? ''}`}
        {...props}
      >
        {isLoading && (
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
