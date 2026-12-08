import type { NormalizedEbook, EbookSearchResult, EbookProvider } from './ebookService'
import type { EbookFormat, AccessType, Chapter } from '@/types'
import { toBookFileUrl } from '@/lib/bookProxy'

const OAPEN_API = 'https://www.oapen.org/api'

/**
 * OAPEN (Open Access Publishing in European Networks) integration service.
 * Discovers open-access academic books.
 * Each book has its own license - must verify before redistributing.
 */
class OapenService implements EbookProvider {
  readonly providerName = 'oapen'

  private async fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'THE BOOKS/1.0 (contact@example.com)' },
    })
    if (!res.ok) throw new Error(`OAPEN API error: ${res.status}`)
    return res.json()
  }

  private normalizeBook(book: any): NormalizedEbook {
    const id = String(book.id || book.pid || '')
    const title = book.title || book.metadata?.title || 'Untitled'
    const author = book.author || book.metadata?.creator || null
    const description = book.description || book.metadata?.description || null
    const language = book.language || book.metadata?.language || null
    const publication_year = book.publication_year || book.metadata?.date
      ? parseInt(String(book.publication_year || book.metadata.date).slice(0, 4), 10)
      : null
    const subjects = book.subjects || book.metadata?.subject || []
    const license = book.license || book.metadata?.license || null

    // Determine access type based on license
    let redistribution_allowed = false
    let access_type: AccessType = 'external_link'
    if (license) {
      const licLower = String(license).toLowerCase()
      if (licLower.includes('cc by') || licLower.includes('public domain') || licLower.includes('cc0')) {
        redistribution_allowed = true
        access_type = 'full_text'
      } else if (licLower.includes('cc')) {
        redistribution_allowed = false
        access_type = 'preview'
      }
    }

    const ebookFileUrl = book.download_url || book.metadata?.download_url || null
    const ebookFormat: EbookFormat = ebookFileUrl?.endsWith('.epub') ? 'epub' :
      ebookFileUrl?.endsWith('.pdf') ? 'pdf' : 'epub'

    return {
      title,
      author,
      description,
      cover_url: book.cover_url || book.metadata?.cover_url || null,
      language,
      publication_year,
      subjects: Array.isArray(subjects) ? subjects.slice(0, 6) : [subjects].filter(Boolean).slice(0, 6),
      source_provider: 'oapen',
      source_book_id: id,
      source_url: book.url || `https://www.oapen.org/search?identifier=${id}`,
      ebook_format: ebookFormat,
      ebook_file_url: toBookFileUrl(ebookFileUrl),
      licence_name: license || 'OAPEN Open Access',
      licence_url: book.license_url || book.metadata?.license_url || null,
      redistribution_allowed,
      access_type,
      isbn: book.isbn || book.metadata?.isbn || null,
      publisher: book.publisher || book.metadata?.publisher ? [book.publisher || book.metadata.publisher] : null,
      page_count: null,
    }
  }

  async searchBooks(
    query: string,
    filters?: { language?: string; format?: EbookFormat; accessType?: AccessType; page?: number; limit?: number }
  ): Promise<EbookSearchResult> {
    const page = filters?.page || 1
    const limit = filters?.limit || 20

    try {
      const params = new URLSearchParams()
      if (query) params.set('q', query)
      params.set('page', String(page))
      params.set('per_page', String(limit))

      const data = await this.fetchJson<any>(`${OAPEN_API}/search/?${params.toString()}`)

      const books = (data.items || data.results || []).map((b: any) => this.normalizeBook(b))

      return {
        books,
        total: data.total || data.count || 0,
        page,
        limit,
        totalPages: Math.ceil((data.total || data.count || 0) / limit),
      }
    } catch {
      return { books: [], total: 0, page, limit, totalPages: 0 }
    }
  }

  async getBookById(sourceBookId: string): Promise<NormalizedEbook | null> {
    try {
      const data = await this.fetchJson<any>(`${OAPEN_API}/books/${sourceBookId}/`)
      return this.normalizeBook(data)
    } catch {
      return null
    }
  }

  async getFullText(sourceBookId: string): Promise<{ chapters: Chapter[]; source: string; full_text_url?: string; ebook_file_url?: string; format: EbookFormat } | null> {
    try {
      const book = await this.getBookById(sourceBookId)
      if (!book || !book.ebook_file_url) return null

      return {
        chapters: [{ id: 'full', title: 'Full Text', index: 0 }],
        source: 'oapen',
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
      const data = await this.fetchJson<any>(`${OAPEN_API}/books/?per_page=${limit}&sort=popular`)
      return (data.items || []).map((b: any) => this.normalizeBook(b))
    } catch {
      return []
    }
  }

  async getBooksBySubject(subject: string, limit = 20): Promise<NormalizedEbook[]> {
    try {
      const data = await this.fetchJson<any>(`${OAPEN_API}/search/?subject=${encodeURIComponent(subject)}&per_page=${limit}`)
      return (data.items || []).map((b: any) => this.normalizeBook(b))
    } catch {
      return []
    }
  }
}

export const oapenService = new OapenService()