import type { Chapter } from '@/types'

const STOP_WORDS = new Set([
  'a','an','and','are','as','at','be','but','by','for','if','in','into','is','it',
  'its','no','not','of','on','or','such','that','the','their','then','there','these',
  'they','this','to','was','will','with','you','your','i','me','my','myself','we',
  'our','ours','he','him','his','she','her','hers','it','its','them','theirs','what',
  'which','who','whom','whose','where','when','why','how','all','each','few','more',
  'most','other','some','such','only','own','same','so','than','too','very','can',
  'could','should','would','may','might','must','shall','do','does','did','done',
  'have','has','had','having','am','been','being','about','after','before','between',
  'during','through','under','again','further','once','here','there','now','just',
  'don','shouldn','couldn','wouldn','won','isn','aren','haven','hasn','hadn',
])

export function tokenize(text: string): string[] {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
}

function splitSentences(text: string): { text: string; index: number }[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((text, index) => ({ text, index }))
}

function sentenceScore(sentence: string, keywords: string[]): { score: number; matches: string[] } {
  const tokens = tokenize(sentence)
  if (tokens.length === 0) return { score: 0, matches: [] }
  const matches = keywords.filter((k) => tokens.includes(k))
  const coverage = matches.length / Math.max(keywords.length, 1)
  // proximity bonus: cluster of keywords close together boosts score
  let proximity = 0
  if (matches.length > 1) {
    const positions: number[] = []
    tokens.forEach((t, i) => { if (matches.includes(t)) positions.push(i) })
    for (let i = 1; i < positions.length; i++) proximity += 1 / (positions[i] - positions[i - 1])
  }
  const score = coverage * 0.8 + Math.min(proximity * 0.1, 0.2)
  return { score, matches }
}

export interface ReadingAnswer {
  found: boolean
  answer: string
  chapter: string | null
  confidence: number
  sourceSentences: { chapter: string; text: string }[]
  notPresentMessage: string
}

export function answerQuestion(question: string, chapters: Chapter[]): ReadingAnswer {
  const notPresent: ReadingAnswer = {
    found: false,
    answer: '',
    chapter: null,
    confidence: 0,
    sourceSentences: [],
    notPresentMessage: "I couldn't find an answer to that in this book's content. The information may not be present in the available text, or try rephrasing your question.",
  }

  const trimmed = question.trim()
  if (!trimmed) return notPresent

  const keywords = tokenize(trimmed)
  if (keywords.length === 0) return notPresent

  const candidates: { chapter: string; text: string; score: number }[] = []

  for (const chapter of chapters) {
    const content = chapter.content || ''
    if (!content) continue
    const sentences = splitSentences(content)
    for (const { text } of sentences) {
      const { score, matches } = sentenceScore(text, keywords)
      if (score > 0 && matches.length > 0) {
        candidates.push({ chapter: chapter.title, text, score })
      }
    }
  }

  if (candidates.length === 0) return notPresent

  candidates.sort((a, b) => b.score - a.score)
  const top = candidates.slice(0, 4)
  const confidence = Math.min(top[0].score, 1)

  const THRESHOLD = 0.25
  if (confidence < THRESHOLD) return notPresent

  const answer = top.map((c) => c.text).join(' ')
  return {
    found: true,
    answer,
    chapter: top[0].chapter,
    confidence,
    sourceSentences: top.map((c) => ({ chapter: c.chapter, text: c.text })),
    notPresentMessage: notPresent.notPresentMessage,
  }
}
