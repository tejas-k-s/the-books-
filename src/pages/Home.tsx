import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { openLibrary, type Book } from '@/lib/openLibrary'
import { BookCard } from '@/components/books/BookCard'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SearchBar } from '@/components/ui/SearchBar'
import { PremiumCard, StatCard } from '@/components/ui/PremiumCard'
import {
  BookOpen,
  Headphones,
  Quote,
  TrendingUp,
  Star,
  Clock,
  Users,
  Sparkles,
  Book as BookIcon,
  User,
  Store,
  ArrowRight,
} from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { useToast } from '@/components/ui/Toast'

const SECTIONS: { query: string; label: string; subtitle: string; icon: React.ComponentType<any> }[] = [
  { query: 'fiction', label: 'Fiction & Literature', subtitle: 'Timeless stories and modern classics', icon: BookOpen },
  { query: 'fantasy', label: 'Fantasy & Adventure', subtitle: 'Other worlds, magic, and epic journeys', icon: Star },
  { query: 'mystery', label: 'Mystery & Thriller', subtitle: 'Suspense, secrets, and unexpected twists', icon: BookOpen },
  { query: 'science fiction', label: 'Science Fiction', subtitle: 'Future technologies and speculative worlds', icon: TrendingUp },
  { query: 'romance', label: 'Romance', subtitle: 'Love stories that touch the heart', icon: Star },
  { query: 'biography', label: 'Biography & Memoir', subtitle: 'Real lives, extraordinary stories', icon: User },
  { query: 'history', label: 'History', subtitle: 'The past that shaped our present', icon: Clock },
  { query: 'philosophy', label: 'Philosophy', subtitle: 'Ideas that challenge and inspire', icon: Sparkles },
  { query: 'business', label: 'Business & Finance', subtitle: 'Leadership, markets, and success', icon: Store },
  { query: 'technology', label: 'Technology', subtitle: 'Innovation and the digital age', icon: BookIcon },
  { query: 'education', label: 'Education', subtitle: 'Knowledge for lifelong learning', icon: Users },
]

function GenreCard({ genre }: { genre: typeof SECTIONS[number] }) {
  const Icon = genre.icon
  return (
    <Link
      key={genre.label}
      to="/explore"
      className="group relative block rounded-3xl overflow-hidden border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/50 sepia:bg-sepia-paper/50 hover:border-brand-500/50 dark:hover:border-brand-400/50 transition-all duration-300 glow-soft hover:glow-gold hover:-translate-y-2"
    >
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-navy-800/20 dark:from-transparent dark:to-navy-700/60 group-hover:from-navy-900/40 group-hover:to-transparent transition-all" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className="w-10 h-10 text-brand-500 dark:text-brand-400 sepia:text-brand-600 group-hover:scale-110 transition-transform duration-300" />
        </div>
      </div>
      <div className="p-6">
        <h3 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">
          {genre.label}
        </h3>
        <p className="text-warm-gray text-sm dark:text-warm-gray sepia:text-sepia-text/70 leading-relaxed">
          {genre.subtitle}
        </p>
      </div>
    </Link>
  )
}

