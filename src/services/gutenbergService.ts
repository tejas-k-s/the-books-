import type { NormalizedEbook, EbookSearchResult, EbookProvider } from './ebookService'
import type { EbookFormat, AccessType, Chapter } from '@/types'
import { toBookFileUrl, toProxyUrl } from '@/lib/bookProxy'

const GUTENDEX_BASE = 'https://gutendex.com'

/**
 * Gutendex always returns 32 books per page; `page_size` / `start_index` are
 * not supported parameters. Pagination is done with `?page=N`.
 */
const GUTENDEX_PAGE_SIZE = 32

/**
 * Project Gutenberg integration service (metadata via Gutendex).
 * Provides access to 70,000+ free public domain ebooks.
 *
 * Gutendex only returns metadata plus links to files on gutenberg.org. Those
 * hosts do not send CORS headers, so file URLs are wrapped in our proxy
 * (see `@/lib/bookProxy`) to make them readable in the browser.
 *
 * Note: Gutenberg marks works that are public domain in the US. Users should
 * still verify the copyright term in their jurisdiction (e.g., India, life+60).
 */
class GutenbergService implements EbookProvider {
  readonly providerName = 'gutenberg'

  private async fetchJson<T>(url: string): Promise<T> {
    // Gutendex sends no CORS headers, so route through our proxy.
    const res = await fetch(toProxyUrl(url) ?? url, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`Gutendex API error: ${res.status}`)
    return res.json() as Promise<T>
  }

  /** Look up a format URL by MIME type, ignoring `; charset=...` suffixes. */
  private formatUrl(formats: Record<string, string>, mime: string): string | null {
    for (const [key, value] of Object.entries(formats)) {
      if (key.split(';')[0].trim().toLowerCase() === mime) return value
    }
    return null
  }

  private normalizeBook(book: any): NormalizedEbook {
    const id = String(book.id)
    const formats = (book.formats || {}) as Record<string, string>

    const epubUrl = this.formatUrl(formats, 'application/epub+zip')
    const htmlUrl = this.formatUrl(formats, 'text/html')
    const txtUrl = this.formatUrl(formats, 'text/plain')
    const pdfUrl = this.formatUrl(formats, 'application/pdf')
    const coverUrl = this.formatUrl(formats, 'image/jpeg')

    // Prefer EPUB, then HTML, then TXT, then PDF.
    let ebookFormat: EbookFormat = 'epub'
    let sourceFileUrl = epubUrl
    if (!sourceFileUrl && htmlUrl) {
      ebookFormat = 'html'
      sourceFileUrl = htmlUrl
    }
    if (!sourceFileUrl && txtUrl) {
      ebookFormat = 'txt'
      sourceFileUrl = txtUrl
    }
    if (!sourceFileUrl && pdfUrl) {
      ebookFormat = 'pdf'
      sourceFileUrl = pdfUrl
    }

    /*
     * Gutendex `copyright: true` means a copyright is still claimed in the US
     * (e.g. a permission-granted translation). Those records are NOT safe to
     * redistribute as full text, so link out instead of embedding the file.
     */
    const restricted = book.copyright === true

    const authors = Array.isArray(book.authors) ? book.authors : []
    const primaryAuthor = authors[0]
    const author = primaryAuthor?.name ?? null
    const deathYear = primaryAuthor?.death_year ?? null

    const notice = restricted
      ? 'Copyright status is flagged as restricted by Project Gutenberg. Read it on the source platform.'
      : deathYear
        ? `Public domain in the US (author died ${deathYear}). Verify the copyright term in your jurisdiction before redistributing.`
        : 'Listed as public domain in the US. Verify the copyright term in your jurisdiction before redistributing.'

    return {
      title: book.title || 'Untitled',
      author,
      description: notice,
      cover_url: coverUrl,
      language: book.languages?.[0] ?? null,
      publication_year: null, // Gutendex does not expose a publication year
      subjects: Array.isArray(book.subjects) ? book.subjects.slice(0, 6) : [],
      source_provider: 'gutenberg',
      source_book_id: id,
      source_url: `https://www.gutenberg.org/ebooks/${id}`,
      ebook_format: ebookFormat,
      ebook_file_url: restricted ? null : toBookFileUrl(sourceFileUrl),
      licence_name: 'Project Gutenberg License',
      licence_url: 'https://www.gutenberg.org/policy/license.html',
      redistribution_allowed: !restricted,
      access_type: restricted ? 'external_link' : 'full_text',
      isbn: null,
      publisher: null,
      page_count: null,
    }
  }

  async searchBooks(
    query: string,
    filters?: { language?: string; format?: EbookFormat; accessType?: AccessType; page?: number; limit?: number }
  ): Promise<EbookSearchResult> {
    const page = Math.max(1, filters?.page || 1)

    const params = new URLSearchParams()
    if (query) params.set('search', query)
    if (filters?.language) params.set('languages', filters.language)
    if (page > 1) params.set('page', String(page))

    const data = await this.fetchJson<any>(`${GUTENDEX_BASE}/books/?${params.toString()}`)

    let books = (data.results || []).map((b: any) => this.normalizeBook(b))

    if (filters?.format) {
      books = books.filter((b: NormalizedEbook) => b.ebook_format === filters.format)
    }
    if (filters?.accessType) {
      books = books.filter((b: NormalizedEbook) => b.access_type === filters.accessType)
    }

    const total = Number(data.count) || 0

    return {
      books,
      total,
      page,
      limit: GUTENDEX_PAGE_SIZE,
      totalPages: Math.ceil(total / GUTENDEX_PAGE_SIZE),
    }
  }

  async getBookById(sourceBookId: string): Promise<NormalizedEbook | null> {
    try {
      const data = await this.fetchJson<any>(`${GUTENDEX_BASE}/books/${sourceBookId}/`)
      return this.normalizeBook(data)
    } catch {
      return null
    }
  }

  async getFullText(sourceBookId: string): Promise<{ chapters: Chapter[]; source: string; full_text_url?: string; ebook_file_url?: string; format: EbookFormat } | null> {
    try {
      const book = await this.getBookById(sourceBookId)
      if (!book || !book.ebook_file_url) return null

      // The reader turns TXT files into chapters and lets epub.js handle EPUB.
      return {
        chapters: [{ id: 'full', title: 'Full Text', index: 0 }],
        source: 'gutenberg',
        full_text_url: book.ebook_file_url,
        ebook_file_url: book.ebook_file_url,
        format: book.ebook_format,
      }
    } catch {
      return null
    }
  }

  async getTrending(limit = 20): Promise<NormalizedEbook[]> {
    try {
      // Default Gutendex ordering is by download count (most popular first).
      const data = await this.fetchJson<any>(`${GUTENDEX_BASE}/books/`)
      return (data.results || [])
        .map((b: any) => this.normalizeBook(b))
        .slice(0, limit)
    } catch {
      return []
    }
  }

  async getBooksBySubject(subject: string, limit = 20): Promise<NormalizedEbook[]> {
    try {
      const params = new URLSearchParams({ topic: subject })
      const data = await this.fetchJson<any>(`${GUTENDEX_BASE}/books/?${params.toString()}`)
      return (data.results || [])
        .map((b: any) => this.normalizeBook(b))
        .slice(0, limit)
    } catch {
      return []
    }
  }
}

export const gutenbergService = new GutenbergService()
