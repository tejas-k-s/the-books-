import type { NormalizedEbook, EbookSearchResult, EbookProvider } from './ebookService'
import type { EbookFormat, AccessType, Chapter } from '@/types'
import { toBookFileUrl } from '@/lib/bookProxy'

const STANDARD_EBOOKS_API = 'https://api.standardebooks.org/v1'

/**
 * Standard Ebooks integration service.
 * Provides high-quality, professionally formatted EPUB ebooks of public domain literature.
 * All books are public domain in the US - redistribution allowed.
 * Verify copyright status in your jurisdiction (e.g., India).
 */
class StandardEbooksService implements EbookProvider {
  readonly providerName = 'standard_ebooks'

  private async fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'THE BOOKS/1.0 (contact@example.com)',
        'Accept': 'application/json',
      },
    })
    if (!res.ok) throw new Error(`Standard Ebooks API error: ${res.status}`)
    return res.json()
  }

  private normalizeBook(book: any): NormalizedEbook {
    const id = book.id || ''
    const title = book.title || 'Untitled'
    const author = book.author?.name || null
    const description = book.description || null
    const language = book.language || 'en'
    const subjects = book.subjects || []
    const published = book.published || null
    const publication_year = published ? parseInt(String(published).slice(0, 4), 10) : null

    // Standard Ebooks EPUB download URL
    const ebookFileUrl = `https://standardebooks.org/ebooks/${id}/download`

    // Cover URL
    const coverUrl = book.cover?.url || null

    return {
      title,
      author,
      description,
      cover_url: coverUrl,
      language,
      publication_year,
      subjects: subjects.slice(0, 6),
      source_provider: 'standard_ebooks',
      source_book_id: id,
      source_url: `https://standardebooks.org/ebooks/${id}`,
      ebook_format: 'epub',
      ebook_file_url: toBookFileUrl(ebookFileUrl),
      licence_name: 'Public Domain',
      licence_url: 'https://standardebooks.org/license/',
      redistribution_allowed: true,
      access_type: 'full_text',
      isbn: null,
      publisher: ['Standard Ebooks'],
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
      if (query) params.set('search', query)
      params.set('page', String(page))
      params.set('per_page', String(limit))

      const data = await this.fetchJson<any>(`${STANDARD_EBOOKS_API}/ebooks/?${params.toString()}`)

      const books = (data.items || []).map((b: any) => this.normalizeBook(b))

      return {
        books,
        total: data.total || 0,
        page,
        limit,
        totalPages: Math.ceil((data.total || 0) / limit),
      }
    } catch {
      // Fallback: return empty if API is not available
      return { books: [], total: 0, page, limit, totalPages: 0 }
    }
  }

  async getBookById(sourceBookId: string): Promise<NormalizedEbook | null> {
    try {
      const data = await this.fetchJson<any>(`${STANDARD_EBOOKS_API}/ebooks/${sourceBookId}/`)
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
        source: 'standard_ebooks',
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
      const data = await this.fetchJson<any>(`${STANDARD_EBOOKS_API}/ebooks/?per_page=${limit}&sort=popular`)
      return (data.items || []).map((b: any) => this.normalizeBook(b))
    } catch {
      return []
    }
  }

  async getBooksBySubject(subject: string, limit = 20): Promise<NormalizedEbook[]> {
    try {
      const data = await this.fetchJson<any>(`${STANDARD_EBOOKS_API}/ebooks/?search=${encodeURIComponent(subject)}&per_page=${limit}`)
      return (data.items || []).map((b: any) => this.normalizeBook(b))
    } catch {
      return []
    }
  }
}

export const standardEbooksService = new StandardEbooksService()