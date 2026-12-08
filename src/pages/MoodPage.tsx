import { useState } from 'react'
import { Link } from 'react-router-dom'
import { openLibrary } from '@/lib/openLibrary'
import { BookCard } from '@/components/books/BookCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { Flame, Brain, Moon, Heart, Zap, Sparkles, Target, Compass } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'

type MoodId = 'motivated' | 'curious' | 'relaxed' | 'stressed' | 'bored' | 'inspired' | 'focused' | 'adventurous'

const MOODS: Record<MoodId, { label: string; emoji: string; description: string; subjects: string[]; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  motivated: { label: 'Motivated', emoji: '🔥', description: 'Books that drive action and ambition.', subjects: ['self-help', 'business', 'productivity'], icon: Flame, color: 'text-orange-500' },
  curious: { label: 'Curious', emoji: '🧠', description: 'Explore new ideas and subjects.', subjects: ['science', 'philosophy', 'history'], icon: Brain, color: 'text-indigo-500' },
  relaxed: { label: 'Relaxed', emoji: '🌙', description: 'Calm, gentle reads to unwind.', subjects: ['poetry', 'literature', 'essays'], icon: Moon, color: 'text-indigo-600' },
  stressed: { label: 'Stressed', emoji: '🌿', description: 'Soothing books for peace of mind.', subjects: ['mindfulness', 'psychology', 'self-help'], icon: Heart, color: 'text-emerald-500' },
  bored: { label: 'Bored', emoji: '⚡', description: 'Fast-paced, gripping stories.', subjects: ['thriller', 'mystery', 'adventure'], icon: Zap, color: 'text-amber-500' },
  inspired: { label: 'Inspired', emoji: '✨', description: 'Uplifting and hopeful stories.', subjects: ['biography', 'inspirational', 'classics'], icon: Sparkles, color: 'text-violet-500' },
  focused: { label: 'Focused', emoji: '🎯', description: 'Deep work and learning.', subjects: ['computer science', 'programming', 'mathematics'], icon: Target, color: 'text-red-500' },
  adventurous: { label: 'Adventurous', emoji: '🗺️', description: 'Journeys to new worlds.', subjects: ['fantasy', 'science fiction', 'adventure'], icon: Compass, color: 'text-cyan-500' },
}

export function MoodPage() {
  const [activeMood, setActiveMood] = useState<MoodId | null>(null)
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const selectMood = async (mood: MoodId) => {
    setActiveMood(mood)
    setLoading(true)
    try {
      const subjects = MOODS[mood].subjects
      const subject = subjects[Math.floor(Math.random() * subjects.length)]
      const data = await openLibrary.searchBooks({ query: subject, limit: '8' })
      setRecommendations(data.books)
    } catch {
      setRecommendations([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gold-50 border border-gold-200 text-[11px] font-semibold text-navy uppercase tracking-wider mb-6 dark:bg-gold-900/20 dark:border-gold-700 dark:text-cream sepia:bg-gold-50/30 sepia:border-gold-300 sepia:text-sepia-text glow-gold">
          Mood-based discovery
        </div>
        <h1 className="serif font-bold text-4xl text-charcoal dark:text-cream sepia:text-sepia-text mb-3 text-gradient-navy underline-gold">What&rsquo;s your reading mood?</h1>
        <p className="text-charcoal text-lg dark:text-cream sepia:text-sepia-text/80 max-w-2xl mx-auto">
          Select how you&rsquo;re feeling and we&rsquo;ll recommend books to match your mood.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-14">
        {Object.entries(MOODS).map(([id, mood]) => (
          <button
            key={id}
            onClick={() => selectMood(id as MoodId)}
            className={`group relative flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all duration-300 ${
              activeMood === id
                ? `bg-${mood.color.slice(5)}-50 border-${mood.color.slice(5)}-200 text-${mood.color.slice(5)}-600 dark:bg-${mood.color.slice(5)}-900/20 dark:border-${mood.color.slice(5)}-700 dark:text-${mood.color.slice(5)}-400 sepia:bg-${mood.color.slice(5)}-50/30 sepia:border-${mood.color.slice(5)}-300 sepia:text-${mood.color.slice(5)}-700 shadow-lg glow-gold`
                : 'bg-ivory border-ink-200/40 text-warm-gray hover:bg-gold-50 hover:text-brand-500 dark:bg-navy dark:border-ink-800 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/40 sepia:bg-sepia-paper/50 sepia:border-sepia-text/40 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40'
            }`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300 bg-cream dark:bg-navy/40 sepia:bg-sepia-paper shadow-sm group-hover:shadow-md`}>
              {mood.emoji}
            </div>
            <span className="font-semibold text-charcoal dark:text-cream sepia:text-sepia-text group-hover:text-brand-500 dark:group-hover:text-blue-400 sepia:group-hover:text-brand-600 transition-colors underline-gold">
              {mood.label}
            </span>
            <span className="text-[10px] text-warm-gray dark:text-cream sepia:text-sepia-text/80 text-center leading-tight">
              {mood.description}
            </span>
          </button>
        ))}
      </div>

      {activeMood && (
        <div>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-cream font-semibold text-sm ${MOODS[activeMood].color}`}>
                {MOODS[activeMood].emoji}
              </div>
              <div>
                <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">{MOODS[activeMood].label}</h2>
                <p className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80">{MOODS[activeMood].description}</p>
              </div>
            </div>
            <Link to="/explore" className="btn-text">Browse all books →</Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-[500px]" />
                ))
              : recommendations.length > 0
              ? recommendations.map((book) => (
                  <BookCard key={book.key || book.title} book={book} />
                ))
              : (
                <div className="col-span-full">
                  <EmptyState
                    icon={<Compass className="w-8 h-8 text-warm-gray dark:text-cream sepia:text-sepia-text/80" />}
                    title="No recommendations found"
                    description="Try selecting a different mood to discover books."
                    actionLabel="Try another mood"
                    actionPath="/mood"
                  />
                </div>
              )}
          </div>
        </div>
      )}

      {!activeMood && (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="w-20 h-20 rounded-3xl bg-brand-50 dark:bg-brand-900/20 sepia:bg-brand-50/30 flex items-center justify-center text-5xl mb-6">
            <Sparkles className="text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
          </div>
          <h3 className="serif font-semibold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">
            Select a mood to begin
          </h3>
          <p className="text-warm-gray text-sm max-w-md dark:text-cream sepia:text-sepia-text/80">
            Choose how you&rsquo;re feeling and discover books matched to your mood.
          </p>
        </div>
      )}
    </div>
  )
}
