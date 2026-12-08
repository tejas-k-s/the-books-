import { useState, useCallback } from 'react'

interface TabItem {
  label: string
  value: string
  icon?: React.ReactNode
  href?: string
  disabled?: boolean
}

interface TabsProps {
  tabs: TabItem[]
  value?: string
  onChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
}

export function Tabs({
  tabs,
  value,
  onChange,
  orientation = 'horizontal',
  size = 'md',
  fullWidth = false,
}: TabsProps) {
  const [active, setActive] = useState(value || tabs[0]?.value || '')

  const handleSelect = useCallback(
    (tabValue: string) => {
      setActive(tabValue)
      onChange?.(tabValue)
    },
    [onChange],
  )

  const sizeClasses: Record<string, string> = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-3 text-sm',
    lg: 'px-6 py-4 text-base',
  }

  const tabBase = `transition-colors duration-200 rounded-xl text-sm font-medium ${sizeClasses[size]}`
  const tabActive = `bg-gold-50 text-navy dark:bg-gold-50 dark:text-navy sepia:bg-gold-50/30 sepia:text-gold-800`
  const tabInactive = `text-ink-500 hover:text-navy dark:text-ink-400 dark:hover:text-cream sepia:text-sepia-text/80 sepia:hover:text-sepia-text hover:bg-ink-50 dark:hover:bg-navy/30 sepia:hover:bg-sepia-text/10`

  const containerClasses = orientation === 'vertical'
    ? 'flex flex-col gap-1 w-full'
    : fullWidth
      ? 'grid w-full grid-cols-auto-flow gap-1'
      : 'flex gap-1'

  return (
    <div className={containerClasses}>
      {tabs.map((tab) => {
        const isActive = active === tab.value
        const Comp = tab.icon as React.ComponentType<any> | undefined
        return (
          <button
            key={tab.value}
            onClick={() => handleSelect(tab.value)}
            disabled={tab.disabled}
            className={`${tabBase} ${isActive ? tabActive : tabInactive} ${tab.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {Comp && <Comp className={`w-4 h-4 ${isActive ? 'text-navy dark:text-navy sepia:text-gold-800' : 'currentColor'}`} />}
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

export interface TabPanelProps {
  value: string
  children: React.ReactNode
}

export function TabPanel({ value, children }: TabPanelProps) {
  return <div className="">{children}</div>
}
