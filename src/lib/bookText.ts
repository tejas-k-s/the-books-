import type { Book, Chapter } from '@/types'
import { openLibrary } from '@/lib/openLibrary'
import { toProxyUrl } from '@/lib/bookProxy'
import { splitTextIntoChapters } from '@/lib/ebookText'

/**
 * Resolve and download a book's plain text so it can be summarised.
 *
 * Sources, in order:
 *  1. A plain-text URL already attached to the book record.
 *  2. Project Gutenberg (via Gutendex), matched on title + author.
 *  3. Internet Archive (via Open Library editions).
 *
 * EPUB/PDF need a different pipeline and are skipped here (they still work in
 * the reader). Returns `null` when no legally accessible text could be loaded.
 */

type Candidate = { url: string; format: 'txt' | 'html' }

const GUTENDEX_BASE = 'https://gutendex.com'

function isPlainText(url: string, format?: string | null): boolean {
  if (format === 'txt' || format === 'html') return true
  const path = url.split(/[?#]/)[0].toLowerCase()
  return path.endsWith('.txt') || path.endsWith('.htm') || path.endsWith('.html')
}

function stripHtml(html: string): string {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')

  if (typeof DOMParser === 'undefined') {
    return withoutScripts.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  }

  const doc = new DOMParser().parseFromString(withoutScripts, 'text/html')
  return doc.body?.textContent ?? ''
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function lastName(author?: string | null): string | null {
  if (!author) return null
  const cleaned = author.replace(/\(.*?\)/g, ' ').replace(/,.*$/, '').trim()
  const parts = cleaned.split(/\s+/)
  const word = parts[parts.length - 1]
  return word && word.length > 2 ? normalize(word) : null
}

function pickGutenbergFormat(formats: Record<string, string>): Candidate | null {
  const entries = Object.entries(formats || {})
  const find = (predicate: (key: string, value: string) => boolean) =>
    entries.find(([key, value]) => predicate(key.split(';')[0].trim().toLowerCase(), value))

  const plain = find((key, value) => key === 'text/plain' && !/\.zip$/i.test(value))
  if (plain) return { url: plain[1], format: 'txt' }

  const plainAny = find((key) => key.startsWith('text/plain'))
  if (plainAny && !/\.zip$/i.test(plainAny[1])) return { url: plainAny[1], format: 'txt' }

  const html = find((key) => key === 'text/html')
  if (html) return { url: html[1], format: 'html' }

  return null
}

async function findGutenbergCandidate(book: Book | null): Promise<Candidate | null> {
  if (!book?.title) return null

  try {
    const params = new URLSearchParams({ search: book.title })
    const res = await fetch(toProxyUrl(`${GUTENDEX_BASE}/books/?${params.toString()}`) ?? '', {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null

    const data: any = await res.json()
    const books: any[] = Array.isArray(data?.results) ? data.results : []
    if (books.length === 0) return null

    const wantTitle = normalize(book.title).slice(0, 60)
    const wantAuthor = lastName(book.author)

    let best: { score: number; candidate: Candidate } | null = null

    for (const result of books) {
      if (result?.copyright === true) continue

      const candidate = pickGutenbergFormat(result?.formats || {})
      if (!candidate) continue

      const resultTitle = normalize(String(result.title ?? ''))
      const authors = Array.isArray(result.authors)
        ? result.authors.map((a: any) => normalize(String(a?.name ?? ''))).join(' ')
        : ''

      const titleMatch =
        wantTitle.length > 5 &&
        resultTitle.length > 5 &&
        (resultTitle.includes(wantTitle) || wantTitle.includes(resultTitle))
      const authorMatch = !!wantAuthor && authors.includes(wantAuthor)
      if (!titleMatch && !authorMatch) continue

      const language = Array.isArray(result.languages) ? result.languages[0] : null
      // The extractive summariser is English-only; skip other languages.
      if (language && language !== 'en') continue

      const score =
        (titleMatch ? 3 : 0) +
        (authorMatch ? 2 : 0) +
        (language === 'en' ? 1 : 0) +
        (candidate.format === 'txt' ? 1 : 0)

      if (!best || score > best.score) best = { score, candidate }
    }

    return best?.candidate ?? null
  } catch {
    return null
  }
}

async function chaptersFromCandidate({ url, format }: Candidate): Promise<Chapter[] | null> {
  const target = toProxyUrl(url) ?? url
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 45_000)

  try {
    const res = await fetch(target, { signal: controller.signal })
    if (!res.ok) return null
    const text = await res.text()
    if (!text || text.length < 500) return null

    const chapters = format === 'html'
      ? (() => {
          const html = stripHtml(text)
          return html.trim() ? splitTextIntoChapters(html) : null
        })()
      : splitTextIntoChapters(text)

    if (!chapters) return null
    const totalChars = chapters.reduce((sum, chapter) => sum + (chapter.content || '').length, 0)
    return totalChars > 2000 ? chapters : null
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

export async function loadBookChapters(key: string, book: Book | null): Promise<Chapter[] | null> {
  const seen = new Set<string>()
  const direct: Candidate[] = []

  const addDirect = (url?: string | null, format?: string | null) => {
    if (!url || seen.has(url)) return
    if (!isPlainText(url, format)) return
    seen.add(url)
    direct.push({ url, format: format === 'html' ? 'html' : 'txt' })
  }

  // 1. URLs the details API already knows about.
  addDirect(book?.ebook_file_url, book?.ebook_format)
  addDirect(book?.full_text_url, book?.ebook_format)

  for (const candidate of direct) {
    const chapters = await chaptersFromCandidate(candidate)
    if (chapters) return chapters
  }

  // 2. Project Gutenberg, matched on title/author.
  const gutenberg = await findGutenbergCandidate(book)
  if (gutenberg && !seen.has(gutenberg.url)) {
    seen.add(gutenberg.url)
    const chapters = await chaptersFromCandidate(gutenberg)
    if (chapters) return chapters
  }

  // 3. Internet Archive via Open Library editions.
  const fullText = await openLibrary.getBookFullText(key)
  const archive: Candidate[] = []
  const addArchive = (url?: string | null) => {
    if (!url || seen.has(url)) return
    seen.add(url)
    archive.push({ url, format: 'txt' })
  }
  addArchive(fullText?.full_text_url)
  addArchive(fullText?.ebook_file_url)

  for (const candidate of archive) {
    const chapters = await chaptersFromCandidate(candidate)
    if (chapters) return chapters
  }

  return null
}
