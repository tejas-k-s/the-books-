import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { PremiumCard } from '@/components/ui/PremiumCard'
import { BookOpen, Edit2, Trash2, Upload, ShieldAlert, Clock, BookCheck } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'text-ink-600 dark:text-ink-400 sepia:text-sepia-text/80' },
  submitted_for_review: { label: 'Submitted for Review', color: 'text-brand-600 dark:text-brand-400 sepia:text-brand-700' },
  under_review: { label: 'Under Review', color: 'text-blue-600 dark:text-blue-400 sepia:text-blue-700' },
  changes_requested: { label: 'Changes Requested', color: 'text-amber-600 dark:text-amber-400 sepia:text-amber-800' },
  approved: { label: 'Approved', color: 'text-green-600 dark:text-green-400 sepia:text-green-700' },
  published: { label: 'Published', color: 'text-emerald-600 dark:text-emerald-400 sepia:text-emerald-700' },
  rejected: { label: 'Rejected', color: 'text-red-600 dark:text-red-400 sepia:text-red-700' },
  suspended: { label: 'Suspended', color: 'text-red-600 dark:text-red-400 sepia:text-red-700' },
}

export function MyBooksPage() {
  const { user, author } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase || !user) {
      setLoading(false)
      return
    }
    const loadBooks = async () => {
      let authorId = author?.id
      if (!authorId) {
        const { data: a } = await supabase.from('authors').select('*').eq('user_id', user.id).maybeSingle()
        authorId = a?.id
      }
      if (!authorId) {
        setLoading(false)
        return
      }
      const { data } = await supabase
        .from('author_books')
        .select('*, book_editions(*)')
        .eq('author_id', authorId)
        .order('created_at', { ascending: false })
      setBooks(data ?? [])
      setLoading(false)
    }
    loadBooks()
  }, [supabase, user, author, toast])

  const publishBook = async (id: string) => {
    if (!supabase) return
    try {
      await supabase
        .from('author_books')
        .update({ publication_status: 'submitted_for_review' })
        .eq('id', id)
      toast('Book submitted for review', undefined, 'success')
      setBooks(books.map((b) => (b.id === id ? { ...b, publication_status: 'submitted_for_review' } : b)))
    } catch (err: any) {
      toast('Failed to submit', err.message, 'error')
    }
  }

  const deleteBook = async (id: string) => {
    if (!supabase) return
    try {
      await supabase.from('author_books').delete().eq('id', id)
      setBooks(books.filter((b) => b.id !== id))
      toast('Book deleted', undefined, 'success')
    } catch (err: any) {
      toast('Failed to delete', err.message, 'error')
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-8">My Books</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">My Books</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mt-1">
            Manage your published and draft books
          </p>
        </div>
        <Button onClick={() => navigate('/author/studio/upload')} className="btn-glow">
          <Upload className="w-4 h-4 mr-2" /> Upload New Book
        </Button>
      </div>

      {books.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-10 h-10 text-ink-200 dark:text-ink-700 sepia:text-sepia-text/40 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2">No books yet</h3>
          <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/70">Upload your first book to get started.</p>
          <Button className="mt-6 btn-glow" onClick={() => navigate('/author/studio/upload')}>
            <Upload className="w-4 h-4 mr-2" /> Upload New Book
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => {
            const status = STATUS_LABELS[book.publication_status] || STATUS_LABELS.draft
            const editions = book.book_editions || []
            const hasDigital = editions.some((e: any) => e.format === 'digital_pdf' || e.format === 'digital_epub')
            const hasPrint = editions.some((e: any) => e.format === 'paperback' || e.format === 'hardcover')
            return (
              <PremiumCard key={book.id} className="flex flex-col h-full group">
                <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-ink-100 dark:bg-navy/30 sepia:bg-sepia-text/20 mb-4 relative">
                  {book.cover_url ? (
                    <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20">
                      <BookOpen className="w-6 h-6 text-warm-gray" />
                    </div>
                  )}
                  <span className={`absolute top-3 left-3 px-2 py-1 rounded-full text-[10px] font-medium border ${status.color}`}>
                    {status.label}
                  </span>
                </div>
                <div className="p-4 flex-1">
                  <h3 className="serif font-bold text-lg text-charcoal dark:text-cream sepia:text-sepia-text mb-1 line-clamp-2">{book.title}</h3>
                  <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70 mb-3">{book.subtitle || ''}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-charcoal dark:text-cream sepia:text-sepia-text">
                      {editions.length} edition{editions.length !== 1 ? 's' : ''}
                    </span>
                    <div className="flex gap-1">
                      {hasDigital && <span className="w-2 h-2 rounded-full bg-brand-500" title="Digital" />}
                      {hasPrint && <span className="w-2 h-2 rounded-full bg-brand-600" title="Print" />}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Link
                      to={`/author/studio/books/${book.id}/edit`}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-brand-500 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/30 sepia:text-brand-600 sepia:hover:bg-brand-50/40 transition-colors border border-brand-100 dark:border-brand-700/30 sepia:border-brand-300/30"
                    >
                      <Edit2 className="w-4 h-4" /> Edit
                    </Link>
                    <button
                      onClick={() => deleteBook(book.id)}
                      className="px-4 py-2 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="px-4 pb-4 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
                  {book.publication_status === 'approved' && (
                    <Button
                      onClick={() => publishBook(book.id)}
                      className="w-full text-sm"
                      disabled={book.publication_status === 'published'}
                    >
                      {book.publication_status === 'published' ? 'Published' : 'Submit for Publishing'}
                    </Button>
                  )}
                  {book.publication_status === 'rejected' && (
                    <div className="w-full flex items-center justify-between px-2 py-2">
                      <span className="text-xs text-red-600 dark:text-red-400 sepia:text-red-800 font-medium">Rejected</span>
                      <Link
                        to={`/author/studio/books/${book.id}/edit`}
                        className="text-xs text-brand-500 dark:text-brand-400 sepia:text-brand-600 hover:underline"
                      >
                        Revise & Resubmit
                      </Link>
                    </div>
                  )}
                  {book.publication_status === 'changes_requested' && (
                    <div className="w-full flex items-center justify-between px-2 py-2">
                      <span className="text-xs text-amber-600 dark:text-amber-400 sepia:text-amber-800 font-medium">Changes Requested</span>
                      <Link
                        to={`/author/studio/books/${book.id}/edit`}
                        className="text-xs text-brand-500 dark:text-brand-400 sepia:text-brand-600 hover:underline"
                      >
                        Make Changes
                      </Link>
                    </div>
                  )}
                </div>
              </PremiumCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
