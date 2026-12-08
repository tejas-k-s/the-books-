import { useState, useEffect } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { openLibrary, type Book } from '@/lib/openLibrary'
import { BookCard } from '@/components/books/BookCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDebounce } from '@/hooks/useDebounce'
import { Search, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [result, setResult] = useState<{ books: Book[]; total: number } | null>(null)
  const [loading, setLoading] = useState(false)
  const debounced = useDebounce(query, 300)

  useEffect(() => {
    if (!debounced.trim()) {
      setSuggestions([])
      setResult(null)
      return
    }
    const timer = setTimeout(async () => {
      try {
        const data = await openLibrary.searchBooks({ query: debounced, limit: '10' })
        setSuggestions(data.books.map((b) => b.title).slice(0, 6))
        setResult({ books: data.books, total: data.total })
      } catch {
        setSuggestions([])
        setResult(null)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [debounced])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const selectSuggestion = (s: string) => {
    setQuery(s)
    navigate(`/search?q=${encodeURIComponent(s)}`)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-8">
        <Link to="/" className="text-warm-gray hover:text-brand-500 transition-colors dark:text-cream dark:hover:text-blue-400 sepia:text-sepia-text/70 sepia:hover:text-brand-600 text-sm">
          <BookOpen className="w-4 h-4 mr-2" /> Back to home
        </Link>
      </div>
      <form onSubmit={handleSubmit} className="flex gap-3 mb-10">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-gray" />
          <input
            className="w-full pl-11 pr-4 py-4 rounded-2xl bg-cream border border-ink-200/40 text-charcoal placeholder-warm-gray focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-400 transition-all dark:bg-navy dark:border-ink-800 dark:text-cream dark:placeholder-warm-gray sepia:bg-sepia-paper sepia:border-sepia-text/40 sepia:text-sepia-text sepia:placeholder-sepia-text/60"
            placeholder="Search books, authors, subjects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-warm-gray hover:text-brand-500 transition-colors dark:text-cream dark:hover:text-blue-400 sepia:text-sepia-text/70 sepia:hover:text-brand-600">
            <Search className="w-5 h-5" />
          </button>
        </div>
      </form>

      {debounced.trim() && suggestions.length > 0 && !loading && (
        <div className="mb-8 p-4 rounded-xl bg-ink-50 dark:bg-ink-700 sepia:bg-sepia-paper/50 border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
          <p className="text-[10px] text-warm-gray uppercase tracking-wider font-semibold mb-3 dark:text-cream sepia:text-sepia-text/80">Suggestions</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => selectSuggestion(s)}
                className="px-3 py-1.5 rounded-xl text-xs text-charcoal hover:text-brand-500 hover:bg-gold-50 transition-colors border border-ink-200/40 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/40 dark:border-ink-800/40 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40 sepia:border-sepia-text/30"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        {loading ? (
          <div className={`grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-[500px]" />
            ))}
          </div>
        ) : result ? (
          <>
            <div className="mb-6">
            <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">
              Results for “{query}” ({result.total})
            </h2>
            </div>
            <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {result.books.map((book) => (
                <BookCard key={book.key || book.title} book={book} />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="w-16 h-16 text-warm-gray dark:text-cream sepia:text-sepia-text/80 mb-5" />
            <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">
              {query ? `No results for “${query}”` : 'Search for a book'}
            </h3>
            <p className="text-warm-gray text-sm mb-6 dark:text-cream sepia:text-sepia-text/80">
              Try a different title, author, or subject.
            </p>
            {query && (
              <Button variant="outline" onClick={() => setQuery('')} className="text-sm py-2.5">
                Clear search
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
