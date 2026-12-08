import { Link } from 'react-router-dom'
import { BookOpen, Headphones, ShieldCheck, Download, ShoppingCart, ExternalLink, FileText, FileImage } from 'lucide-react'
import type { Book, AuthorBook, BookEdition } from '@/types'
import { Badge } from '@/components/ui/Badge'

const FORMAT_ICONS: Record<string, any> = {
  epub: FileText,
  pdf: FileImage,
  txt: FileText,
  html: ExternalLink,
}

interface BookCardProps {
  book: Book | AuthorBook
  variant?: 'grid' | 'list'
  showActions?: boolean
  showPrice?: boolean
}

function getCover(book: Book | AuthorBook): string | null {
  return book.cover_url || null
}

function getTitle(book: Book | AuthorBook): string {
  return book.title
}

function getAuthor(book: Book | AuthorBook): string {
  const a = (book as AuthorBook).author
  return typeof a === 'string' ? a : 'Unknown author'
}

function getKey(book: Book | AuthorBook): string {
  const b = book as any
  return b.key || b.external_book_id || b.id || book.title
}

function getAvailabilityVariant(book: Book | AuthorBook): 'brand' | 'outline' | 'success' | 'info' {
  const type = (book as Book).availability_type || (book as Book).access_type
  switch (type) {
    case 'public_domain':
    case 'full_text':
      return 'success'
    case 'open_access':
      return 'info'
    default:
      return 'outline'
  }
}

function getYear(book: Book | AuthorBook): string {
  const y = (book as Book).publication_year
  return y ? String(y) : '—'
}

export function BookCard({ book, variant = 'grid', showActions = true, showPrice = false }: BookCardProps) {
  const cover = getCover(book)
  const key = getKey(book)
  const title = getTitle(book)
  const author = getAuthor(book)
  const year = getYear(book)
  const canRead = (book as Book).availability_type === 'public_domain' || (book as Book).availability_type === 'open_access' || (book as Book).access_type === 'full_text'
  const canListen = !!(book as Book).full_text_url || canRead
  const isAuthorBook = (book as AuthorBook).publication_status !== undefined
  const price = (book as AuthorBook).digital_price
  const isFree = (book as AuthorBook).is_free
  const ebookFormat = (book as Book).ebook_format
  const hasEbookFile = !!(book as Book).ebook_file_url
  const FormatIcon = FORMAT_ICONS[ebookFormat || ''] || FileText

  return (
    <article className="premium-card group flex flex-col glow-soft hover:glow-blue transition-shadow duration-300">
      <div className="relative aspect-[2/3] overflow-hidden bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20">
        <Link to={`/books/${key}`} className="block h-full">
          {cover ? (
            <img
              src={cover}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
              onError={(e) => {
                ;(e.target as HTMLImageElement).src = ''
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20">
              <div className="w-12 h-16 rounded-xl bg-beige dark:bg-navy/40 sepia:bg-sepia-text/30 flex items-center justify-center text-charcoal dark:text-cream sepia:text-sepia-text/60 text-xl font-serif font-bold">
                {title?.charAt(0)?.toUpperCase() || '?'}
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end px-5 pb-5">
            <div className="flex gap-3">
              {canRead && (
                <button className="p-3 rounded-2xl bg-cream text-charcoal hover:bg-brand-500 hover:text-cream shadow-xl transition-colors dark:bg-cream dark:text-navy dark:hover:bg-brand-600 dark:hover:text-cream sepia:bg-sepia-paper sepia:text-sepia-text sepia:hover:bg-brand-400 sepia:hover:text-sepia-text" aria-label="Read">
                  <BookOpen className="w-5 h-5" />
                </button>
              )}
              {canListen && (
                <button className="p-3 rounded-2xl bg-cream text-charcoal hover:bg-brand-500 hover:text-cream shadow-xl transition-colors dark:bg-cream dark:text-navy dark:hover:bg-brand-600 dark:hover:text-cream sepia:bg-sepia-paper sepia:text-sepia-text sepia:hover:bg-brand-400 sepia:hover:text-sepia-text" aria-label="Listen">
                  <Headphones className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
          {(book as Book).availability_type === 'public_domain' && (
            <span className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-200 bg-brand-50 text-[10px] font-semibold text-navy dark:border-brand-700 dark:bg-brand-500 dark:text-cream shadow-sm">
              <ShieldCheck className="w-3 h-3" /> Public Domain
            </span>
          )}
          {hasEbookFile && ebookFormat && (
            <span className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full border border-brand-200 bg-brand-50 text-[10px] font-semibold text-navy dark:border-brand-700 dark:bg-brand-500 dark:text-cream shadow-sm">
              <FormatIcon className="w-3 h-3" /> {ebookFormat.toUpperCase()}
            </span>
          )}
          {isAuthorBook && showPrice && price !== undefined && price > 0 && (
            <span className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-gold-50 border border-gold-200 text-[10px] font-semibold text-gold-700 dark:bg-gold-900/20 dark:border-gold-700 dark:text-gold-300 shadow-sm">
              <ShoppingCart className="w-3 h-3" /> ₹{price}
            </span>
          )}
          {isAuthorBook && showPrice && isFree && (
            <span className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-green-50 border border-green-200 text-[10px] font-semibold text-green-700 dark:bg-green-900/20 dark:border-green-800/30 dark:text-green-400 shadow-sm">
              <Download className="w-3 h-3" /> Free
            </span>
          )}
          {!canRead && !isAuthorBook && !hasEbookFile && (
            <span className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full border border-ink-200/40 bg-cream/90 backdrop-blur text-[10px] font-medium text-charcoal dark:border-ink-700 dark:bg-navy/80 dark:text-cream sepia:border-sepia-text/40 sepia:bg-sepia-paper/90 sepia:text-sepia-text/90">
              Metadata only
            </span>
          )}
        </Link>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <Link to={`/books/${key}`} className="block">
          <h3 className="serif font-semibold text-charcoal leading-snug mb-1.5 line-clamp-2 group-hover:text-brand-500 transition-colors dark:text-cream dark:group-hover:text-blue-400 sepia:text-sepia-text sepia:group-hover:text-brand-600 underline-gold">
            {title}
          </h3>
          <p className="text-warm-gray text-sm leading-relaxed dark:text-cream sepia:text-sepia-text/80">
            {author}
          </p>
        </Link>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
          <Badge variant={getAvailabilityVariant(book)}>
            {year}
          </Badge>
          <span className="text-[11px] text-warm-gray dark:text-cream sepia:text-sepia-text/70">
            {(book as Book).subjects?.[0] || '—'}
          </span>
        </div>
      </div>

      {showActions && !showPrice && (
        <div className="px-5 pb-4 flex gap-3 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
          {canRead && (
            <Link
              to={`/books/${key}/read`}
              className="flex-1 btn-ghost text-xs py-2.5 text-sm font-medium"
            >
              Read
            </Link>
          )}
          {canListen && (
            <Link
              to={`/books/${key}/listen`}
              className="flex-1 btn-ghost text-xs py-2.5 text-sm font-medium"
            >
              Listen
            </Link>
          )}
        </div>
      )}
    </article>
  )
}