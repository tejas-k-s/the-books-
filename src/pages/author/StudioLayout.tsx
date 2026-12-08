import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  Layout,
  BookOpen,
  Upload,
  DollarSign,
  BarChart3,
  MessageCircle,
  Store,
  Settings,
  ShieldAlert,
  LogOut,
  ArrowLeft,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

const studioNav = [
  { label: 'Overview', path: '/author/studio', icon: Layout },
  { label: 'My Books', path: '/author/studio/books', icon: BookOpen },
  { label: 'Upload New Book', path: '/author/studio/upload', icon: Upload },
  { label: 'Book Drafts', path: '/author/studio/drafts', icon: BookOpen },
  { label: 'Sales & Orders', path: '/author/studio/orders', icon: DollarSign },
  { label: 'Earnings & Royalties', path: '/author/studio/earnings', icon: DollarSign },
  { label: 'Analytics', path: '/author/studio/analytics', icon: BarChart3 },
  { label: 'Reviews', path: '/author/studio/reviews', icon: MessageCircle },
  { label: 'Author Storefront', path: '/author/studio/storefront', icon: Store },
  { label: 'Promotions', path: '/author/studio/promotions', icon: ShieldAlert },
  { label: 'Settings', path: '/author/studio/settings', icon: Settings },
]

export function StudioLayout() {
  const { user, author, isAdmin, canPublish, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!canPublish && !isAdmin) {
    navigate('/author/register')
    return null
  }

  return (
    <div className="min-h-screen bg-ivory dark:bg-navy sepia:bg-sepia-bg">
      <nav className="hidden lg:flex lg:w-72 flex-col border-r border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/50 sepia:bg-sepia-paper/40">
        <div className="p-6">
          <div className="flex items-center gap-2.5 mb-8">
            <BookOpen className="w-5 h-5 text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
            <span className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">TTB Studio</span>
          </div>
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-brand-50/50 dark:bg-brand-900/20 sepia:bg-brand-50/30 mb-6">
            <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-xs font-semibold text-cream">
              {(author?.pen_name?.charAt(0) || user?.email?.charAt(0) || 'A').toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">{author?.pen_name || user?.email}</p>
              <p className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70">{author?.verification_status || 'pending'}</p>
            </div>
          </div>
          {studioNav.map((item) => {
            const Comp = item.icon
            const isActive = window.location.pathname === item.path || window.location.pathname.startsWith(item.path + '/')
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-500 text-cream dark:bg-brand-500 dark:text-cream sepia:bg-brand-500 sepia:text-cream shadow-sm'
                    : 'text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40'
                }`}
              >
                <Comp className="w-5 h-5" />
                {item.label}
              </Link>
            )
          })}
        </div>
        <div className="mt-auto p-6 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
          <button
            onClick={() => signOut()}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut className="w-5 h-5" /> Sign out
          </button>
        </div>
      </nav>

      <div className="lg:pl-72">
        <nav className="lg:hidden border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-ivory/90 dark:bg-navy/90 sepia:bg-sepia-bg/90 sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14">
              <button
                onClick={() => setMobileOpen((o) => !o)}
                className="p-2.5 rounded-xl text-warm-gray hover:bg-brand-50 dark:text-warm-gray dark:hover:bg-navy/40 sepia:text-sepia-text/70 sepia:hover:bg-brand-50/40"
                aria-label="Open menu"
              >
                <MenuIcon />
              </button>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-xs font-semibold text-cream">
                  {(author?.pen_name?.charAt(0) || user?.email?.charAt(0) || 'A').toUpperCase()}
                </div>
                <button
                  onClick={() => signOut()}
                  className="ml-3 px-3 py-2 rounded-xl text-xs font-medium text-red-500 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </main>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-ink-900/90 backdrop-blur-sm">
          <div className="absolute right-0 top-0 h-full w-80 bg-cream dark:bg-navy sepia:bg-sepia-paper border-l border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 p-6 transform transition-transform duration-300 translate-x-full" />
        </div>
      )}
    </div>
  )
}

function MenuIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}
