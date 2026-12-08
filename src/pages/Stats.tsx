import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { BookOpen, Headphones, BookCheck, Flame, Clock, TrendingUp, Bookmark, RotateCw, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/Badge'

type Stat = {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: string
  trend?: string
}

type Achievement = {
  label: string
  desc: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  earned: boolean
  progress: number
}

export function Stats() {
  const { user, profile, getLibrary, loading: authLoading } = useAuth()
  const [library, setLibrary] = useState<any[]>([])
  const [readingHistory, setReadingHistory] = useState<any[]>([])
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    async function load() {
      if (!user) return
      setLoading(true)
      try {
        const [libRes, histRes, bmRes] = await Promise.all([
          getLibrary(),
          supabase
            .from('reading_history')
            .select('*')
            .eq('user_id', user.id)
            .order('accessed_at', { ascending: false }),
          supabase.from('bookmarks').select('*').eq('user_id', user.id),
        ])
        if (!mounted) return
        setLibrary((libRes ?? []) as any[])
        setReadingHistory((histRes.data ?? []) as any[])
        setBookmarks((bmRes.data ?? []) as any[])
      } catch {
        // ignore
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [user, getLibrary])

  const completedBooks = library.filter((l) => l.status === 'completed').length
  const currentlyReading = library.filter((l) => l.status === 'reading').length
  const totalBooks = library.length
  const totalReadingMinutes = readingHistory.reduce((sum, h) => sum + (Number(h.reading_duration) || 0), 0)
  const totalListeningMinutes = library.reduce(
    (sum, l) => sum + (Number(l.listening_progress) || 0),
    0
  )
  const bookmarkCount = bookmarks.length

  let streak = 0
  if (readingHistory.length > 0) {
    const dates = readingHistory
      .map((h) => new Date(h.accessed_at).toDateString())
      .filter((d, i, arr) => arr.indexOf(d) === i)
      .sort()
    const today = new Date().toDateString()
    let check = new Date()
    while (true) {
      const ds = check.toDateString()
      if (dates.includes(ds)) {
        streak += 1
        check.setDate(check.getDate() - 1)
      } else {
        if (ds === today || ds === new Date(Date.now() - 86400000).toDateString()) {
          check.setDate(check.getDate() - 1)
          continue
        }
        break
      }
    }
  }

  const readingHours = Math.floor(totalReadingMinutes / 60)
  const listeningHours = Math.floor(totalListeningMinutes / 60)

  const STATS: Stat[] = [
    {
      label: 'Books Read',
      value: completedBooks,
      icon: BookCheck,
      color: 'text-green-500',
      trend: `${completedBooks} completed`,
    },
    {
      label: 'Currently Reading',
      value: currentlyReading,
      icon: BookOpen,
      color: 'text-brand-500',
      trend: `${totalBooks} in library`,
    },
    {
      label: 'Reading Time',
      value: `${readingHours}h`,
      icon: Clock,
      color: 'text-violet-500',
      trend: `${totalReadingMinutes} min tracked`,
    },
    {
      label: 'Listening Time',
      value: `${listeningHours}h`,
      icon: Headphones,
      color: 'text-orange-500',
      trend: 'TTS sessions',
    },
    {
      label: 'Reading Streak',
      value: `${streak} days`,
      icon: Flame,
      color: 'text-amber-500',
      trend: 'Keep it going',
    },
    {
      label: 'Bookmarks',
      value: bookmarkCount,
      icon: Bookmark,
      color: 'text-rose-500',
      trend: 'Saved positions',
    },
  ]

  const ACHIEVEMENTS: Achievement[] = [
    {
      label: 'First Book',
      desc: 'Complete your first book',
      icon: BookCheck,
      color: 'text-green-500',
      earned: completedBooks >= 1,
      progress: Math.min(completedBooks, 1),
    },
    {
      label: 'Bookworm',
      desc: 'Read 5 books',
      icon: BookOpen,
      color: 'text-brand-500',
      earned: completedBooks >= 5,
      progress: Math.min(completedBooks, 5),
    },
    {
      label: 'On Fire',
      desc: '3-day reading streak',
      icon: Flame,
      color: 'text-amber-500',
      earned: streak >= 3,
      progress: Math.min(streak, 3),
    },
    {
      label: 'Listener',
      desc: 'Listen to a book',
      icon: Headphones,
      color: 'text-orange-500',
      earned: library.some((l) => (Number(l.listening_progress) || 0) > 0),
      progress: library.some((l) => (Number(l.listening_progress) || 0) > 0) ? 1 : 0,
    },
    {
      label: 'Bookmarker',
      desc: 'Save 5 bookmarks',
      icon: Bookmark,
      color: 'text-rose-500',
      earned: bookmarkCount >= 5,
      progress: Math.min(bookmarkCount, 5),
    },
  ]

  if (authLoading || !user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-900/20 sepia:bg-brand-50/30 flex items-center justify-center text-brand-500 dark:text-brand-400 sepia:text-brand-600 mx-auto mb-6">
          <TrendingUp className="w-8 h-8" />
        </div>
        <h2 className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2">Log in to view stats</h2>
        <p className="text-warm-gray mb-8 dark:text-cream sepia:text-sepia-text/80">Track your reading progress and achievements.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/login" className="btn-primary">Log in</Link>
          <Link to="/register" className="btn-ghost">Create account</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1 text-gradient-navy underline-gold">Reading Stats</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80">Your reading activity and achievements</p>
        </div>
        <Link to="/library" className="btn-text">Go to library →</Link>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <RotateCw className="w-8 h-8 text-brand-500 dark:text-brand-400 sepia:text-brand-600 animate-spin mb-4" />
          <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 text-sm">Loading your stats...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 mb-12">
            {STATS.map((stat) => (
              <div key={stat.label} className="premium-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}/10 bg-${stat.color.slice(6)}-50 dark:bg-${stat.color.slice(6)}-900/20 sepia:bg-${stat.color.slice(6)}-50/30 ${stat.color}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">{stat.label}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text">{stat.value}</span>
                  <span className="text-warm-gray dark:text-cream sepia:text-sepia-text/80">{stat.trend}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2 premium-card p-6">
              <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-6">Monthly Activity</h2>
              <div className="flex items-end justify-between h-48 gap-2 px-4">
                {Array.from({ length: 12 }).map((_, i) => {
                  const count = readingHistory.filter(
                    (h) => new Date(h.accessed_at).getMonth() === i
                  ).length
                  return (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <div
                        className="w-4 bg-brand-500/60 rounded-t transition-all duration-300 hover:bg-brand-400 dark:bg-brand-400 sepia:bg-brand-600"
                        style={{ height: `${Math.max(20, count * 8)}%` }}
                      />
                      <span className="text-[10px] text-warm-gray dark:text-cream sepia:text-sepia-text/70">
                        {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}
                      </span>
                    </div>
                  )
                })}
              </div>
              <p className="mt-4 text-[11px] text-warm-gray dark:text-cream sepia:text-sepia-text/70 text-center">
                Sessions tracked from your reading history.
              </p>
            </div>

            <div className="premium-card p-6">
              <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-6">Achievements</h2>
              <div className="space-y-3">
                {ACHIEVEMENTS.map((badge) => (
                  <div
                    key={badge.label}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      badge.earned
                        ? 'border-green-200 bg-green-50 dark:border-green-800/30 dark:bg-green-900/20 sepia:border-green-300 sepia:bg-green-50/50'
                        : 'border-ink-200/40 bg-transparent dark:border-ink-800/40 sepia:border-sepia-text/30'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${badge.color}/10 bg-${badge.color.slice(6)}-50 dark:bg-${badge.color.slice(6)}-900/20 sepia:bg-${badge.color.slice(6)}-50/30 ${badge.color}`}>
                      <badge.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm">
                        <span className={`font-medium ${badge.earned ? 'text-charcoal' : 'text-warm-gray'} dark:${badge.earned ? 'text-cream' : 'text-warm-gray'} sepia:${badge.earned ? 'text-sepia-text' : 'text-sepia-text/80'}`}>
                          {badge.label}
                        </span>
                        <span className="text-[10px] text-warm-gray dark:text-cream sepia:text-sepia-text/70">
                          {badge.progress} / 1
                        </span>
                      </div>
                      <p className="text-[11px] text-warm-gray dark:text-cream sepia:text-sepia-text/70">{badge.desc}</p>
                    </div>
                    <div className="w-20 h-1 bg-ink-100 dark:bg-ink-800 sepia:bg-sepia-text/20 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${badge.color} transition-all duration-500`}
                        style={{ width: `${badge.progress * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] text-warm-gray dark:text-cream sepia:text-sepia-text/70 text-center">
                Earn badges by reading and tracking your progress.
              </p>
            </div>
          </div>

          <div className="premium-card p-6">
            <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-6">Recently Read</h2>
            {library.length === 0 ? (
              <p className="text-warm-gray text-center py-8 dark:text-cream sepia:text-sepia-text/80">
                No books in your library yet. Start exploring and add books to your library.
              </p>
            ) : (
              <div className="space-y-3">
                {library.slice(0, 10).map((item) => {
                  const book: any = item.book
                  return (
                    <div key={item.id} className="flex items-center gap-4 p-3 rounded-xl bg-ink-50 dark:bg-ink-700 sepia:bg-sepia-paper/50 border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 hover:bg-ink-100 dark:hover:bg-ink-600 sepia:hover:bg-sepia-text/100 transition-colors">
                      {book?.cover_url ? (
                        <img src={book.cover_url} alt="" className="w-12 h-16 object-cover rounded-xl" />
                      ) : (
                        <div className="w-12 h-16 bg-beige dark:bg-navy/40 sepia:bg-sepia-text/30 rounded-xl flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 text-xs font-serif font-bold">
                          {book?.title?.[0] || '?'}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-charcoal dark:text-cream sepia:text-sepia-text truncate">{book?.title || 'Untitled'}</p>
                        <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 truncate">{book?.author || 'Unknown author'} • {item.status}</p>
                      </div>
                      <span className="text-xs font-medium text-brand-500 dark:text-brand-400 sepia:text-brand-600">
                        {Number(item.reading_progress || 0)}%
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
