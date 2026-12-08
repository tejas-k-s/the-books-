import type { Chapter } from '@/types'
import { tokenize } from '@/lib/readingAssistant'

/**
 * Extractive summarisation for public-domain books.
 *
 * No AI, no API calls: sentences are scored with classic term-frequency
 * statistics (a lightweight version of the "summarise by salient sentences"
 * approach) and selected with a per-chapter diversity cap so one chapter
 * cannot dominate a summary.
 *
 * The result is honest to describe as an extractive summary: every sentence is
 * taken verbatim from the book.
 */

export interface ChapterSummary {
  chapter: string
  summary: string
}

export interface GeneratedSummaries {
  '30s': string
  '2min': string
  '5min': string
  chapter: ChapterSummary[]
  takeaways: string[]
}

interface Sentence {
  text: string
  chapterIndex: number
  chapterTitle: string
  order: number
  positionInChapter: number
  score: number
  tokens: string[]
}

const MIN_SENTENCE_CHARS = 35
const MAX_SENTENCE_CHARS = 320

/** Word budgets for each summary depth. */
const WORD_BUDGETS = {
  '30s': 85,
  '2min': 340,
  '5min': 900,
} as const

/** How many sentences one chapter may contribute to each summary. */
const CHAPTER_CAPS = {
  '30s': 1,
  '2min': 2,
  '5min': 4,
} as const

const BOILERPLATE = /project gutenberg|gutenberg\.org|gutenberg-tm|licen[cs]e|copyright notice|all rights reserved/i

/** Titles that are not part of the story and should not be summarised. */
function isFrontMatterTitle(title: string): boolean {
  const cleaned = title
    .trim()
    .toLowerCase()
    .replace(/[.:;,\u2014\u2013-]+$/g, '')
    .replace(/\s+/g, ' ')
  return /^(front matter|table of contents|contents|preface( to .*)?|introduction|dedication|acknowledg(e)?ments|notes?|appendix)$/.test(
    cleaned,
  )
}

