import { useTheme, type ThemePreference } from '@/contexts/ThemeContext'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  Moon,
  Sun,
  Monitor,
  Check,
  Search,
  BookOpen,
  Layout,
  User,
  Settings,
  Headphones,
  Quote,
  Book,
  Edit3,
  Store,
  Clock,
  Bookmark,
  Heart,
  ShoppingCart,
  FileText,
  Sliders,
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useEffect, useRef, useState } from 'react'

const navItems = [
  { label: 'Home', path: '/', icon: BookOpen },
  { label: 'Explore', path: '/explore', icon: Book },
  { label: 'Free Library', path: '/free', icon: BookOpen },
  { label: 'Categories', path: '/categories', icon: Layout },
  { label: 'Authors', path: '/authors', icon: User },
  { label: 'Bookstore', path: '/bookstore', icon: Store },
  { label: 'My Library', path: '/library', icon: Layout },
  { label: 'Bookmarks', path: '/library?tab=bookmarks', icon: Bookmark },
  { label: 'Wishlist', path: '/wishlist', icon: Heart },
  { label: 'Orders', path: '/orders', icon: ShoppingCart },
]

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export function Navbar() {
  const { preference, setTheme } = useTheme()
  const { user, signOut, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-ink-200/40 bg-ivory/90 backdrop-blur-md dark:border-ink-800/40 dark:bg-navy/90 sepia:border-sepia-text/30 sepia:bg-sepia-bg/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <img src="/logo1.png" alt="THE BOOKS" className="w-8 h-8 object-contain" />
              <span className="serif font-bold text-xl tracking-tight text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">
                THE BOOKS
              </span>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-0.5">
            {navItems.map((item) => {
              const Comp = item.icon
              const active = isActive(item.path)
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'bg-gold-50 text-navy dark:bg-gold-50 dark:text-navy sepia:bg-gold-50/30 sepia:text-gold-800 shadow-sm'
                      : 'text-ink-500 hover:text-navy hover:bg-ink-50 dark:text-ink-400 dark:hover:text-cream dark:hover:bg-navy/30 sepia:text-sepia-text/80 sepia:hover:text-sepia-text sepia:hover:bg-sepia-text/10'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  <Comp className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <Link to="/search" className="p-2.5 rounded-2xl text-warm-gray hover:text-brand-500 hover:bg-brand-50 transition-all dark:text-warm-gray dark:hover:text-blue-400 dark:hover:bg-navy/40 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40" aria-label="Search">
              <Search className="w-5 h-5" />
            </Link>
            <ThemeMenu />
            {user ? (
              <UserMenu user={user} profile={profile} onSignOut={signOut} />
            ) : (
              <AuthButtons />
            )}
          </div>

          <button
            className="lg:hidden p-2.5 rounded-2xl text-warm-gray hover:bg-brand-50 transition-all dark:text-warm-gray dark:hover:bg-navy/40 sepia:text-sepia-text/70 sepia:hover:bg-brand-50/40"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Open menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-ivory dark:bg-navy sepia:bg-sepia-bg border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Comp = item.icon
              const active = isActive(item.path)
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-gold-50 text-navy dark:bg-gold-50 dark:text-navy sepia:bg-gold-50/30 sepia:text-gold-800'
                      : 'text-ink-500 hover:text-navy hover:bg-ink-50 dark:text-ink-400 dark:hover:text-cream dark:hover:bg-navy/30 sepia:text-sepia-text/80 sepia:hover:text-sepia-text sepia:hover:bg-sepia-text/10'
                  }`}
                >
                  <Comp className="w-5 h-5 shrink-0" />
                  {item.label}
                </Link>
              )
            })}
            <div className="border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 pt-4 px-4 space-y-2">
              <AuthButtons compact />
              <div className="pt-2">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-warm-gray dark:text-ink-400">
                  Theme
                </p>
                <div role="group" aria-label="Theme" className="grid grid-cols-3 gap-2">
                  {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
                    const active = preference === value
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setTheme(value)}
                        aria-pressed={active}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition-colors ${
                          active
                            ? 'border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-500/20 dark:text-brand-300'
                            : 'border-ink-200/60 text-warm-gray hover:bg-ink-50 dark:border-ink-800 dark:hover:bg-navy/40'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

function ThemeMenu() {
  const { preference, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const current = THEME_OPTIONS.find((option) => option.value === preference) ?? THEME_OPTIONS[2]
  const CurrentIcon = current.icon

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="p-2.5 rounded-2xl text-warm-gray hover:text-brand-500 hover:bg-brand-50 transition-all dark:text-warm-gray dark:hover:text-brand-300 dark:hover:bg-navy/40"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${current.label}. Choose theme`}
        title={`Theme: ${current.label}`}
      >
        <CurrentIcon className="w-5 h-5" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Theme"
          className="absolute right-0 mt-2 w-44 rounded-2xl border border-ink-200/60 bg-cream p-1.5 shadow-xl z-50 dark:border-ink-800 dark:bg-navy"
        >
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
            const active = preference === value
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setTheme(value)
                  setOpen(false)
                  triggerRef.current?.focus()
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors ${
                  active
                    ? 'bg-brand-50 text-brand-700 font-semibold dark:bg-brand-500/20 dark:text-brand-300'
                    : 'text-charcoal hover:bg-ink-50 dark:text-cream dark:hover:bg-navy/60'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span className="flex-1 text-left">{label}</span>
                {active && <Check className="w-4 h-4" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function AuthButtons({ compact }: { compact?: boolean } = {}) {
  const c = compact ? 'px-3 py-2 text-xs' : 'px-5 py-2.5 text-sm'
  return (
    <div className="flex items-center gap-2">
      <Link to="/login" className={`${c} text-warm-gray hover:text-brand-500 transition-colors dark:text-warm-gray dark:hover:text-blue-400 sepia:text-sepia-text/70 sepia:hover:text-brand-600`}>
        Log in
      </Link>
      <Link to="/register" className={`${c} btn-primary btn-glow`}>
        Sign up
      </Link>
    </div>
  )
}

function UserMenu({ user, profile, onSignOut }: { user: any; profile: any; onSignOut: () => Promise<void> }) {
  return (
    <div className="relative inline-block">
      <button
        className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-cream text-charcoal hover:bg-brand-50 hover:text-brand-500 focus:outline-none transition-colors dark:bg-navy dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:bg-sepia-paper sepia:text-sepia-text sepia:hover:bg-brand-50/40 sepia:hover:text-brand-600"
        aria-label="User menu"
      >
        <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-xs font-semibold text-cream">
          {(profile?.username || user.email?.split('@')[0] || 'U').charAt(0).toUpperCase()}
        </div>
      </button>
      <div className="absolute right-0 mt-2 w-56 bg-cream dark:bg-navy sepia:bg-sepia-paper border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 rounded-2xl shadow-xl z-50 p-2 glow-soft">
        <p className="text-xs text-warm-gray px-2 mb-1 truncate dark:text-cream sepia:text-sepia-text/70" title={user.email}>
          {user.email}
        </p>
        <div className="border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 my-1" />
        <Link
          to="/profile"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40 block transition-colors"
        >
          <User className="w-4 h-4" /> Profile
        </Link>
        <Link
          to="/orders"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40 block transition-colors"
        >
          <ShoppingCart className="w-4 h-4" /> My Orders
        </Link>
        <Link
          to="/library"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40 block transition-colors"
        >
          <BookOpen className="w-4 h-4" /> My Library
        </Link>
        {!profile?.author_approved && profile?.role !== 'admin' ? (
          <Link
            to="/author/register"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40 block transition-colors"
          >
            <Edit3 className="w-4 h-4" /> Become an Author
          </Link>
        ) : (
          <>
            <Link
              to="/author/studio"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40 block transition-colors"
            >
              <Store className="w-4 h-4" /> Author Studio
            </Link>
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40 block transition-colors"
              >
                <Sliders className="w-4 h-4" /> Admin Panel
              </Link>
            )}
          </>
        )}
        <div className="border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 my-1" />
        <button
          onClick={onSignOut}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300 text-left transition-colors"
        >
          <X className="w-4 h-4" /> Sign out
        </button>
      </div>
    </div>
  )
}
