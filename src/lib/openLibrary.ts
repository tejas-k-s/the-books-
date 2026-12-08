import type { Book, SearchFilters, SearchResult, Chapter } from '@/types'
import { toBookFileUrl, toProxyUrl } from '@/lib/bookProxy'

const BASE = import.meta.env.VITE_OPEN_LIBRARY_BASE_URL || 'https://openlibrary.org'
const COVERS_BASE = 'https://covers.openlibrary.org'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

class OpenLibraryService {
  private async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${BASE}${path}`)
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v) url.searchParams.append(k, v)
      })
    }
    const res = await fetch(toProxyUrl(url.toString()) ?? url.toString(), {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error(`Open Library API error: ${res.status}`)
    return res.json()
  }

  async searchBooks(filters: SearchFilters): Promise<SearchResult> {
    const page = filters.page || 1
    const limit = filters.limit || 20
    const offset = (page - 1) * limit

    const q = filters.query || filters.subject || ''
    const params: Record<string, string> = {
      q,
      limit: String(limit),
      offset: String(offset),
      fields: 'key,title,author_name,first_publish_year,cover_i,subject,language,publish_date,edition_count,ia,ia_collection',
    }

    if (filters.author) params.author = filters.author
    if (filters.language) params.language = filters.language
    if (filters.publish_year) params.publish_year = filters.publish_year

    const data: any = await this.get('/search.json', params)

    const books: Book[] = (data.docs || []).map((doc: any) => ({
      external_book_id: doc.key?.replace('/works/', '') || doc.key,
      key: doc.key,
      title: doc.title || 'Untitled',
      author: doc.author_name?.[0] || null,
      description: null,
      cover_url: doc.cover_i
        ? `${COVERS_BASE}/b/id/${doc.cover_i}-M.jpg`
        : null,
      language: doc.language?.[0] || null,
      publication_year: doc.first_publish_year
        ? parseInt(String(doc.first_publish_year), 10)
        : null,
      subjects: doc.subject ? doc.subject.slice(0, 6) : [],
      source: 'open_library',
      availability_type: 'metadata_only',
      isbn: doc.isbn || null,
      publisher: doc.publisher || null,
    }))

    return {
      books,
      total: data.numFound || 0,
      page,
      limit,
      totalPages: Math.ceil((data.numFound || 0) / limit),
    }
  }

  async getBookByKey(key: string): Promise<Book | null> {
    try {
      const work: any = await this.get(`/works/${key}.json`)
      const editions: any = await this.get(`/works/${key}/editions.json`, {
        limit: '1',
        fields: 'key,title,author_name,cover_i,first_publish_year,language,subject,publishers,isbn,number_of_pages_median',
      })

      const edition = editions.entries?.[0] || {}
      const cover_i = edition.cover_i || work.covers?.[0]

      return {
        key: work.key,
        external_book_id: work.key.replace('/works/', ''),
        title: work.title || edition.title || 'Untitled',
        author: edition.author_name?.[0] || null,
        description: work.description
          ? typeof work.description === 'string'
            ? work.description
            : work.description.value || null
          : null,
        cover_url: cover_i ? `${COVERS_BASE}/b/id/${cover_i}-L.jpg` : null,
        language: edition.language?.[0] || null,
        publication_year: edition.first_publish_year
          ? parseInt(String(edition.first_publish_year), 10)
          : null,
        subjects: edition.subject ? edition.subject.slice(0, 10) : [],
        source: 'open_library',
        availability_type: 'metadata_only',
        isbn: edition.isbn || null,
        publisher: edition.publishers || null,
        page_count: edition.number_of_pages_median || null,
      }
    } catch {
      return null
    }
  }

  async getSubjects(limit = 20): Promise<string[]> {
    try {
      const data: any = await this.get('/subjects.json', { limit: String(limit) })
      return (data.top_subjects || []).map((s: any) => s.name)
    } catch {
      return []
    }
  }

  async getTrending(limit = 20): Promise<Book[]> {
    return this.searchBooks({ query: 'fiction', limit: limit }).then((r) => r.books)
  }

  async getBookFullText(key: string): Promise<{ chapters: Chapter[]; source: string; full_text_url?: string; ebook_file_url?: string; format?: string } | null> {
    // Attempt to locate a public-domain full text via Internet Archive identifiers.
    // Returns null when no legally accessible full text is found.
    try {
      const editions: any = await this.get(`/works/${key}/editions.json`, {
        limit: '5',
        fields: 'key,ia,ia_collection',
      })
      const iaId = editions.entries?.find((e: any) => e.ia)?.ia
      if (!iaId) return null

      // Verify the item exists and is borrowable/full text accessible via metadata.
      const meta: any = await fetch(toProxyUrl(`https://archive.org/metadata/${iaId}`) ?? `https://archive.org/metadata/${iaId}`).then((r) => (r.ok ? r.json() : null))
      if (!meta) return null

      const files = meta.files || []
      const textFile = files.find((f: any) => f.name && (f.name.endsWith('_djvu.txt') || f.name.endsWith('.txt')))
      if (!textFile) return null

      const fileUrl = toBookFileUrl(`https://archive.org/download/${iaId}/${textFile.name}`)

      return {
        chapters: [{ id: 'full', title: 'Full Text', index: 0 }],
        source: 'internet_archive',
        full_text_url: fileUrl ?? undefined,
        ebook_file_url: fileUrl ?? undefined,
        format: 'txt',
      }
    } catch {
      return null
    }
  }
}

export const openLibrary = new OpenLibraryService()
