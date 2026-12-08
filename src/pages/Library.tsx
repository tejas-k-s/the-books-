import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { BookCard } from '@/components/books/BookCard'
import { BookOpen, Clock, BookCheck, Save, Headphones, Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ReadingProgress } from '@/components/ui/ReadingProgress'

type Shelf = 'favorites' | 'reading' | 'completed' | 'saved' | 'listening' | 'bookmarks'

const SHELVES: Shelf[] = ['reading', 'favorites', 'completed', 'saved', 'listening', 'bookmarks']
const SHELF_LABELS: Record<Shelf, { label: string; icon: React.ComponentType<{ className?: string }>; empty: string }> = {
  favorites: { label: 'Favorites', icon: Bookmark, empty: 'You haven\'t favorited any books yet.' },
  reading: { label: 'Currently Reading', icon: BookOpen, empty: 'No books currently being read.' },
  completed: { label: 'Completed', icon: BookCheck, empty: 'No completed books yet.' },
  saved: { label: 'Saved for Later', icon: Save, empty: 'Nothing saved for later.' },
  listening: { label: 'Listening History', icon: Headphones, empty: 'No listening history.' },
  bookmarks: { label: 'Bookmarks', icon: Bookmark, empty: 'No bookmarks saved.' },
}

function ShelfIcon({ label }: { label: Shelf }) {
  const Icon = SHELF_LABELS[label].icon
  return <Icon className="w-8 h-8 text-warm-gray dark:text-cream sepia:text-sepia-text/60" />
}

export function Library() {
  const { user, profile, getLibrary, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [library, setLibrary] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [active, setActive] = useState<Shelf>('reading')

  useEffect(() => {
    if (authLoading) return
    if (!user) { navigate('/login'); return }
    load()
  }, [user, authLoading, navigate])

  const load = async () => {
    setLoading(true)
    try {
      const items = await getLibrary()
      setLibrary(items)
    } catch {
      setLibrary([])
    } finally {
      setLoading(false)
    }
  }

  const items = library.filter((i) => {
    const s = i.status
    if (active === 'favorites') return true
    if (active === 'reading') return s === 'reading'
    if (active === 'completed') return s === 'completed'
    if (active === 'saved') return s === 'saved'
    return true
  })

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <EmptyState
          icon={<BookOpen className="w-8 h-8 text-warm-gray dark:text-cream sepia:text-sepia-text/60" />}
          title="Log in to your library"
          description="Save books, track progress, and continue where you left off."
          actionLabel="Log in"
          actionPath="/login"
        />
        <Link to="/register" className="btn-ghost mt-4 inline-block text-sm">Create account</Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1 text-gradient-navy underline-gold">My Library</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80">Your personal collection of books</p>
        </div>
        <Link to="/explore" className="btn-text">Browse books →</Link>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-6 scrollbar-hide mb-8">
          {SHELVES.map((s) => {
            const Icon = SHELF_LABELS[s].icon
            return (
              <button
                key={s}
                onClick={() => setActive(s)}
                className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-xs font-medium transition-all border ${
                  active === s
                    ? 'bg-brand-500 text-cream border-brand-500 font-semibold shadow-sm glow-gold'
                    : 'bg-ivory border-ink-200/40 text-warm-gray hover:text-brand-500 hover:bg-gold-50 dark:bg-navy dark:border-ink-800 dark:text-warm-gray dark:hover:text-blue-400 dark:hover:bg-brand-500/40 sepia:bg-sepia-paper/50 sepia:border-sepia-text/40 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {SHELF_LABELS[s].label}
              </button>
            )
          })}
      </div>

      <div>
        {loading ? (
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[500px]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ShelfIcon label={active} />}
            title={SHELF_LABELS[active].label}
            description={SHELF_LABELS[active].empty}
            actionLabel="Browse books"
            actionPath="/explore"
          />
        ) : (
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => {
              const book: any = item.book
              const progress = Number(item.reading_progress || 0)
              return (
                <div key={item.id || item.book_id} className="premium-card group flex flex-col glow-soft hover:glow-blue transition-shadow duration-300">
                  <div className="relative aspect-[2/3] overflow-hidden bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20">
                    <Link to={`/books/${book.key || book.external_book_id || book.id}`} className="block h-full">
                      {book?.cover_url ? (
                        <img
                          src={book.cover_url}
                          alt={book.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                          onError={(e) => { ;(e.target as HTMLImageElement).src = null }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 text-xl font-serif font-bold">
                          {book?.title?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                      )}
                      {progress > 0 && (
                        <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-brand-500 text-[10px] font-semibold text-cream shadow-lg">
                          <span className="w-1.5 h-1.5 rounded-full bg-cream opacity-80" />
                          <span>{progress}%</span>
                        </div>
                      )}
                    </Link>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <Link to={`/books/${book.key || book.external_book_id || book.id}`} className="block">
                      <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text leading-snug mb-1 line-clamp-2 group-hover:text-brand-500 dark:group-hover:text-blue-400 sepia:group-hover:text-brand-600 transition-colors underline-gold">
                        {book?.title || 'Untitled'}
                      </h3>
                      <p className="text-warm-gray text-sm dark:text-cream sepia:text-sepia-text/80">{book?.author || 'Unknown author'}</p>
                    </Link>
                    <ReadingProgress current={progress} total={100} label="Reading progress" className="mt-3" />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
