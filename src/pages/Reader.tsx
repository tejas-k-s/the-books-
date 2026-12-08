import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useBook } from '@/hooks/useBooks'
import { openLibrary } from '@/lib/openLibrary'
import type { Book } from '@/types'
import { BookReader } from '@/components/reader/BookReader'
import { ebookService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { Skeleton } from '@/components/ui/Skeleton'
import { BookOpen, ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Reader() {
  const { key } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const { book, loading, error } = useBook(key || '')
  const [ebookInfo, setEbookInfo] = useState<{ format: string; ebook_file_url: string | null; access_type: string | null; source_provider: string | null } | null>(null)
  const [ebookLoading, setEbookLoading] = useState(false)

  // Fetch extended ebook info from the ebook service
  useEffect(() => {
    if (!key) return

    const loadEbookInfo = async () => {
      setEbookLoading(true)
      try {
        // Try to find the book in our ebook service by source_book_id
        // The Open Library key might map to a Gutenberg ID, etc.
        // For now, check if the book has ebook_format from the useBook result
        if (book?.ebook_format || book?.ebook_file_url) {
          setEbookInfo({
            format: book.ebook_format || 'txt',
            ebook_file_url: book.ebook_file_url || book.full_text_url || null,
            access_type: book.access_type || 'metadata_only',
            source_provider: book.source_provider || 'open_library',
          })
        } else {
          // Try to fetch full text info from Open Library
          const fullText = await openLibrary.getBookFullText(key)
          if (fullText) {
            setEbookInfo({
              format: fullText.format || 'txt',
              ebook_file_url: fullText.ebook_file_url || fullText.full_text_url || null,
              access_type: 'full_text',
              source_provider: fullText.source || 'internet_archive',
            })
          }
        }
      } catch {
        // Silently fail - reader will show metadata-only message
      } finally {
        setEbookLoading(false)
      }
    }

    loadEbookInfo()
  }, [key, book])

  const canRead =
    ebookInfo?.access_type === 'full_text' ||
    book?.availability_type === 'public_domain' ||
    book?.availability_type === 'open_access' ||
    !!(ebookInfo?.ebook_file_url)

  if (loading || ebookLoading) {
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

  return (
    <div className="min-h-screen flex flex-col">
      <BookReader
        book={{
          ...book,
          ebook_format: ebookInfo?.format || book.ebook_format,
          ebook_file_url: ebookInfo?.ebook_file_url || book.ebook_file_url || book.full_text_url,
          access_type: ebookInfo?.access_type || book.access_type,
          source_provider: ebookInfo?.source_provider || book.source_provider,
        } as Book}
        onProgressUpdate={(progress, chapterIndex, totalChapters) => {
          // Progress is saved locally in BookReader; Supabase sync can be added here
          if (user) {
            console.log('Reading progress:', { progress, chapterIndex, totalChapters })
          }
        }}
      />
    </div>
  )
}