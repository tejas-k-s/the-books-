import { supabase } from '@/lib/supabase'
import type { Summary } from '@/types'

/**
 * Option B: editorially written summaries stored in Supabase.
 *
 * These override the extractive summaries generated in the browser. Summaries
 * are looked up through the `books` table using the Open Library key, so rows
 * are matched whether `external_book_id` is stored as `OL123W` or `/works/OL123W`.
 */

export type SummaryKind = Summary['summary_type']

export type EditorialSummaries = Partial<Record<SummaryKind, string>>

export interface ChapterSummary {
  chapter: string
  summary: string
}

async function findBookId(key: string): Promise<string | null> {
  if (!supabase) return null

  const candidates = Array.from(
    new Set([key, key.replace(/^\/works\//, ''), key.startsWith('/') ? key : `/works/${key}`]),
  )

  for (const externalId of candidates) {
    try {
      const { data } = await supabase
        .from('books')
        .select('id')
        .eq('external_book_id', externalId)
        .limit(1)
        .maybeSingle()
      if (data?.id) return data.id as string
    } catch {
      // Ignore lookup failures; caller falls back to generated summaries.
    }
  }

  return null
}

export async function loadEditorialSummaries(bookKey: string): Promise<EditorialSummaries> {
  if (!supabase || !bookKey) return {}

  try {
    const bookId = await findBookId(bookKey)
    if (!bookId) return {}

    const { data, error } = await supabase
      .from('summaries')
      .select('summary_type, summary_content')
      .eq('book_id', bookId)

    if (error || !data) return {}

    const result: EditorialSummaries = {}
    for (const row of data as { summary_type: SummaryKind; summary_content: string | null }[]) {
      if (row.summary_content?.trim()) result[row.summary_type] = row.summary_content
    }
    return result
  } catch {
    return {}
  }
}

/** An editorial chapter summary can be a JSON array or "Chapter: text" lines. */
export function parseEditorialChapters(content: string): ChapterSummary[] {
  const trimmed = content.trim()

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => ({
            chapter: String(item?.chapter ?? item?.title ?? 'Chapter'),
            summary: String(item?.summary ?? item?.text ?? ''),
          }))
          .filter((item) => item.summary.trim().length > 0)
      }
    } catch {
      // Fall through to line parsing.
    }
  }

  return trimmed
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separator = line.search(/[:\u2013\u2014-]\s/)
      if (separator > 0 && separator < 60) {
        return { chapter: line.slice(0, separator).trim(), summary: line.slice(separator + 1).trim() }
      }
      return { chapter: 'Summary', summary: line }
    })
}

/** Takeaways can be a JSON array, a bulleted list, or one item per line. */
export function parseEditorialTakeaways(content: string): string[] {
  const trimmed = content.trim()

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item)).filter((item) => item.trim().length > 0)
      }
    } catch {
      // Fall through.
    }
  }

  return trimmed
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)
}