function clean(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/^[\s"'“”‘’\-–—*_]+/, '')
    .trim()
}

const ABBREVIATIONS =
  /\b(Mr|Mrs|Ms|Dr|St|Prof|Sr|Jr|Capt|Col|Gen|Lt|Sgt|Rev|Hon|vs|etc|No|Vol|Ch|pp?)\.\s+/g

function splitSentences(text: string): string[] {
  const normalised = text.replace(/\r\n?/g, '\n')
  const parts: string[] = []

  for (const block of normalised.split(/\n{2,}/)) {
    // Protect common abbreviations (Mr., Dr., etc.) from the sentence split.
    const blockText = block
      .replace(ABBREVIATIONS, '$1\u0000 ')
      .replace(/\s+/g, ' ')
      .trim()
    if (!blockText) continue
    // Sentence punctuation followed by whitespace (lookbehind keeps the mark).
    const sentences = blockText.split(/(?<=[.!?])["'”’]?\s+/)
    parts.push(...sentences.map((sentence) => sentence.replace(/\u0000/g, '.')))
  }

  return parts
}

function isUsableSentence(text: string): boolean {
  if (text.length < MIN_SENTENCE_CHARS || text.length > MAX_SENTENCE_CHARS) return false
  if (!/[A-Za-z]/.test(text)) return false
  if (BOILERPLATE.test(text)) return false
  // Skip obvious headers / numbering / fragments.
  if (/^[^a-zA-Z]*$/.test(text)) return false
  if (/\b(?:page|chapter|volume|book)\s+[ivxlcdm\d]+\b/i.test(text) && text.split(/\s+/).length < 8) return false
  return true
}

function collectSentences(chapters: Chapter[]): { sentences: Sentence[]; weights: Map<string, number> } {
  const termFrequency = new Map<string, number>()
  const sentences: Sentence[] = []
  let order = 0

  chapters.forEach((chapter, chapterIndex) => {
    const content = chapter.content || ''
    if (!content) return

    let positionInChapter = 0
    for (const raw of splitSentences(content)) {
      const text = clean(raw)
      if (!isUsableSentence(text)) continue

      const tokens = tokenize(text)
      if (tokens.length < 6) continue

      new Set(tokens).forEach((token) => {
        termFrequency.set(token, (termFrequency.get(token) ?? 0) + 1)
      })

      sentences.push({
        text,
        chapterIndex,
        chapterTitle: chapter.title,
        order: order++,
        positionInChapter: positionInChapter++,
        score: 0,
        tokens,
      })
    }
  })

  // Log-damped term weights: very common words stop dominating.
  const weights = new Map<string, number>()
  termFrequency.forEach((count, token) => {
    weights.set(token, Math.log(1 + count))
  })

  return { sentences, weights }
}

function scoreSentence(sentence: Sentence, weights: Map<string, number>): number {
  const unique = new Set(sentence.tokens)
  let total = 0
  unique.forEach((token) => {
    total += weights.get(token) ?? 0
  })
  // Normalise by length so long rambling sentences don't win by size alone.
  const normalised = total / Math.sqrt(sentence.tokens.length)
  // Small bonus for sentences that open with a capital and look declarative.
  const declarative = /^[A-Z"“']/.test(sentence.text) ? 1.05 : 1
  // Topic sentences (early in a chapter) tend to introduce what follows.
  const positional =
    sentence.positionInChapter === 0 ? 1.15 : sentence.positionInChapter < 3 ? 1.08 : 1
  return normalised * declarative * positional
}

function similarity(a: Sentence, b: Sentence): number {
  const setA = new Set(a.tokens)
  const setB = new Set(b.tokens)
  if (setA.size === 0 || setB.size === 0) return 0
  let intersection = 0
  setA.forEach((token) => {
    if (setB.has(token)) intersection += 1
  })
  return intersection / (setA.size + setB.size - intersection)
}

function isDuplicate(sentence: Sentence, chosen: Sentence[]): boolean {
  return chosen.some((existing) => similarity(sentence, existing) > 0.55)
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

function selectSentences(
  sentences: Sentence[],
  budget: number,
  chapterCap: number,
): Sentence[] {
  if (sentences.length === 0) return []

  const ranked = [...sentences].sort((a, b) => b.score - a.score)
  const chosen: Sentence[] = []
  const perChapter = new Map<number, number>()
  const minSentences = budget <= 100 ? 3 : budget <= 400 ? 6 : 10
  const hardCap = budget * 1.4
  let words = 0

  for (const sentence of ranked) {
    if (words >= budget && chosen.length >= minSentences) break
    const used = perChapter.get(sentence.chapterIndex) ?? 0
    if (used >= chapterCap) continue
    const length = wordCount(sentence.text)
    // Once the minimum sentence count is met, prefer shorter sentences that
    // still fit the hard cap rather than stopping outright.
    if (chosen.length >= minSentences && words + length > hardCap) continue
    if (isDuplicate(sentence, chosen)) continue

    chosen.push(sentence)
    words += length
    perChapter.set(sentence.chapterIndex, used + 1)
  }

  // Keep original reading order so summaries flow naturally.
  return chosen.sort((a, b) => a.order - b.order)
}

function joinSentences(sentences: Sentence[]): string {
  return sentences.map((s) => s.text).join(' ')
}

/**
 * The 30-second summary is a narrative taster: the opening sentence of the
 * first story chapter plus the strongest sentence from the middle and closing
 * thirds of the book. That beats three random high-frequency sentences for
 * giving a sense of the story's arc.
 */
function selectNarrative(sentences: Sentence[]): Sentence[] {
  if (sentences.length === 0) return []

  const ordered = [...sentences].sort((a, b) => a.order - b.order)
  const story = ordered.filter((sentence) => !isFrontMatterTitle(sentence.chapterTitle))
  if (story.length === 0) return selectSentences(ordered, WORD_BUDGETS['30s'], CHAPTER_CAPS['30s'])

  const firstChapter = story[0].chapterIndex
  const opening =
    story.find((sentence) => sentence.chapterIndex === firstChapter) ?? story[0]

  // Mildly prefer tighter sentences so the summary stays near 30 seconds.
  const rank = (sentence: Sentence) => {
    const length = wordCount(sentence.text)
    const penalty = length > 45 ? 1 / (1 + (length - 45) / 80) : 1
    return sentence.score * penalty
  }

  const size = story.length
  const cuts = [Math.ceil(size / 3), Math.ceil((size * 2) / 3)]
  const buckets = [story.slice(0, cuts[0]), story.slice(cuts[0], cuts[1]), story.slice(cuts[1])]

  const chosen: Sentence[] = [opening]
  for (const bucket of [buckets[1], buckets[2]]) {
    const best = [...bucket]
      .sort((a, b) => rank(b) - rank(a))
      .find(
        (candidate) =>
          !isDuplicate(candidate, chosen) &&
          !chosen.some((picked) => picked.chapterIndex === candidate.chapterIndex),
      )
    if (best) chosen.push(best)
  }

  if (chosen.length < 3) {
    for (const candidate of [...story].sort((a, b) => rank(b) - rank(a))) {
      if (chosen.length >= 3) break
      if (chosen.includes(candidate) || isDuplicate(candidate, chosen)) continue
      chosen.push(candidate)
    }
  }

  return chosen.sort((a, b) => a.order - b.order)
}

function buildChapterSummaries(
  chapters: Chapter[],
  allSentences: Sentence[],
): ChapterSummary[] {
  const byChapter = new Map<number, Sentence[]>()
  allSentences.forEach((sentence) => {
    const list = byChapter.get(sentence.chapterIndex) ?? []
    list.push(sentence)
    byChapter.set(sentence.chapterIndex, list)
  })

  const summaries: ChapterSummary[] = []

  chapters.forEach((chapter, index) => {
    // Skip non-narrative front matter when listing chapter summaries.
    if (isFrontMatterTitle(chapter.title)) return

    const sentences = byChapter.get(index)
    if (!sentences?.length) return

    const chapterWords = sentences.reduce((sum, s) => sum + wordCount(s.text), 0)
    const limit = chapterWords > 6000 ? 3 : chapterWords > 1800 ? 2 : 1

    // Chapter-local term frequency, blended with global salience.
    const localFrequency = new Map<string, number>()
    sentences.forEach((sentence) => {
      new Set(sentence.tokens).forEach((token) => {
        localFrequency.set(token, (localFrequency.get(token) ?? 0) + 1)
      })
    })

    const ranked = [...sentences].sort((a, b) => {
      const local = (s: Sentence) => {
        const unique = new Set(s.tokens)
        let total = 0
        unique.forEach((token) => {
          total += Math.log(1 + (localFrequency.get(token) ?? 0))
        })
        return total / Math.sqrt(s.tokens.length)
      }
      return local(b) * 0.7 + b.score * 0.3 - (local(a) * 0.7 + a.score * 0.3)
    })

    const picked: Sentence[] = []
    for (const sentence of ranked) {
      if (picked.length >= limit) break
      if (isDuplicate(sentence, picked)) continue
      picked.push(sentence)
    }

    if (picked.length === 0) return
    summaries.push({
      chapter: chapter.title,
      summary: joinSentences(picked.sort((a, b) => a.order - b.order)),
    })
  })

  return summaries
}

function buildTakeaways(sentences: Sentence[], chapterCount: number): string[] {
  if (sentences.length === 0) return []

  const ranked = [...sentences].sort((a, b) => b.score - a.score)
  const picked: Sentence[] = []
  const usedChapters = new Set<number>()

  // Prefer one strong sentence per chapter first…
  for (const sentence of ranked) {
    if (picked.length >= 6) break
    if (usedChapters.has(sentence.chapterIndex)) continue
    if (isDuplicate(sentence, picked)) continue
    picked.push(sentence)
    usedChapters.add(sentence.chapterIndex)
  }

  // …then fill gaps if the book has fewer chapters than takeaways.
  if (chapterCount < 6) {
    for (const sentence of ranked) {
      if (picked.length >= 6) break
      if (picked.includes(sentence)) continue
      if (isDuplicate(sentence, picked)) continue
      picked.push(sentence)
    }
  }

  return picked.map((sentence) => {
    const text = sentence.text
    return text.length > 220 ? `${text.slice(0, 217).trimEnd()}…` : text
  })
}

/**
 * Turn chapter text into the five summary styles the UI offers.
 * Returns empty strings/arrays when there is not enough text to summarise.
 */
export function generateSummaries(chapters: Chapter[]): GeneratedSummaries {
  const usable = chapters.filter((chapter) => (chapter.content || '').trim().length > 0)
  const { sentences, weights } = collectSentences(usable)

  sentences.forEach((sentence) => {
    sentence.score = scoreSentence(sentence, weights)
  })

  const summaryFor = (kind: keyof typeof WORD_BUDGETS): string => {
    if (kind === '30s') return joinSentences(selectNarrative(sentences))
    const picked = selectSentences(sentences, WORD_BUDGETS[kind], CHAPTER_CAPS[kind])
    return joinSentences(picked)
  }

  return {
    '30s': summaryFor('30s'),
    '2min': summaryFor('2min'),
    '5min': summaryFor('5min'),
    chapter: buildChapterSummaries(usable, sentences),
    takeaways: buildTakeaways(sentences, usable.length),
  }
}
