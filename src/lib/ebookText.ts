import type { Chapter } from '@/types'

/**
 * Plain-text helpers for public-domain books (mostly Project Gutenberg).
 *
 * Gutenberg `.txt` files are one giant blob with a licence header/footer and
 * headings like "CHAPTER I." — splitting them into chapters gives the reader a
 * real table of contents and a meaningful progress bar.
 */

/** Matches common chapter/section headings on their own short line. */
const HEADING_PATTERN =
  /^(?:(?:chapter|book|part|volume|act|scene|canto|section|letter|stave)\s+(?:[IVXLCDM]+|\d+|[A-Za-z]+)\b.*|(?:prologue|epilogue|introduction|preface|foreword|afterword|conclusion)\b.*)$/i

const GUTENBERG_START = /\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[\s\S]*?\*\*\*/i
const GUTENBERG_END = /\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[\s\S]*?\*\*\*/i

/** Remove the Project Gutenberg licence header/footer, keeping only the work. */
export function stripGutenbergBoilerplate(text: string): string {
  let body = text.replace(/\r\n?/g, '\n')

  const start = body.search(GUTENBERG_START)
  if (start >= 0) {
    const match = body.match(GUTENBERG_START)
    body = body.slice(start + (match?.[0].length ?? 0))
  }

  const end = body.search(GUTENBERG_END)
  if (end >= 0) body = body.slice(0, end)

  return body.replace(/^\n+|\n+$/g, '')
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

/**
 * Split plain text into chapters. Falls back to a single "Full Text" chapter
 * when fewer than `minChapters` headings are found.
 */
export function splitTextIntoChapters(raw: string, opts?: { minChapters?: number }): Chapter[] {
  const text = stripGutenbergBoilerplate(raw)
  if (!text) return []

  const lines = text.split('\n')
  const starts: { line: number; title: string }[] = []

  lines.forEach((line, lineIndex) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.length > 90) return
    if (HEADING_PATTERN.test(trimmed)) starts.push({ line: lineIndex, title: trimmed })
  })

  const minChapters = opts?.minChapters ?? 2
  if (starts.length < minChapters) {
    return [
      {
        id: 'full',
        title: 'Full Text',
        index: 0,
        content: text,
        word_count: countWords(text),
      },
    ]
  }

  const chapters: Chapter[] = []

  const frontMatter = lines.slice(0, starts[0].line).join('\n').trim()
  if (frontMatter) {
    chapters.push({
      id: 'front-matter',
      title: 'Front Matter',
      index: 0,
      content: frontMatter,
      word_count: countWords(frontMatter),
    })
  }

  starts.forEach((start, i) => {
    const endLine = i + 1 < starts.length ? starts[i + 1].line : lines.length
    const content = lines.slice(start.line, endLine).join('\n').trim()
    if (!content) return

    chapters.push({
      id: `chapter-${i}`,
      title: start.title,
      index: chapters.length,
      content,
      word_count: countWords(content),
    })
  })

  return chapters
}

/**
 * Fetch a plain-text book and return it as chapters. `url` should already be
 * proxy-wrapped (see `toBookFileUrl`) so the browser is allowed to fetch it.
 */
export async function fetchPlainTextChapters(url: string): Promise<Chapter[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to load book text (${res.status})`)
  const text = await res.text()
  return splitTextIntoChapters(text)
}
