import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ebookService, type NormalizedEbook } from '@/services'
import { BookReader } from '@/components/reader/BookReader'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { Skeleton } from '@/components/ui/Skeleton'
import { BookOpen, ChevronLeft, ExternalLink, FileText, FileImage } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Book } from '@/types'

export function EbookReader() {
  const { provider, bookId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const [book, setBook] = useState<NormalizedEbook | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadBook = async () => {
      if (!provider || !bookId) {
        setError('Invalid book')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const b = await ebookService.getBookBySource(provider as string, bookId)
        if (b) {
          setBook(b)
        } else {
          setError('Book not found')
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load book')
      } finally {
        setLoading(false)
      }
    }

    loadBook()
  }, [provider, bookId])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-ivory dark:bg-navy sepia:bg-sepia-bg p-6">
        <div className="text-center">
          <Skeleton className="h-12 w-32 mx-auto mb-4" />
          <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 text-sm">Loading ebook...</p>
        </div>
      </div>
    )
  }

  if (error || !book) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-ivory dark:bg-navy sepia:bg-sepia-bg p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mx-auto mb-6">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">Book not found</h2>
        <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80">{error || 'This book could not be loaded.'}</p>
        <Link to="/explore" className="mt-8 btn-primary btn-glow inline-block">
          <ChevronLeft className="w-4 h-4 mr-2" /> Browse Books
        </Link>
      </div>
    )
  }

  const canRead = book.access_type === 'full_text' || book.redistribution_allowed
  const hasEbookFile = !!book.ebook_file_url
  const FormatIcon = book.ebook_format === 'pdf' ? FileImage : FileText

  return (
    <div className="min-h-screen flex flex-col">
      {canRead && hasEbookFile ? (
        <BookReader
          book={{
            title: book.title,
            author: book.author,
            description: book.description,
            cover_url: book.cover_url,
            language: book.language,
            publication_year: book.publication_year,
            subjects: book.subjects,
            source: book.source_provider,
            availability_type: book.redistribution_allowed ? 'public_domain' : 'authorized',
            full_text_url: book.ebook_file_url,
            ebook_format: book.ebook_format,
            ebook_file_url: book.ebook_file_url,
            source_provider: book.source_provider,
            source_book_id: book.source_book_id,
            source_url: book.source_url,
            licence_name: book.licence_name,
            licence_url: book.licence_url,
            redistribution_allowed: book.redistribution_allowed,
            access_type: book.access_type,
            isbn: book.isbn,
            publisher: book.publisher,
            page_count: book.page_count,
          } as unknown as Book}
          onProgressUpdate={(progress, chapterIndex, totalChapters) => {
            // Progress is saved locally in BookReader; Supabase sync can be added here
            if (user) {
              console.log('Reading progress:', { progress, chapterIndex, totalChapters })
            }
          }}
        />
      ) : (
        <div className="min-h-screen flex flex-col items-center justify-center bg-ivory dark:bg-navy sepia:bg-sepia-bg p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mx-auto mb-6">
            <FormatIcon className="w-8 h-8" />
          </div>
          <h2 className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">Not Available for Reading</h2>
          <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 mb-6 max-w-md mx-auto">
            This book is not available for full-text reading on THE BOOKS. It may be restricted by copyright or require access through an external platform.
          </p>
          {book.source_url && (
            <a
              href={book.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary btn-glow inline-flex items-center gap-2"
            >
              Read on Source Platform <ExternalLink className="w-5 h-5" />
            </a>
          )}
        </div>
      )}
    </div>
  )
}