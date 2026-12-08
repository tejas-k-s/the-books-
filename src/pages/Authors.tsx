import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { PremiumCard } from '@/components/ui/PremiumCard'
import { User, BookOpen, ShieldCheck } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'

export function AuthorsPage() {
  const { toast } = useToast()
  const [authors, setAuthors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    const loadAuthors = async () => {
      try {
        const { data } = await supabase
          .from('authors')
          .select('*')
          .eq('verification_status', 'approved')
          .order('created_at', { ascending: false })
        setAuthors(data ?? [])
      } catch (err: any) {
        toast('Failed to load authors', err.message, 'error')
      } finally {
        setLoading(false)
      }
    }
    loadAuthors()
  }, [toast])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-8">Authors</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">Authors</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mt-1">
            Discover independent writers and publishers on THE BOOKS
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {authors.length === 0 ? (
          <div className="col-span-3 text-center py-16">
            <BookOpen className="w-10 h-10 text-ink-200 dark:text-ink-700 sepia:text-sepia-text/40 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2">No authors yet</h3>
            <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/70">Be the first to explore our author community.</p>
          </div>
        ) : (
          authors.map((author) => (
            <PremiumCard key={author.id} className="flex flex-col h-full group">
              <div className="flex flex-col items-center pt-6 pb-4">
                <div className="w-16 h-16 rounded-full bg-brand-500 flex items-center justify-center text-cream font-serif text-lg font-bold mb-3 overflow-hidden border-4 border-cream dark:border-navy sepia:border-sepia-paper">
                  {author.pen_name?.charAt(0) || 'A'}
                </div>
                <h3 className="serif font-bold text-lg text-charcoal dark:text-cream sepia:text-sepia-text">{author.pen_name || 'Unknown Author'}</h3>
                <p className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 mt-1">{author.country}</p>
              </div>
              {author.biography && (
                <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70 px-6 mb-4 line-clamp-3">{author.biography}</p>
              )}
              <div className="px-6 pb-6 flex items-center justify-between">
                <ShieldCheck className="w-4 h-4 text-brand-500" />
                <span className="text-xs font-medium text-brand-600 dark:text-brand-400 sepia:text-brand-700">Verified Author</span>
              </div>
            </PremiumCard>
          ))
        )}
      </div>
    </div>
  )
}
