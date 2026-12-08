import { Link } from 'react-router-dom'
import { BookCard } from '@/components/books/BookCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { Book, BookOpen, Scroll, User, Sparkles } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'

const CATEGORIES: { label: string; subject: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { label: 'Fiction', subject: 'fiction', icon: BookOpen, color: 'text-brand-500' },
  { label: 'Science Fiction', subject: 'science fiction', icon: Scroll, color: 'text-indigo-500' },
  { label: 'Mystery & Thriller', subject: 'mystery', icon: Scroll, color: 'text-amber-500' },
  { label: 'Romance', subject: 'romance', icon: Scroll, color: 'text-rose-500' },
  { label: 'Fantasy', subject: 'fantasy', icon: Scroll, color: 'text-violet-500' },
  { label: 'Non-Fiction', subject: 'non-fiction', icon: Book, color: 'text-emerald-500' },
  { label: 'History', subject: 'history', icon: Scroll, color: 'text-cyan-500' },
  { label: 'Biography', subject: 'biography', icon: User, color: 'text-orange-500' },
  { label: 'Business & Finance', subject: 'business', icon: Scroll, color: 'text-indigo-600' },
  { label: 'Self-Help', subject: 'self-help', icon: Scroll, color: 'text-emerald-600' },
  { label: 'Psychology', subject: 'psychology', icon: Scroll, color: 'text-cyan-600' },
  { label: 'Philosophy', subject: 'philosophy', icon: Scroll, color: 'text-violet-600' },
  { label: 'Computer Science', subject: 'computer science', icon: Scroll, color: 'text-brand-600' },
  { label: 'Artificial Intelligence', subject: 'artificial intelligence', icon: Scroll, color: 'text-cyan-500' },
  { label: 'Data Science', subject: 'data science', icon: Scroll, color: 'text-indigo-500' },
  { label: 'Mathematics', subject: 'mathematics', icon: Scroll, color: 'text-amber-600' },
  { label: 'Poetry', subject: 'poetry', icon: Scroll, color: 'text-rose-600' },
  { label: 'Adventure', subject: 'adventure', icon: Scroll, color: 'text-orange-500' },
]

export function Categories() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1 text-gradient-navy underline-gold">Explore Categories</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80">Discover books by genre and subject</p>
        </div>
        <Link to="/explore" className="btn-text">Browse all books →</Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-16">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.label}
            to={`/explore?subject=${encodeURIComponent(cat.subject)}`}
            className="group relative flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all duration-300 hover:border-brand-500/50 hover:shadow-xl shadow-sm cursor-pointer"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300 bg-cream dark:bg-ink-800 sepia:bg-sepia-paper shadow-sm group-hover:shadow-md border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30`}>
              <cat.icon className={`w-6 h-6 ${cat.color}`} />
            </div>
            <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text group-hover:text-brand-500 dark:group-hover:text-blue-400 sepia:group-hover:text-brand-600 transition-colors underline-gold">
              {cat.label}
            </h3>
          </Link>
        ))}
      </div>

      <div className="mt-16">
        <SectionHeader
          title="Popular in each category"
          subtitle="Curated selections from our catalog"
          actionLabel="Browse all"
          actionPath="/explore"
        />
        <div className={`grid gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`}>
          {CATEGORIES.slice(0, 8).map((_, i) => (
            <Skeleton key={i} className="h-[500px]" />
          ))}
        </div>
      </div>
    </div>
  )
}
