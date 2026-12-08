import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, ExternalLink, Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { gutenbergService } from '@/services'
import type { NormalizedEbook } from '@/services'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { isBookProxyConfigured } from '@/lib/bookProxy'

const LANGUAGES = [
  { value: '', label: 'Any language' },
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'es', label: 'Spanish' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
]

const PAGE_SIZE = 32 // Gutendex page size

/**
 * Browsable catalogue of public-domain books that can be read right here.
 * Backed by Project Gutenberg via Gutendex, proxied through /api/proxy (dev)
 * or the book-file edge function (production).
 */
export function FreeLibrary() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const initialLanguage = searchParams.get('language') || ''
  const initialPage = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)

  const [input, setInput] = useState(initialQuery)
  const [query, setQuery] = useState(initialQuery)
  const [language, setLanguage] = useState(initialLanguage)
  const [page, setPage] = useState(initialPage)

  const [books, setBooks] = useState<NormalizedEbook[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const totalPagesSafe = useMemo(() => Math.max(1, totalPages), [totalPages])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await gutenbergService.searchBooks(query, {
          page,
          language: language || undefined,
          limit: PAGE_SIZE,
        })
        if (cancelled) return
        setBooks(result.books)
        setTotal(result.total)
        setTotalPages(result.totalPages)
      } catch (err: any) {
        if (cancelled) return
        setBooks([])
        setTotal(0)
        setTotalPages(0)
        setError(err?.message || 'Could not load books')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [query, language, page])

  // Keep the URL shareable.
  useEffect(() => {
    const sp = new URLSearchParams()
    if (query) sp.set('q', query)
    if (language) sp.set('language', language)
    if (page > 1) sp.set('page', String(page))
    setSearchParams(sp, { replace: true })
  }, [query, language, page, setSearchParams])

  const submitSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    setPage(1)
    setQuery(input.trim())
  }

  const goToPage = (next: number) => {
    setPage(Math.min(Math.max(1, next), totalPagesSafe))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="serif font-bold text-4xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 text-gradient-navy underline-gold">
          Free Library
        </h1>
        <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80">
          {loading ? 'Loading public-domain books…' : `${total.toLocaleString()} public-domain books you can read right now`}
        </p>
      </div>

      <form onSubmit={submitSearch} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-warm-gray absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search by title or author — e.g. Sherlock, Austen, Dracula"
            className="input-field w-full pl-12 py-3"
          />
        </div>
        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value)
            setPage(1)
          }}
          className="input-field sm:w-48 py-3"
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
        <Button type="submit" className="btn-primary px-6 py-3">Search</Button>
      </form>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 dark:border-red-800/40 dark:bg-red-900/20 sepia:bg-red-100/40 p-6 text-sm text-red-700 dark:text-red-300 sepia:text-red-800">
          <p className="font-semibold mb-1">Could not load books</p>
          <p>{error}</p>
          {!isBookProxyConfigured() && (
            <p className="mt-2">
              The book proxy is not configured. Restart the dev server with the new
              <code className="mx-1 px-1 rounded bg-ink-200/50 text-charcoal dark:bg-ink-700 dark:text-cream">vite.config.js</code>
              proxy, or set <code className="px-1 rounded bg-ink-200/50 text-charcoal dark:bg-ink-700 dark:text-cream">VITE_BOOK_PROXY_URL</code>.
            </p>
          )}
        </div>
      ) : loading ? (
        <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-[360px]" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-8 h-8" />}
          title="No books found"
          description="Try a different title or author, or clear the search."
          actionLabel="Clear search"
          actionPath="/free"
        />
      ) : (
        <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {books.map((book) => (
            <article
              key={book.source_book_id}
              className="premium-card group flex flex-col overflow-hidden glow-soft hover:glow-blue transition-shadow duration-300"
            >
              <Link
                to={`/ebook/gutenberg/${book.source_book_id}`}
                className="relative block aspect-[2/3] overflow-hidden bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20"
              >
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-charcoal dark:text-cream sepia:text-sepia-text/60 text-3xl font-serif font-bold">
                    {book.title.charAt(0)?.toUpperCase() || '?'}
                  </div>
                )}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-500/95 text-[10px] font-semibold text-cream uppercase tracking-wide">
                  {book.ebook_format}
                </span>
              </Link>

              <div className="p-4 flex-1 flex flex-col">
                <Link
                  to={`/ebook/gutenberg/${book.source_book_id}`}
                  className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text leading-snug line-clamp-2 group-hover:text-brand-500 dark:group-hover:text-blue-400 transition-colors"
                >
                  {book.title}
                </Link>
                <p className="text-warm-gray dark:text-warm-gray sepia:text-sepia-text/70 text-xs mt-1 line-clamp-1">
                  {book.author || 'Unknown author'}
                </p>
                <p className="text-warm-gray dark:text-warm-gray sepia:text-sepia-text/60 text-[11px] mt-0.5 line-clamp-1">
                  {book.subjects?.[0] || ''}
                </p>

                <div className="mt-auto pt-3 flex items-center gap-2">
                  <Link
                    to={`/ebook/gutenberg/${book.source_book_id}`}
                    className="flex-1 btn-ghost text-xs py-2 inline-flex items-center justify-center gap-1"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Read
                  </Link>
                  <a
                    href={book.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 dark:hover:bg-brand-500/30 transition-colors"
                    aria-label="Open on Project Gutenberg"
                    title="Open on Project Gutenberg"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-between">
          <Button variant="outline" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            <ChevronLeft className="w-4 h-4 mr-2" /> Previous
          </Button>
          <span className="px-5 py-2.5 rounded-2xl bg-cream dark:bg-navy/50 sepia:bg-sepia-paper text-charcoal dark:text-cream sepia:text-sepia-text text-sm font-medium">
            Page {page} of {totalPagesSafe.toLocaleString()}
          </span>
          <Button variant="outline" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
            Next <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}

      {loading && (
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading catalogue…
        </div>
      )}
    </div>
  )
}