export function Home() {
  const [query, setQuery] = useState('')
  const [debounced] = useDebounce(query, 300)
  const [featured, setFeatured] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)
  const [sections, setSections] = useState<{ label: string; subtitle: string; books: Book[]; loading: boolean }[]>([])
  const location = useLocation()
  const { toast } = useToast()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!debounced.trim()) return
    window.location.href = `/search?q=${encodeURIComponent(debounced.trim())}`
  }

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const [feat] = await Promise.all([
          openLibrary.searchBooks({ query: 'fiction', limit: '8' }),
        ])
        setFeatured(feat.books)
        await loadSections()
      } catch {
        setFeatured([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function loadSections() {
    const loaded = await Promise.all(
      SECTIONS.map(async (s) => {
        try {
          const r = await openLibrary.searchBooks({ query: s.query, limit: '6' })
          return { label: s.label, subtitle: s.subtitle, books: r.books, loading: false }
        } catch {
          return { label: s.label, subtitle: s.subtitle, books: [], loading: false }
        }
      }),
    )
    setSections(loaded)
  }

  const isHome = location.pathname === '/'

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── CINEMATIC HERO ── */}
      {isHome && (
        <section className="relative overflow-hidden h-screen min-h-[800px] flex items-center justify-center bg-navy-800 dark:bg-navy-900 sepia:bg-navy-900 text-white" aria-label="Hero">
          {/* Background atmosphere: deep radial glows */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[1200px] rounded-full bg-blue-900/20 blur-[120px] -translate-y-1/2 animate-pulse-slow" aria-hidden="true" />
            <div className="absolute bottom-0 right-1/2 -translate-x-1/2 w-[1000px] h-[1000px] rounded-full bg-navy-600/30 blur-[100px] translate-y-1/2 animate-pulse-slow" aria-hidden="true" style={{ animationDelay: '2s' }} />
            <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-[80px] animate-pulse-slow" aria-hidden="true" style={{ animationDelay: '4s' }} />
          </div>

          {/* Floating book covers at different depths */}
          <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden="true">
            <FloatingCover
              src="https://covers.openlibrary.org/b/id/8323362-M.jpg"
              x="10%" y="30%" scale={0.5} delay={0} duration={14}
            />
            <FloatingCover
              src="https://covers.openlibrary.org/b/id/8323363-M.jpg"
              x="75%" y="20%" scale={0.4} delay={3} duration={18}
            />
            <FloatingCover
              src="https://covers.openlibrary.org/b/id/8323364-M.jpg"
              x="20%" y="60%" scale={0.35} delay={6} duration={16}
            />
            <FloatingCover
              src="https://covers.openlibrary.org/b/id/8323365-M.jpg"
              x="85%" y="55%" scale={0.45} delay={2} duration={20}
            />
            <FloatingCover
              src="https://covers.openlibrary.org/b/id/8323366-M.jpg"
              x="50%" y="70%" scale={0.3} delay={8} duration={15}
            />
          </div>

          {/* Official logo — top-center of hero */}
          <div className="relative z-20 flex flex-col items-center justify-center text-center px-4">
            <div className="relative inline-block mb-10 md:mb-16">
              {/* White backdrop for the logo on dark hero background */}
              <div className="relative bg-white dark:bg-white sepia:bg-white rounded-2xl p-6 md:p-8 shadow-[0_0_40px_rgba(0,0,0,0.30)]">
                <img
                  src="/logo1.png"
                  alt="THE BOOKS"
                  className="w-auto h-auto object-contain drop-shadow-none"
                  style={{
                    maxWidth: '380px',
                    width: '100%',
                    height: 'auto',
                  }}
                />
              </div>
            </div>

            <div className="max-w-3xl">
              <span className="inline-block px-5 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm text-[11px] font-semibold tracking-widest text-white/70 uppercase mb-8 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                YOUR NEXT WORLD BEGINS HERE
              </span>
              <h1 className="font-display font-bold text-white leading-tight mb-6 text-5xl md:text-7xl lg:text-8xl tracking-tight animate-fade-up" style={{ animationDelay: '0.4s' }}>
                THE BOOKS
              </h1>
              <p className="text-xl md:text-2xl text-white/90 leading-relaxed mb-10 max-w-2xl mx-auto animate-fade-up font-serif italic" style={{ animationDelay: '0.6s' }}>
                ESCAPE REALITY. ENTER INFINITY.
              </p>
              <p className="text-white/60 text-base md:text-lg leading-relaxed mb-12 max-w-lg mx-auto animate-fade-up" style={{ animationDelay: '0.8s' }}>
                Every page is a portal. Every story, another universe. Your next world is waiting.
              </p>
              <div className="flex flex-col sm:flex-row gap-5 justify-center items-center animate-fade-up" style={{ animationDelay: '1s' }}>
                <Link
                  to="/explore"
                  className="btn-primary btn-glow px-10 py-4 text-base font-semibold tracking-wide flex items-center gap-3 hover:-translate-y-1"
                >
                  EXPLORE THE LIBRARY <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl border border-white/20 bg-white/5 text-white font-semibold text-base tracking-wide hover:bg-white/10 hover:-translate-y-1 transition-all duration-300 backdrop-blur-sm"
                >
                  DISCOVER YOUR NEXT WORLD
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── HOMEPAGE CONTENT (only on home route) ── */}
      {isHome && (
        <>
          {/* A. Enter the World of Stories */}
          <section className="py-24 px-4 sm:px-6 lg:px-8 bg-navy-800 dark:bg-navy-900 sepia:bg-navy-900 text-white overflow-hidden">
            <div className="max-w-7xl mx-auto relative z-10">
              <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div>
                  <span className="inline-block px-4 py-1.5 rounded-full border border-brand-500/30 text-[11px] font-semibold text-brand-400 uppercase tracking-wider mb-6 animate-fade-up">
                    Enter the World of Stories
                  </span>
                  <h2 className="font-display font-bold text-4xl md:text-5xl text-white leading-tight mb-8 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                    A library without borders
                  </h2>
                  <p className="text-white/70 text-lg leading-relaxed mb-10 max-w-lg animate-fade-up" style={{ animationDelay: '0.4s' }}>
                    THE BOOKS is a premium digital reading platform where every story opens a doorway
                    to another universe. Discover books across genres, read legally accessible full-text
                    titles online, listen via browser text-to-speech, and understand books through
                    editorially prepared summaries — all in one immersive experience.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 animate-fade-up" style={{ animationDelay: '0.6s' }}>
                    <StatCard title="Genres" value="40+" icon={Star} color="text-brand-400" />
                    <StatCard title="Free Books" value="3,000+" icon={BookOpen} color="text-brand-400" />
                    <StatCard title="Authors" value="2,500+" icon={User} color="text-brand-400" />
                  </div>
                </div>
                <div className="relative animate-fade-up" style={{ animationDelay: '0.8s' }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-navy-600/40 via-transparent to-navy-800/80 rounded-3xl" />
                  <img
                    src="https://covers.openlibrary.org/b/id/8323362-L.jpg"
                    alt="Open book atmosphere"
                    className="w-full h-[400px] object-cover rounded-3xl opacity-90 border border-white/10 shadow-2xl"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* B. Explore Infinite Genres */}
          <section className="py-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <SectionHeader
                title="Explore Infinite Genres"
                subtitle="Step into any world that calls to you"
                actionLabel="Browse all categories"
                actionPath="/categories"
              />
              <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {SECTIONS.map((genre) => (
                  <GenreCard key={genre.label} genre={genre} />
                ))}
              </div>
            </div>
          </section>

          {/* C. Discover Your Next Favourite Book */}
          <section className="py-24 px-4 sm:px-6 lg:px-8 bg-ink-50 dark:bg-navy-900 sepia:bg-sepia-bg">
            <div className="max-w-7xl mx-auto">
              <SectionHeader
                title="Discover Your Next Favourite Book"
                subtitle="Featured, trending, and editor's picks"
                actionLabel="Explore all books"
                actionPath="/explore"
              />

              {/* Tab-like filter for featured/trending/popular */}
              <div className="flex flex-wrap gap-2 mb-12">
                {['Featured', 'Trending', 'Popular', "Recently Added", "Editor's Picks"].map((tab, i) => (
                  <button
                    key={tab}
                    onClick={() => toast(tab, 'Coming soon to this view', 'info')}
                    className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      i === 0
                        ? 'bg-brand-500 text-cream shadow-lg shadow-brand-500/30'
                        : 'bg-transparent text-warm-gray hover:text-brand-500 dark:text-warm-gray dark:hover:text-brand-400 border border-ink-200/40 dark:border-ink-700 hover:bg-ink-100 dark:hover:bg-ink-800/50'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
                {loading
                  ? Array.from({ length: 8 }).map((_, i) => (
                      <Skeleton key={i} className="h-[520px]" />
                    ))
                  : featured.map((book) => (
                      <BookCard key={book.key || book.title} book={book} showActions={false} />
                    ))}
              </div>
            </div>
          </section>

          {/* D. Meet the Authors */}
          <section className="py-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <SectionHeader
                title="Meet the Authors"
                subtitle="Discover the voices behind the stories"
                actionLabel="Browse all authors"
                actionPath="/authors"
              />
              <div className="grid gap-8 md:grid-cols-3 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <PremiumCard key={i} hover className="p-6 flex flex-col">
                    <div className="w-16 h-16 rounded-full bg-brand-500/10 flex items-center justify-center text-brand-500 dark:text-brand-400 sepia:text-brand-600 mb-6 shrink-0">
                      <BookOpen className="w-8 h-8" />
                    </div>
                    <h3 className="serif font-bold text-lg text-charcoal dark:text-cream sepia:text-sepia-text mb-2">Author Name {i}</h3>
                    <p className="text-warm-gray text-sm dark:text-warm-gray sepia:text-sepia-text/70 leading-relaxed mb-6 flex-1">
                      Acclaimed writer with works across multiple genres. Discover their books on THE BOOKS.
                    </p>
                    <Link
                      to="/authors"
                      className="inline-flex items-center gap-2 text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium text-sm hover:underline transition-colors"
                    >
                      View storefront <ArrowRight className="w-4 h-4" />
                    </Link>
                  </PremiumCard>
                ))}
              </div>
            </div>
          </section>

          {/* E. Read. Listen. Experience. */}
          <section className="py-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <SectionHeader
                title="Read. Listen. Experience."
                subtitle="Books in every format that fits your life"
              />
              <div className="grid gap-8 md:grid-cols-3">
                <PremiumCard hover className="p-8">
                  <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 dark:text-brand-400 sepia:text-brand-600 mb-6 shrink-0">
                    <BookOpen className="w-7 h-7" />
                  </div>
                  <h3 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-4">Read Online</h3>
                  <p className="text-warm-gray dark:text-warm-gray sepia:text-sepia-text/70 leading-relaxed mb-6">
                    Customizable e-reader with adjustable fonts, line spacing, width, and dark/light/sepia themes.
                  </p>
                  <Link to="/explore" className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium text-sm hover:underline transition-colors">
                    Start reading <ArrowRight className="w-4 h-4" />
                  </Link>
                </PremiumCard>
                <PremiumCard hover className="p-8">
                  <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 dark:text-brand-400 sepia:text-brand-600 mb-6 shrink-0">
                    <Headphones className="w-7 h-7" />
                  </div>
                  <h3 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-4">Listen with TTS</h3>
                  <p className="text-warm-gray dark:text-warm-gray sepia:text-sepia-text/70 leading-relaxed mb-6">
                    Browser-based text-to-speech with speed control, voice selection, and paragraph navigation.
                  </p>
                  <Link to="/explore" className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium text-sm hover:underline transition-colors">
                    Start listening <ArrowRight className="w-4 h-4" />
                  </Link>
                </PremiumCard>
                <PremiumCard hover className="p-8">
                  <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 dark:text-brand-400 sepia:text-brand-600 mb-6 shrink-0">
                    <Quote className="w-7 h-7" />
                  </div>
                  <h3 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-4">Quick Summaries</h3>
                  <p className="text-warm-gray dark:text-warm-gray sepia:text-sepia-text/70 leading-relaxed mb-6">
                    Editorially prepared summaries in 30-second, 2-minute, and 5-minute formats.
                  </p>
                  <Link to="/explore" className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium text-sm hover:underline transition-colors">
                    Explore summaries <ArrowRight className="w-4 h-4" />
                  </Link>
                </PremiumCard>
              </div>
            </div>
          </section>

          {/* F. Your Personal Library */}
          <section className="py-24 px-4 sm:px-6 lg:px-8 bg-navy-800 dark:bg-navy-900 sepia:bg-navy-900 text-white">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div className="animate-fade-up">
                  <span className="inline-block px-4 py-1.5 rounded-full border border-brand-500/30 text-[11px] font-semibold text-brand-400 uppercase tracking-wider mb-6">
                    Your Personal Library
                  </span>
                  <h2 className="font-display font-bold text-4xl md:text-5xl text-white leading-tight mb-8">
                    Your books, your way
                  </h2>
                  <p className="text-white/70 text-lg leading-relaxed mb-10 max-w-lg">
                    Save books to your library, track reading progress, bookmark pages, and organize
                    your reading experience across all your devices.
                  </p>
                  <Link to="/library" className="inline-flex items-center gap-3 text-brand-400 font-medium text-sm hover:text-white transition-colors">
                    Go to My Library <ArrowRight className="w-4 h-4 text-brand-400" />
                  </Link>
                </div>
                <div className="relative animate-fade-up" style={{ animationDelay: '0.4s' }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-navy-600/40 via-transparent to-navy-800/80 rounded-3xl" />
                  <img
                    src="https://covers.openlibrary.org/b/id/8323363-L.jpg"
                    alt="Library atmosphere"
                    className="w-full h-[400px] object-cover rounded-3xl opacity-90 border border-white/10 shadow-2xl"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ── SEARCH BAR (shows on all routes except home hero) ── */}
      {!isHome && (
        <section className="px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-xl mx-auto">
            <SearchBar
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onSubmit={handleSearch}
              placeholder="Search books, authors, subjects..."
              className="w-full"
            />
          </div>
        </section>
      )}
    </div>
  )
}

/* ── Floating book cover component ── */
function FloatingCover({
  src,
  x,
  y,
  scale,
  delay,
  duration,
}: {
  src: string
  x: string
  y: string
  scale: number
  delay: number
  duration: number
}) {
  return (
    <img
      src={src}
      alt=""
      className="absolute rounded-lg shadow-2xl object-cover opacity-60 grayscale-30 hover:grayscale-0 transition-all duration-500"
      style={{
        left: x,
        top: y,
        transform: `scale(${scale})`,
        animation: `floatBook ${duration}s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        width: '120px',
        height: '180px',
      }}
      loading="lazy"
      aria-hidden="true"
    />
  )
}