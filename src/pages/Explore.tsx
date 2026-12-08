import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { openLibrary } from '@/lib/openLibrary'
import type { Book, SearchFilters } from '@/types'
import { BookCard } from '@/components/books/BookCard'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Search, Filter, ChevronLeft, ChevronRight, List, Grid } from 'lucide-react'
import { FilterPanel } from '@/components/ui/FilterPanel'
import { EmptyState } from '@/components/ui/EmptyState'
import { ebookService, type NormalizedEbook } from '@/services'
import { PremiumCard, StatCard } from '@/components/ui/PremiumCard'
import { BookOpen, Star, Users, Clock, Sparkles, Store } from 'lucide-react'

const LANGUAGES = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'ja', 'zh', 'ar']
const AVAILABILITY = ['all', 'public_domain', 'open_access', 'authorized', 'preview', 'metadata_only']
const SORTS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'title', label: 'Title (A-Z)' },
  { value: 'year', label: 'Publication Year' },
  { value: 'popularity', label: 'Popularity' },
]

export function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get('q') || '',
    author: searchParams.get('author') || undefined,
    subject: searchParams.get('subject') || undefined,
    language: searchParams.get('language') || undefined,
    publish_year: searchParams.get('publish_year') || undefined,
    availability: searchParams.get('availability') || undefined,
    page: parseInt(searchParams.get('page') || '1'),
    limit: 20,
  })
  const [result, setResult] = useState<{ books: Book[]; total: number; page: number; totalPages: number } | null>(null)
  const [loading, setLoading] = useState(false)
  const [openFilter, setOpenFilter] = useState(false)
  const [view, setView] = useState<'grid' | 'list'>('grid')

  // Free ebook sections from ebook service
  const [freeBooks, setFreeBooks] = useState<NormalizedEbook[]>([])
  const [freeBooksLoading, setFreeBooksLoading] = useState(false)
  const [classicBooks, setClassicBooks] = useState<NormalizedEbook[]>([])
  const [recentBooks, setRecentBooks] = useState<NormalizedEbook[]>([])

  const fetchBooks = async () => {
    setLoading(true)
    try {
      const params: SearchFilters = {
        ...filters,
        page: filters.page || 1,
        limit: 20,
      }
      const data = await openLibrary.searchBooks(params as any)
      setResult({
        books: data.books,
        total: data.total,
        page: data.page ?? 1,
        totalPages: data.totalPages ?? 1,
      })
      const sp = new URLSearchParams(searchParams.toString())
      if (params.query) sp.set('q', params.query); else sp.delete('q')
      if (params.author) sp.set('author', params.author); else sp.delete('author')
      if (params.subject) sp.set('subject', params.subject); else sp.delete('subject')
      if (params.language) sp.set('language', params.language); else sp.delete('language')
      if (params.publish_year) sp.set('publish_year', params.publish_year); else sp.delete('publish_year')
      if (params.availability) sp.set('availability', params.availability); else sp.delete('availability')
      sp.set('page', String(params.page))
      setSearchParams(sp)
    } catch {
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  // Load free ebook collections on mount
  useEffect(() => {
    const loadCollections = async () => {
      try {
        setFreeBooksLoading(true)
        // Load trending free books
        const trending = await ebookService.getTrendingBooks(12)
        setFreeBooks(trending)

        // Load classic literature
        const classics = await ebookService.getBooksBySubject('classics', 8)
        setClassicBooks(classics)

        // Load recently added (fiction)
        const recent = await ebookService.getBooksBySubject('fiction', 8)
        setRecentBooks(recent)
      } catch {
        // Silently fail - ebook service is optional enhancement
      } finally {
        setFreeBooksLoading(false)
      }
    }

    loadCollections()
  }, [])

  // Load the main results grid on first visit so the page isn't empty until a
  // filter or search button is pressed.
  useEffect(() => {
    fetchBooks()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const availabilityLabel = (type?: string | null) => {
    switch (type) {
      case 'public_domain': return { label: 'Public Domain', variant: 'success' as const }
      case 'open_access': return { label: 'Open Access', variant: 'info' as const }
      case 'authorized': return { label: 'Authorized', variant: 'brand' as const }
      case 'preview': return { label: 'Preview Only', variant: 'outline' as const }
      default: return { label: 'Metadata Only', variant: 'outline' as const }
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <FilterPanel open={openFilter} onClose={() => setOpenFilter(false)}>
        <div className="space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Filter className="w-5 h-5 text-brand-500" />
            <h3 className="serif font-bold text-charcoal dark:text-cream sepia:text-sepia-text">Filters</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Search</label>
              <input
                className="input-field"
                value={filters.query || ''}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                placeholder="Title, author or subject"
              />
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Author</label>
              <input
                className="input-field"
                value={filters.author || ''}
                onChange={(e) => setFilters({ ...filters, author: e.target.value || undefined })}
                placeholder="Author name"
              />
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Subject / Genre</label>
              <input
                className="input-field"
                value={filters.subject || ''}
                onChange={(e) => setFilters({ ...filters, subject: e.target.value || undefined })}
                placeholder="e.g. mystery, science"
              />
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Language</label>
              <select
                className="input-field"
                value={filters.language || ''}
                onChange={(e) => setFilters({ ...filters, language: e.target.value || undefined })}
              >
                <option value="">Any language</option>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l.toUpperCase()}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Publication Year</label>
              <input
                className="input-field"
                type="number"
                value={filters.publish_year || ''}
                onChange={(e) => setFilters({ ...filters, publish_year: e.target.value || undefined })}
                placeholder="e.g. 1997"
              />
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Availability</label>
              <select
                className="input-field"
                value={filters.availability || 'all'}
                onChange={(e) => setFilters({ ...filters, availability: e.target.value || undefined })}
              >
                {AVAILABILITY.map((a) => (
                  <option key={a} value={a}>{a.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Sort by</label>
              <select
                className="input-field"
                value={filters.query ? 'relevance' : 'relevance'}
                onChange={(e) => setFilters({ ...filters, query: e.target.value || undefined })}
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button onClick={fetchBooks} className="flex-1 btn-primary text-sm py-3">Apply Filters</Button>
              <Button variant="outline" onClick={() => setFilters({ query: '', author: undefined, subject: undefined, language: undefined, publish_year: undefined, availability: undefined, page: 1, limit: 20 })} className="flex-1 btn-ghost text-sm py-3">Clear All</Button>
            </div>
          </div>
        </div>
      </FilterPanel>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-72 hidden lg:block shrink-0">
          <button
            onClick={() => setOpenFilter(true)}
            className="w-full btn-ghost text-sm py-3 mb-6 flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </span>
            <span className="text-[10px] font-semibold text-warm-gray">Edit</span>
          </button>
        </aside>

        <div className="flex-1 min-w-0">
          {/* ── Free Ebook Collections Section ── */}
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1 text-gradient-navy underline-gold">Free Ebook Collections</h2>
                <p className="text-warm-gray text-sm dark:text-cream sepia:text-sepia-text/80">
                  Complete, legally free ebooks you can read right now
                </p>
              </div>
              <Link to="/explore?availability=public_domain" className="btn-text text-sm font-semibold">
                Browse all free books <span className="ml-1">→</span>
              </Link>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: 'All Free Books',
                  subtitle: 'Public domain and open access titles',
                  books: freeBooks,
                  loading: freeBooksLoading,
                  icon: BookOpen,
                },
                {
                  title: 'Classic Literature',
                  subtitle: 'Timeless works of literature',
                  books: classicBooks,
                  loading: false,
                  icon: Star,
                },
                {
                  title: 'Recently Added',
                  subtitle: 'Newly available free ebooks',
                  books: recentBooks,
                  loading: false,
                  icon: Clock,
                },
              ].map((section) => (
                <PremiumCard key={section.title} hover className="p-6 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <section.icon className="w-6 h-6 text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
                      <h3 className="serif font-bold text-lg text-charcoal dark:text-cream sepia:text-sepia-text">{section.title}</h3>
                    </div>
                    <p className="text-xs text-warm-gray dark:text-warm-gray sepia:text-sepia-text/70">{section.books.length} books</p>
                  </div>
                  <p className="text-warm-gray text-sm dark:text-warm-gray sepia:text-sepia-text/70 mb-6 flex-1">
                    {section.subtitle}
                  </p>
                  <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
                    {section.loading
                      ? Array.from({ length: 6 }).map((_, i) => (
                          <Skeleton key={i} className="h-24 w-full" />
                        ))
                      : section.books.map((book) => (
                          <div key={book.source_book_id} className="group cursor-pointer">
                            <div className="aspect-[2/3] rounded-xl overflow-hidden bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 mb-2">
                              {book.cover_url ? (
                                <img
                                  src={book.cover_url}
                                  alt={book.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  loading="lazy"
                                  onError={(e) => { ;(e.target as HTMLImageElement).src = '' }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 text-sm font-serif font-bold">
                                  {book.title.charAt(0)?.toUpperCase() || '?'}
                                </div>
                              )}
                            </div>
                            <h4 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text leading-snug line-clamp-2 group-hover:text-brand-500 dark:group-hover:text-blue-400 transition-colors">
                              {book.title}
                            </h4>
                            <p className="text-warm-gray text-xs dark:text-warm-gray sepia:text-sepia-text/70">{book.author || 'Unknown author'}</p>
                            <div className="mt-2">
                              <Link
                                to={`/ebook/${book.source_provider}/${book.source_book_id}`}
                                className="inline-flex items-center gap-1 text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium text-xs hover:underline transition-colors"
                              >
                                Read <span className="w-3 h-3">→</span>
                              </Link>
                            </div>
                          </div>
                        ))}
                  </div>
                </PremiumCard>
              ))}
            </div>
          </section>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1 text-gradient-navy underline-gold">Explore Books</h1>
              <p className="text-warm-gray text-sm dark:text-cream sepia:text-sepia-text/80">
                {result?.total ?? 0} books found{filters.query ? ` for “${filters.query}”` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView('grid')}
                className={`p-2 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all ${view === 'grid' ? 'text-brand-500 bg-gold-50 underline-gold' : ''} dark:text-warm-gray dark:hover:text-blue-400 dark:hover:bg-brand-500/40 dark:${view === 'grid' ? 'text-blue-400 bg-brand-500/30' : ''} sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-sepia-text/10 sepia:${view === 'grid' ? 'text-brand-600 bg-gold-50/40' : ''}`}
                aria-label="Grid view"
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setView('list')}
                className={`p-2 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all ${view === 'list' ? 'text-brand-500 bg-gold-50 underline-gold' : ''} dark:text-warm-gray dark:hover:text-blue-400 dark:hover:bg-brand-500/40 dark:${view === 'list' ? 'text-blue-400 bg-brand-500/30' : ''} sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-sepia-text/10 sepia:${view === 'list' ? 'text-brand-600 bg-gold-50/40' : ''}`}
                aria-label="List view"
              >
                <List className="w-5 h-5" />
              </button>
              <button
                className="lg:hidden p-2 rounded-xl text-warm-gray hover:bg-gold-50 transition-all dark:text-cream dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:bg-gold-50/40"
                onClick={() => setOpenFilter(true)}
                aria-label="Toggle filters"
              >
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className={`grid gap-5 ${view === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'}`}>
              {Array.from({ length: view === 'grid' ? 8 : 4 }).map((_, i) => (
                <Skeleton key={i} className={view === 'grid' ? 'h-[500px]' : 'h-32'} />
              ))}
            </div>
          ) : result?.books?.length ? (
            <div className={`grid gap-5 ${view === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'}`}>
              {result.books.map((book) => (
                <BookCard key={book.key || book.title} book={book} variant={view} showActions={view === 'grid'} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Search className="w-8 h-8" />}
              title="No books found"
              description="Try adjusting your search or filters to discover more books."
              actionLabel="Clear all filters"
              actionPath="/explore"
            />
          )}

          {result && result.totalPages > 1 && (
            <div className="mt-12 flex items-center justify-between">
              <Button
                variant="outline"
                disabled={result.page <= 1}
                onClick={() => setFilters({ ...filters, page: String(Math.max(1, (result.page || 1) - 1)) })}
              >
                <ChevronLeft className="w-4 h-4 mr-2" /> Previous
              </Button>
              <span className="px-5 py-2.5 rounded-2xl bg-cream dark:bg-cream sepia:bg-sepia-paper/90 text-charcoal dark:text-cream sepia:text-sepia-text/90 text-sm font-medium glow-soft">
                Page {result.page} of {result.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={result.page >= result.totalPages}
                onClick={() => setFilters({ ...filters, page: String((result.page || 1) + 1) })}
              >
                Next <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}