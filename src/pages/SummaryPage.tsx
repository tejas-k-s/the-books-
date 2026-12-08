import { useParams, Link } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  Copy,
  Share2,
  Download,
  Headphones,
  ChevronLeft,
  Quote,
  FileText,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { useBook } from '@/hooks/useBooks'
import { loadBookChapters } from '@/lib/bookText'
import { generateSummaries, type GeneratedSummaries, type ChapterSummary } from '@/lib/summaries'
import {
  loadEditorialSummaries,
  parseEditorialChapters,
  parseEditorialTakeaways,
  type EditorialSummaries,
} from '@/lib/editorialSummaries'

type SummaryKind = '30s' | '2min' | '5min' | 'chapter' | 'takeaways'
type LoadStatus = 'loading' | 'ready' | 'unavailable'
type SourceKind = 'editorial' | 'generated'

const KINDS: SummaryKind[] = ['30s', '2min', '5min', 'chapter', 'takeaways']
const KIND_LABELS: Record<SummaryKind, string> = {
  '30s': '30-Second Summary',
  '2min': '2-Minute Summary',
  '5min': '5-Minute Summary',
  chapter: 'Chapter-Wise Summary',
  takeaways: 'Key Takeaways',
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function SummaryPage() {
  const { key = '' } = useParams()
  const { book, loading: bookLoading } = useBook(key)
  const { toast } = useToast()

  const [active, setActive] = useState<SummaryKind>('30s')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [copied, setCopied] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [editorial, setEditorial] = useState<EditorialSummaries>({})
  const [generated, setGenerated] = useState<GeneratedSummaries | null>(null)

  const loadedKeyRef = useRef<string | null>(null)

  // Load editorial summaries first, then fall back to extracting them from the
  // book's public-domain text when a summary kind is missing.
  useEffect(() => {
    if (bookLoading) return
    if (!key) {
      setStatus('unavailable')
      return
    }
    if (loadedKeyRef.current === key) return
    loadedKeyRef.current = key

    let cancelled = false
    setStatus('loading')
    setGenerated(null)
    setEditorial({})
    setActive('30s')

    ;(async () => {
      const curated = await loadEditorialSummaries(key)
      if (cancelled) return
      setEditorial(curated)

      if (KINDS.every((kind) => curated[kind])) {
        setStatus('ready')
        return
      }

      try {
        const chapters = await loadBookChapters(key, book)
        if (cancelled) return
        if (!chapters) {
          setStatus('unavailable')
          return
        }
        setGenerated(generateSummaries(chapters))
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('unavailable')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [key, book, bookLoading])

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setSpeaking(false)
  }

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  useEffect(() => {
    stopSpeaking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  useEffect(() => {
    stopSpeaking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const editorialContent = editorial[active]
  const generatedContent = generated?.[active]

  const chapterContent: ChapterSummary[] = useMemo(() => {
    if (active !== 'chapter') return []
    if (editorialContent) return parseEditorialChapters(editorialContent)
    return generated?.chapter ?? []
  }, [active, editorialContent, generated])

  const takeawaysContent: string[] = useMemo(() => {
    if (active !== 'takeaways') return []
    if (editorialContent) return parseEditorialTakeaways(editorialContent)
    return generated?.takeaways ?? []
  }, [active, editorialContent, generated])

  const paragraph = useMemo(() => {
    if (active === 'chapter' || active === 'takeaways') return ''
    if (editorialContent) return editorialContent
    return typeof generatedContent === 'string' ? generatedContent : ''
  }, [active, editorialContent, generatedContent])

  const hasContent =
    active === 'chapter'
      ? chapterContent.length > 0
      : active === 'takeaways'
        ? takeawaysContent.length > 0
        : paragraph.length > 0

  const resolvedSource: SourceKind | null = editorialContent ? 'editorial' : hasContent ? 'generated' : null

  const getText = () => {
    if (active === 'chapter') {
      return chapterContent.map((c) => `${c.chapter}: ${c.summary}`).join('\n\n')
    }
    if (active === 'takeaways') {
      return takeawaysContent.map((t, i) => `${i + 1}. ${t}`).join('\n')
    }
    return paragraph
  }

  const copySummary = async () => {
    const text = getText()
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast('Copied', 'Summary copied to your clipboard', 'success')
    } catch {
      toast('Copy failed', 'Your browser blocked clipboard access.', 'error')
    }
  }

  const shareSummary = async () => {
    const text = getText()
    if (!text) return
    const title = book?.title ? `${book.title} — ${KIND_LABELS[active]}` : 'THE BOOKS Summary'
    if (navigator.share) {
      try {
        await navigator.share({ title, text })
        return
      } catch {
        // User cancelled; fall through to clipboard.
      }
    }
    await copySummary()
  }

  const downloadSummary = () => {
    const text = getText()
    if (!text) return
    const heading = `${book?.title ?? 'Book'} — ${KIND_LABELS[active]}`
    const blob = new Blob([`${heading}\n\n${text}\n`], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${slugify(book?.title ?? 'book')}-${active}-summary.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast('Summary saved', 'Downloaded as a text file', 'success')
  }

  const toggleSpeak = () => {
    const text = getText()
    if (!text) return

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast('Not supported', 'Your browser does not support text-to-speech.', 'error')
      return
    }

    if (speaking) {
      stopSpeaking()
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  const toggleChapter = (chapter: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(chapter)) next.delete(chapter)
      else next.add(chapter)
      return next
    })
  }

  const canUseActions = hasContent
  const authorLine = [book?.title, book?.author].filter(Boolean).join(' · ')

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Link
          to={`/books/${key}`}
          className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">
          Summary
        </h1>
      </div>
      {authorLine && (
        <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/80 mb-8 ml-[52px] line-clamp-1">
          {authorLine}
        </p>
      )}

      <div className="premium-card p-1 glow-soft">
        <div className="flex gap-2 p-3 overflow-x-auto scrollbar-hide pb-4">
          {KINDS.map((k) => (
            <button
              key={k}
              onClick={() => setActive(k)}
              className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                active === k
                  ? 'bg-brand-500 text-cream shadow-lg shadow-brand-500/30 glow-gold'
                  : 'bg-ivory text-warm-gray hover:bg-gold-50 hover:text-brand-500 dark:bg-navy dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/40 sepia:bg-sepia-paper/50 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40'
              }`}
            >
              {KIND_LABELS[k]}
            </button>
          ))}
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
            <div>
              <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1 underline-gold">
                {KIND_LABELS[active]}
              </h2>
              {status === 'ready' && resolvedSource === 'editorial' && (
                <p className="text-[11px] text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">
                  Editorially prepared summary • Not AI-generated
                </p>
              )}
              {status === 'ready' && resolvedSource === 'generated' && (
                <p className="text-[11px] text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">
                  Extractive summary • Generated from this book's text
                </p>
              )}
              {status === 'loading' && (
                <p className="text-[11px] text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">
                  Preparing summary…
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={copySummary} disabled={!canUseActions}>
                {copied ? 'Copied!' : (<><Copy className="w-4 h-4 mr-2" />Copy</>)}
              </Button>
              <Button variant="outline" size="sm" onClick={shareSummary} disabled={!canUseActions}>
                <Share2 className="w-4 h-4 mr-2" />Share
              </Button>
              <Button variant="outline" size="sm" onClick={downloadSummary} disabled={!canUseActions}>
                <Download className="w-4 h-4 mr-2" />Save
              </Button>
              <Button size="sm" className="text-xs" onClick={toggleSpeak} disabled={!canUseActions}>
                <Headphones className="w-4 h-4 mr-2" />
                {speaking ? 'Stop' : 'Listen'}
              </Button>
            </div>
          </div>

          {status === 'loading' ? (
            <div className="space-y-3" aria-busy="true">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-10/12" />
              <Skeleton className="h-4 w-9/12" />
              <p className="text-[11px] text-warm-gray dark:text-cream sepia:text-sepia-text/70 pt-2 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading the book's text to build a summary…
              </p>
            </div>
          ) : !hasContent ? (
            <div className="text-center py-10">
              <FileText className="w-10 h-10 text-ink-200 dark:text-ink-700 sepia:text-sepia-text/40 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2">
                No summary available yet
              </h3>
              <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70 max-w-md mx-auto mb-5">
                This book has no editorial summary and its full text could not be loaded for an automatic
                one. That usually means the text is not available as public-domain plain text, or the
                CORS proxy is not configured.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link to={`/books/${key}`}>
                  <Button variant="outline" size="sm">
                    <BookOpen className="w-4 h-4 mr-2" /> Back to book
                  </Button>
                </Link>
                <Link to={`/books/${key}/read`}>
                  <Button size="sm" className="text-xs">
                    <BookOpen className="w-4 h-4 mr-2" /> Try reading it
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {resolvedSource === 'generated' && (
                <p className="text-[11px] text-warm-gray dark:text-cream/80 sepia:text-sepia-text/70 bg-ink-50/60 dark:bg-cream/5 sepia:bg-sepia-text/10 rounded-lg px-3 py-2">
                  No editorial summary for this book yet — showing an extractive summary built from its
                  public-domain text. Every sentence is quoted from the book.
                </p>
              )}

              {active === 'chapter' ? (
                chapterContent.map((c, i) => (
                  <div
                    key={`${c.chapter}-${i}`}
                    className="rounded-2xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 p-5 hover:border-brand-300/50 transition-colors glow-soft"
                  >
                    <button
                      onClick={() => toggleChapter(c.chapter)}
                      className="flex items-center justify-between w-full text-left text-charcoal dark:text-cream sepia:text-sepia-text font-medium text-sm hover:text-brand-500 dark:hover:text-blue-400 sepia:hover:text-brand-600 transition-colors underline-gold"
                      aria-expanded={expanded.has(c.chapter)}
                    >
                      <span>{c.chapter}</span>
                      <span
                        className={`w-4 h-4 rounded-full border text-[10px] flex items-center justify-center transition-transform ${
                          expanded.has(c.chapter)
                            ? 'rotate-180 border-brand-500 text-brand-500 dark:border-brand-400 dark:text-brand-400 sepia:border-brand-600 sepia:text-brand-600'
                            : 'border-brand-300 text-warm-gray dark:border-brand-400 dark:text-cream sepia:border-brand-600 sepia:text-sepia-text/80'
                        }`}
                      >
                        <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </span>
                    </button>
                    {expanded.has(c.chapter) && (
                      <div className="mt-4 pt-4 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 text-charcoal dark:text-cream sepia:text-sepia-text/90 leading-relaxed text-sm">
                        {c.summary}
                      </div>
                    )}
                  </div>
                ))
              ) : active === 'takeaways' ? (
                takeawaysContent.map((t, i) => (
                  <div
                    key={i}
                    className="flex gap-4 rounded-2xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 p-5 glow-soft"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-900/20 sepia:bg-brand-50/30 flex items-center justify-center text-xs font-bold text-brand-600 dark:text-brand-400 sepia:text-brand-700">
                      {i + 1}
                    </div>
                    <p className="text-charcoal dark:text-cream sepia:text-sepia-text/90 leading-relaxed text-sm">
                      {t}
                    </p>
                  </div>
                ))
              ) : (
                <div className="space-y-4">
                  <Quote className="w-6 h-6 text-brand-300 dark:text-brand-400/60 sepia:text-brand-500/50" />
                  <p className="text-charcoal dark:text-cream sepia:text-sepia-text/90 leading-relaxed text-sm">
                    {paragraph}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="mt-10 pt-8 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 flex flex-wrap gap-2 items-center justify-between text-[11px] text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">
            <span>
              {resolvedSource === 'editorial'
                ? 'Source: THE BOOKS editorial summary'
                : resolvedSource === 'generated'
                  ? "Source: Extractive summary from the book's text"
                  : 'Source: not available'}
            </span>
            {book?.author && <span>Attribution: {book.author}</span>}
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-[11px] text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">
        Summaries are editorially written or extracted from legally accessible public-domain text — never
        AI-generated.
      </div>
    </div>
  )
}
