import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { PremiumCard } from '@/components/ui/PremiumCard'
import { BookOpen, Heart, X } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'

export function WishlistPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || !supabase) {
      setLoading(false)
      return
    }
    const loadItems = async () => {
      try {
        const { data } = await supabase
          .from('wishlist')
          .select('*, author_books(*)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        setItems(data ?? [])
      } catch (err: any) {
        toast('Failed to load wishlist', err.message, 'error')
      } finally {
        setLoading(false)
      }
    }
    loadItems()
  }, [user, supabase, toast])

  const removeFromWishlist = (bookId: string) => {
    if (!supabase) return
    supabase.from('wishlist').delete().eq('book_id', bookId).eq('user_id', user?.id).then(() => {
      setItems(items.filter((i) => i.book_id !== bookId))
      toast('Removed from wishlist', undefined, 'success')
    })
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-8">Wishlist</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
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
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">Wishlist</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mt-1">
            Books you've saved to read later
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-10 h-10 text-ink-200 dark:text-ink-700 sepia:text-sepia-text/40 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2">Your wishlist is empty</h3>
          <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/70">Save books you love to come back to them later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const book = item.author_books
            return (
              <PremiumCard key={item.id} className="flex flex-col h-full group">
                <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-ink-100 dark:bg-navy/30 sepia:bg-sepia-text/20 mb-4 relative">
                  {book?.cover_url ? (
                    <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20">
                      <BookOpen className="w-6 h-6 text-warm-gray" />
                    </div>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeFromWishlist(book?.id || item.book_id)
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500 text-cream flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="serif font-bold text-lg text-charcoal dark:text-cream sepia:text-sepia-text mb-1 line-clamp-2">{book?.title}</h3>
                <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70 mb-3">{book?.author || 'Unknown author'}</p>
              </PremiumCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
