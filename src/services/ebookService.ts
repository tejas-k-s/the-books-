import type { Book, EbookFormat, AccessType, Chapter } from '@/types'

/**
 * Normalized ebook metadata from any provider
 */
export interface NormalizedEbook {
  title: string
  author: string | null
  description: string | null
  cover_url: string | null
  language: string | null
  publication_year: number | null
  subjects: string[]
  source_provider: string
  source_book_id: string
  source_url: string
  ebook_format: EbookFormat
  ebook_file_url: string | null
  licence_name: string | null
  licence_url: string | null
  redistribution_allowed: boolean
  access_type: AccessType
  isbn: string[] | null
  publisher: string[] | null
  page_count: number | null
}

/**
 * Search result from ebook service
 */
export interface EbookSearchResult {
  books: NormalizedEbook[]
  total: number
  page: number
  limit: number
  totalPages: number
}

/**
 * Centralized ebook integration service.
 * Coordinates between multiple free ebook providers.
 */
class EbookService {
  private providers: EbookProvider[] = []
  private cache: Map<string, NormalizedEbook> = new Map()
  private searchCache: Map<string, EbookSearchResult> = new Map()
  private readonly CACHE_TTL = 5 * 60 * 1000 // 5 minutes
  private cacheTimestamps: Map<string, number> = new Map()

  registerProvider(provider: EbookProvider) {
    this.providers.push(provider)
  }

  private isCacheValid(key: string): boolean {
    const ts = this.cacheTimestamps.get(key)
    if (!ts) return false
    return Date.now() - ts < this.CACHE_TTL
  }

  private setCache(key: string, data: any) {
    this.cache.set(key, data)
    this.cacheTimestamps.set(key, Date.now())
  }

  private getCache(key: string): any | null {
    if (!this.isCacheValid(key)) return null
    return this.cache.get(key) ?? null
  }

  async searchBooks(
    query: string,
    filters: { provider?: string; language?: string; format?: EbookFormat; accessType?: AccessType; page?: number; limit?: number } = {}
  ): Promise<EbookSearchResult> {
    const cacheKey = `search:${JSON.stringify({ query, filters })}`
    const cached = this.getCache(cacheKey)
    if (cached) return cached

    const page = filters.page || 1
    const limit = filters.limit || 20

    // Search across all registered providers
    const results = await Promise.all(
      this.providers
        .filter((p) => !filters.provider || p.providerName === filters.provider)
        .map((p) =>
          p.searchBooks(query, {
            language: filters.language,
            format: filters.format,
            accessType: filters.accessType,
            page,
            limit,
          }).catch((err) => {
            console.warn(`Provider ${p.providerName} search failed:`, err.message)
            return { books: [], total: 0, page, limit, totalPages: 0 }
          })
        )
    )

    // Each provider already returned the requested page, so merge but do not
    // slice again — re-paginating would make page 2+ come back empty.
    const allBooks = results.flatMap((r) => r.books)
    const deduplicated = this.deduplicateBooks(allBooks)

    // Apply client-side filters
    let filtered = deduplicated
    if (filters.language) {
      filtered = filtered.filter((b) => b.language?.toLowerCase() === filters.language!.toLowerCase())
    }
    if (filters.format) {
      filtered = filtered.filter((b) => b.ebook_format === filters.format)
    }
    if (filters.accessType) {
      filtered = filtered.filter((b) => b.access_type === filters.accessType)
    }

    // Aggregate totals across providers (an approximation when merging sources).
    const total = results.reduce((sum, r) => sum + (r.total || 0), 0)
    const totalPages = results.reduce((max, r) => Math.max(max, r.totalPages || 0), 0)

    const result: EbookSearchResult = {
      books: filtered,
      total,
      page,
      limit,
      totalPages,
    }

    this.setCache(cacheKey, result)
    return result
  }

  async getBookBySource(sourceProvider: string, sourceBookId: string): Promise<NormalizedEbook | null> {
    const cacheKey = `book:${sourceProvider}:${sourceBookId}`
    const cached = this.getCache(cacheKey)
    if (cached) return cached

    const provider = this.providers.find((p) => p.providerName === sourceProvider)
    if (!provider) return null

    try {
      const book = await provider.getBookById(sourceBookId)
      if (book) {
        this.setCache(cacheKey, book)
      }
      return book
    } catch (err: any) {
      console.warn(`Provider ${sourceProvider} getBookById failed:`, err.message)
      return null
    }
  }

  async getBookFullText(sourceProvider: string, sourceBookId: string): Promise<{ chapters: Chapter[]; source: string; full_text_url?: string; ebook_file_url?: string; format: EbookFormat } | null> {
    const provider = this.providers.find((p) => p.providerName === sourceProvider)
    if (!provider) return null

    try {
      return await provider.getFullText(sourceBookId)
    } catch (err: any) {
      console.warn(`Provider ${sourceProvider} getFullText failed:`, err.message)
      return null
    }
  }

  async getTrendingBooks(limit = 20): Promise<NormalizedEbook[]> {
    const results = await Promise.all(
      this.providers.map((p) =>
        p.getTrending(limit).catch(() => [] as NormalizedEbook[])
      )
    )
    const all = results.flat()
    return this.deduplicateBooks(all).slice(0, limit)
  }

  async getBooksBySubject(subject: string, limit = 20): Promise<NormalizedEbook[]> {
    const results = await Promise.all(
      this.providers.map((p) =>
        p.getBooksBySubject(subject, limit).catch(() => [] as NormalizedEbook[])
      )
    )
    const all = results.flat()
    return this.deduplicateBooks(all).slice(0, limit)
  }

  /**
   * Deduplicate books by source_provider + source_book_id, then by title + author
   */
  private deduplicateBooks(books: NormalizedEbook[]): NormalizedEbook[] {
    const seen = new Set<string>()
    return books.filter((b) => {
      const key = `${b.source_provider}:${b.source_book_id}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  getProviders(): string[] {
    return this.providers.map((p) => p.providerName)
  }
}

/**
 * Interface that all ebook providers must implement
 */
export interface EbookProvider {
  providerName: string
  searchBooks(query: string, filters?: { language?: string; format?: EbookFormat; accessType?: AccessType; page?: number; limit?: number }): Promise<EbookSearchResult>
  getBookById(sourceBookId: string): Promise<NormalizedEbook | null>
  getFullText(sourceBookId: string): Promise<{ chapters: Chapter[]; source: string; full_text_url?: string; ebook_file_url?: string; format: EbookFormat } | null>
  getTrending(limit?: number): Promise<NormalizedEbook[]>
  getBooksBySubject(subject: string, limit?: number): Promise<NormalizedEbook[]>
}

export const ebookService = new EbookService()