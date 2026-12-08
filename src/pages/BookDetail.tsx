import { useParams, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useBook } from '@/hooks/useBooks'
import { openLibrary } from '@/lib/openLibrary'
import type { Book } from '@/types'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { BookOpen, Headphones, Quote, BookPlus, ChevronLeft, ShieldCheck, FileText, FileImage, ExternalLink } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { SectionHeader } from '@/components/ui/SectionHeader'

const AVAILABILITY_LABELS: Record<string, { label: string; variant: 'brand' | 'outline' | 'success' | 'info' }> = {
  public_domain: { label: 'Public Domain — Full Text', variant: 'success' },
  open_access: { label: 'Open Access — Full Text', variant: 'info' },
  authorized: { label: 'Authorized Free Access', variant: 'brand' },
  preview: { label: 'External Preview Only', variant: 'outline' },
  metadata_only: { label: 'Metadata Only', variant: 'outline' },
}

const FORMAT_LABELS: Record<string, { label: string; icon: any }> = {
  epub: { label: 'EPUB', icon: FileText },
  pdf: { label: 'PDF', icon: FileImage },
  txt: { label: 'Plain Text', icon: FileText },
  html: { label: 'HTML', icon: ExternalLink },
}

export function BookDetail() {
  const { key } = useParams()
  const navigate = useNavigate()
  const { user, getLibrary } = useAuth()
  const { toast } = useToast()
  const { book, loading, error } = useBook(key || '')
  const [inLibrary, setInLibrary] = useState(false)
  const [externalLinkChecked, setExternalLinkChecked] = useState(false)

  useEffect(() => {
    if (user) {
      getLibrary().then((items) => {
        setInLibrary(items.some((i) => i.book?.key === key || i.book?.external_book_id === key))
      })
    }
  }, [user, key, getLibrary])

  const avail = book?.availability_type ? AVAILABILITY_LABELS[book.availability_type] : AVAILABILITY_LABELS.metadata_only
  const canRead = book?.availability_type === 'public_domain' || book?.availability_type === 'open_access' || book?.access_type === 'full_text'
  const canListen = !!book?.full_text_url || canRead
  const ebookFormat = book?.ebook_format
  const hasEbookFile = !!book?.ebook_file_url
  const sourceProvider = book?.source_provider || book?.source || 'open_library'

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <Skeleton className="h-[600px] w-full rounded-3xl" />
          </div>
          <div className="lg:col-span-8 space-y-5">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !book) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mx-auto mb-6 glow-soft">
          <Quote className="w-8 h-8" />
        </div>
        <h2 className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">Book not found</h2>
        <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80">{error || 'This book could not be loaded.'}</p>
        <Link to="/explore" className="btn-primary mt-8 inline-block btn-glow">Browse Books</Link>
      </div>
    )
  }

  const formatInfo = FORMAT_LABELS[ebookFormat || ''] || { label: 'Unknown', icon: FileText }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Link to="/explore" className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-brand-50 transition-all dark:text-warm-gray dark:hover:text-blue-400 dark:hover:bg-navy/40 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-brand-50/40">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">{book.title}</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Cover Column */}
        <div className="lg:col-span-4">
          <div className="relative aspect-[2/3] rounded-3xl overflow-hidden border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 shadow-xl glow-soft">
            {book.cover_url ? (
              <img
                src={book.cover_url}
                alt={book.title}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).src = ''
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20">
                <div className="w-20 h-28 rounded-3xl bg-beige dark:bg-navy/40 sepia:bg-sepia-text/30 flex items-center justify-center text-charcoal dark:text-cream sepia:text-sepia-text/60 text-3xl font-serif font-bold">
                  {book.title.charAt(0)?.toUpperCase() || '?'}
                </div>
              </div>
            )}
            <div className="absolute top-5 right-5">
              <Badge variant={avail.variant}>
                {avail.label}
              </Badge>
            </div>
            {hasEbookFile && ebookFormat && (
              <div className="absolute top-5 left-5 flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-200 bg-brand-50 text-[10px] font-semibold text-navy dark:border-brand-700 dark:bg-brand-500 dark:text-cream shadow-sm">
                <formatInfo.icon className="w-3 h-3" /> {formatInfo.label}
              </div>
            )}
            {canRead && (
              <div className="absolute bottom-5 left-5 flex items-center gap-2 px-3 py-2 rounded-xl bg-cream/95 dark:bg-cream sepia:bg-sepia-paper/95 backdrop-blur-sm border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 shadow-lg glow-soft">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span className="text-xs font-medium text-green-600 dark:text-green-400 sepia:text-green-700">Full text available</span>
              </div>
            )}
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-8 space-y-8">
          <div>
            <h2 className="serif font-semibold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">by {book.author || 'Unknown author'}</h2>
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand">{book.language?.toUpperCase() || '—'}</Badge>
              <Badge variant="outline">{book.publication_year || '—'}</Badge>
              <Badge variant="outline">{sourceProvider.replace('_', ' ').toUpperCase()}</Badge>
              {ebookFormat && <Badge variant="info">{formatInfo.label}</Badge>}
              {(book.subjects || []).slice(0, 4).map((s: string) => (
                <Badge key={s} variant="outline">{s}</Badge>
              ))}
            </div>
          </div>

          {/* License & Source Info */}
          {(book.licence_name || book.licence_url || book.source_url) && (
            <div className="p-5 rounded-3xl border border-brand-200/40 dark:border-brand-700/30 sepia:border-brand-300/30 bg-brand-50/30 dark:bg-brand-900/10 sepia:bg-brand-50/20 glow-soft">
              <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
                License & Attribution
              </h3>
              {book.licence_name && (
                <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mb-2">
                  <span className="font-semibold text-brand-500 dark:text-brand-400 sepia:text-brand-600">License:</span> {book.licence_name}
                </p>
              )}
              {book.redistribution_allowed !== undefined && (
                <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mb-2">
                  <span className="font-semibold text-brand-500 dark:text-brand-400 sepia:text-brand-600">Redistribution:</span>
                  {book.redistribution_allowed ? 'Allowed' : 'Restricted'}
                </p>
              )}
              {book.access_type && (
                <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mb-2">
                  <span className="font-semibold text-brand-500 dark:text-brand-400 sepia:text-brand-600">Access:</span>
                  {book.access_type.replace('_', ' ')}
                </p>
              )}
              {book.source_url && (
                <Link
                  to={book.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium text-sm hover:underline transition-colors inline-flex items-center gap-1"
                >
                  View on {sourceProvider.replace('_', ' ')} <ExternalLink className="w-4 h-4" />
                </Link>
              )}
              {book.licence_url && (
                <Link
                  to={book.licence_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium text-sm hover:underline transition-colors inline-flex items-center gap-1 mt-2"
                >
                  View License <ExternalLink className="w-4 h-4" />
                </Link>
              )}
            </div>
          )}

          {book.description && (
            <div>
              <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-3">Description</h3>
              <p className="text-charcoal leading-relaxed text-sm dark:text-cream sepia:text-sepia-text/80 max-w-2xl">
                {book.description}
              </p>
            </div>
          )}

          <div className="p-5 rounded-3xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/40 sepia:bg-sepia-paper/50 glow-soft">
            <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-4">Availability</h3>
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${canRead ? 'bg-green-500' : 'bg-ink-300'}`} />
                <span className={`font-medium ${canRead ? 'text-green-600' : 'text-warm-gray'} dark:${canRead ? 'text-green-400' : 'text-cream'} sepia:${canRead ? 'text-green-700' : 'text-sepia-text/70'}`}>
                  {canRead ? 'Read online' : 'Full text not legally available'}
                </span>
                {canRead && <span className="text-[10px] text-green-500 dark:text-green-400 sepia:text-green-700 font-medium">{book.availability_type?.replace('_', ' ') || 'Public domain'}</span>}
              </div>
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${canListen ? 'bg-brand-500' : 'bg-ink-300'}`} />
                <span className={`font-medium ${canListen ? 'text-brand-600' : 'text-warm-gray'} dark:${canListen ? 'text-brand-400' : 'text-cream'} sepia:${canListen ? 'text-brand-700' : 'text-sepia-text/70'}`}>
                  {canListen ? 'Listen (Text-to-Speech)' : 'Listening not available'}
                </span>
              </div>
              {!canRead && book.source_url && (
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-brand-500" />
                  <span className="font-medium text-brand-600 dark:text-brand-400 sepia:text-brand-600">
                    Read on external platform
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {canRead && hasEbookFile && (
              <Button
                onClick={() => navigate(`/books/${book.key}/read`)}
                className="w-full btn-primary flex items-center justify-center gap-3 btn-glow"
              >
                <BookOpen className="w-5 h-5" /> Read Now
              </Button>
            )}
            {!canRead && book.source_url && (
              <Button
                onClick={() => {
                  window.open(book.source_url, '_blank')
                }}
                className="w-full btn-primary flex items-center justify-center gap-3 btn-glow"
              >
                <ExternalLink className="w-5 h-5" /> Read on Source Platform
              </Button>
            )}
            {canListen && !hasEbookFile && (
              <Button
                onClick={() => navigate(`/books/${book.key}/listen`)}
                className="w-full btn-primary flex items-center justify-center gap-3 btn-glow"
              >
                <Headphones className="w-5 h-5" /> Listen Now
              </Button>
            )}
          </div>

          <div className="mt-4">
            <Button
              onClick={() => navigate(`/books/${book.key}/summary`)}
              className="w-full btn-ghost flex items-center justify-center gap-3 text-sm"
            >
              <Quote className="w-4 h-4" /> Quick Summary
            </Button>
          </div>

          {!user && (
            <div className="mt-4 p-4 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 text-xs text-center text-warm-gray dark:text-cream sepia:text-sepia-text/70 glow-soft">
              Log in to add this book to your library.
            </div>
          )}
          {user && (
            <Button
              variant={inLibrary ? 'outline' : 'primary'}
              onClick={() => {
                toast(inLibrary ? 'Removed from library' : 'Added to library', undefined, 'info')
                setInLibrary(!inLibrary)
              }}
              className="w-full text-sm"
            >
              {inLibrary ? 'Saved' : <><BookPlus className="w-4 h-4 mr-2" /> Save to Library</>}
            </Button>
          )}
        </div>
      </div>

      {/* Related Section Placeholder */}
      <SectionHeader
        title="More by this author"
        subtitle="Discover other works"
        actionLabel="Browse all"
        actionPath="/explore"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[500px]" />
        ))}
      </div>
    </div>
  )
}