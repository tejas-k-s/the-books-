import { Search } from 'lucide-react'

interface SearchBarProps {
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onSubmit?: (e: React.FormEvent) => void
  placeholder?: string
  className?: string
}

export function SearchBar({ value, onChange, onSubmit, placeholder = 'Search books, authors, subjects...', className }: SearchBarProps) {
  return (
    <form onSubmit={onSubmit} className={`relative flex-1 ${className ?? ''}`}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-gray" />
      <input
        className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-cream border border-ink-200/40 text-charcoal placeholder-warm-gray focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400 transition-all dark:bg-navy dark:border-ink-800 dark:text-cream dark:placeholder-warm-gray sepia:bg-sepia-paper sepia:border-sepia-text/40 sepia:text-sepia-text sepia:placeholder-sepia-text/60"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
    </form>
  )
}
