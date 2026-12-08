'use client'

import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Maximize,
  Minimize,
  Bookmark,
  X,
  MessageCircle,
  Download,
  FileText,
  FileImage,
  FileSpreadsheet,
} from 'lucide-react'
import type { Book, EbookFormat, AccessType, Chapter } from '@/types'
import { ebookService } from '@/services'
import { isBookProxyConfigured } from '@/lib/bookProxy'
import { splitTextIntoChapters } from '@/lib/ebookText'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { PremiumCard } from '@/components/ui/PremiumCard'

type FontFamily = 'serif' | 'sans' | 'mono'
type Width = 'narrow' | 'medium' | 'wide'

const DEFAULT_SETTINGS = {
  fontSize: 18,
  lineSpacing: 1.7,
  width: 'medium' as Width,
  fontFamily: 'serif' as FontFamily,
  theme: 'sepia' as 'dark' | 'light' | 'sepia',
}

const WIDTH_CLASSES: Record<Width, string> = {
  narrow: 'max-w-[42ch] mx-auto',
  medium: 'max-w-[60ch] mx-auto',
  wide: 'max-w-[80ch] mx-auto',
}

const FONT_CLASSES: Record<FontFamily, string> = {
  serif: 'font-serif reading-text',
  sans: 'font-sans reading-text',
  mono: 'font-mono reading-text',
}

const READER_THEME_CLASSES: Record<string, string> = {
  dark: 'reader-dark bg-navy text-cream',
  light: 'reader-light bg-ivory text-charcoal',
  sepia: 'reader-sepia bg-sepia-paper text-sepia-text',
}

type ReaderSettings = typeof DEFAULT_SETTINGS

/** Build a chapter list from the EPUB's table of contents, falling back to the spine. */
function buildEpubChapters(epubBook: any): Chapter[] {
  const toc = epubBook?.navigation?.toc || []
  const flat: { title: string; href: string }[] = []

  const walk = (items: any[]) => {
    for (const item of items) {
      if (item?.href) {
        flat.push({
          title: String(item.label || '').trim() || 'Untitled section',
          href: item.href,
        })
      }
      if (Array.isArray(item?.subitems) && item.subitems.length) walk(item.subitems)
    }
  }
  walk(toc)

  if (flat.length > 1) {
    return flat.map((item, index) => ({
      id: `epub-${index}`,
      title: item.title,
      index,
      content_url: item.href,
    }))
  }

  const spineItems = epubBook?.spine?.items || []
  return spineItems.map((item: any, index: number) => ({
    id: item.idref || `chapter-${index}`,
    title: `Chapter ${index + 1}`,
    index,
    content_url: item.href,
  }))
}

/** Apply the reader's font/theme settings to a live epub.js rendition. */
function applyEpubTheme(rendition: any, settings: ReaderSettings) {
  if (!rendition?.themes) return
  try {
    const fontFamily =
      settings.fontFamily === 'serif'
        ? 'Georgia, "Iowan Old Style", serif'
        : settings.fontFamily === 'mono'
          ? '"SFMono-Regular", Consolas, monospace'
          : 'Inter, system-ui, sans-serif'
    const color =
      settings.theme === 'dark' ? '#f5f0e6' : settings.theme === 'sepia' ? '#4b3f2f' : '#1f2937'

    rendition.themes.fontSize(`${settings.fontSize}px`)
    rendition.themes.font(fontFamily)
    rendition.themes.override('line-height', String(settings.lineSpacing))
    rendition.themes.override('color', color)
    rendition.themes.override('background', 'transparent')
  } catch {
    // Rendition may not be ready yet.
  }
}

interface BookReaderProps {
  book: Book
  onProgressUpdate?: (progress: number, chapterIndex: number, totalChapters: number) => void
}

export function BookReader({ book, onProgressUpdate }: BookReaderProps) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const { key } = useParams()

  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [chapterIndex, setChapterIndex] = useState(0)
  const [tocOpen, setTocOpen] = useState(false)
  const [fullScreen, setFullScreen] = useState(false)
  const [bookmarkSaved, setBookmarkSaved] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Ebook-specific state
  const [epubBook, setEpubBook] = useState<any>(null)
  const [epubChapters, setEpubChapters] = useState<Chapter[]>([])
  const [epubReady, setEpubReady] = useState(false)
  const [renderRef, setRenderRef] = useState<HTMLDivElement | null>(null)
  const [currentLocation, setCurrentLocation] = useState<{ start: string; end: string } | null>(null)
  const [pdfDoc, setPdfDoc] = useState<any>(null)
  const [pdfPage, setPdfPage] = useState(1)
  const [pdfTotalPages, setPdfTotalPages] = useState(0)
  const [pdfRenderRef, setPdfRenderRef] = useState<HTMLDivElement | null>(null)

  const epubRendererRef = useRef<any>(null)
  const pdfRendererRef = useRef<any>(null)

  const format = book.ebook_format as EbookFormat | undefined
  const accessType = book.access_type as AccessType | undefined
  const canRead = accessType === 'full_text' || book.availability_type === 'public_domain' || book.availability_type === 'open_access'
  const ebookFileUrl = book.ebook_file_url || book.full_text_url || null

  const chapters = epubChapters.length > 0 ? epubChapters : (book.chapters || [{ id: 'full', title: 'Full Text', index: 0, content: '' }])
  const chapter = chapters[chapterIndex]
  const progress = chapters.length > 0 ? Math.round(((chapterIndex + 1) / chapters.length) * 100) : 0

  // Load ebook on mount
  useEffect(() => {
    if (!key || !ebookFileUrl || !canRead) return

    loadEbook()
  }, [key, ebookFileUrl, canRead, format])

  const loadEbook = async () => {
    if (!ebookFileUrl) return

    // Reset any previously rendered book before loading a new one.
    try {
      epubRendererRef.current?.destroy?.()
    } catch {}
    try {
      epubBook?.destroy?.()
    } catch {}
    epubRendererRef.current = null
    setEpubReady(false)
    setEpubBook(null)
    setEpubChapters([])

    setLoading(true)
    setError(null)

    try {
      if (format === 'epub') {
        await loadEpub(ebookFileUrl)
      } else if (format === 'pdf') {
        await loadPdf(ebookFileUrl)
      } else {
        // TXT or HTML - fetch text content
        await loadText(ebookFileUrl)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load ebook')
      toast('Failed to load ebook', err.message || 'Please try again later.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const loadEpub = async (url: string) => {
    try {
      // Dynamic import of epub.js to avoid SSR issues
      const epubModule: any = await import('epubjs')
      const createEpub = epubModule.default || epubModule.Epub

      const loaded = createEpub(url, { restore: false })
      await loaded.ready

      const nextChapters = buildEpubChapters(loaded)
      setEpubBook(loaded)
      setEpubChapters(nextChapters)

      // Restore the last chapter we showed for this book (clamped to the TOC).
      const saved = localStorage.getItem(`throught-the-books_epub_pos_${key}`)
      if (saved) {
        try {
          const data = JSON.parse(saved)
          if (data.chapterIndex !== undefined) {
            const lastIndex = Math.max(0, nextChapters.length - 1)
            setChapterIndex(Math.min(Math.max(0, Number(data.chapterIndex) || 0), lastIndex))
          }
          if (data.settings) setSettings(data.settings)
        } catch {}
      }
    } catch (err: any) {
      throw new Error(`EPUB load failed: ${err.message}`)
    }
  }

  const loadPdf = async (url: string) => {
    try {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version || '3.11.174'}/pdf.worker.js`

      const loadingTask = pdfjs.getDocument({ url })
      const doc = await loadingTask.promise
      setPdfDoc(doc)
      setPdfTotalPages(doc.numPages)

      // Load saved page
      const saved = localStorage.getItem(`throught-the-books_pdf_pos_${key}`)
      if (saved) {
        try {
          const data = JSON.parse(saved)
          if (data.page) setPdfPage(data.page)
        } catch {}
      }

      renderPdfPage(pdfPage)
    } catch (err: any) {
      throw new Error(`PDF load failed: ${err.message}`)
    }
  }

  const renderPdfPage = async (pageNum: number) => {
    if (!pdfDoc || !pdfRenderRef) return

    try {
      const page = await pdfDoc.getPage(pageNum)
      const viewport = page.getViewport({ scale: 1.5 })

      // Clear previous
      pdfRenderRef.innerHTML = ''

      const canvas = document.createElement('canvas')
      canvas.width = viewport.width
      canvas.height = viewport.height
      pdfRenderRef.appendChild(canvas)

      const renderContext = {
        canvasContext: canvas.getContext('2d') as CanvasRenderingContext2D,
        viewport,
      }

      await page.render(renderContext).promise
      savePosition()
    } catch (err: any) {
      console.warn('PDF page render failed:', err.message)
    }
  }

  const loadText = async (url: string) => {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Failed to fetch text: ${res.status}`)
      const text = await res.text()

      if (format === 'html') {
        setEpubChapters([{ id: 'full', title: 'Full Text', index: 0, content: text }])
        return
      }

      const textChapters = splitTextIntoChapters(text)
      setEpubChapters(
        textChapters.length > 0
          ? textChapters
          : [{ id: 'full', title: 'Full Text', index: 0, content: text }]
      )
    } catch (err: any) {
      const hint = isBookProxyConfigured()
        ? ''
        : ' Configure VITE_BOOK_PROXY_URL (deploy supabase/functions/book-file) so the browser can fetch external book files.'
      throw new Error(`Text load failed: ${err.message}.${hint}`)
    }
  }

  const savePosition = useCallback(() => {
    if (!key) return
    const positionData = {
      chapterIndex,
      settings,
      bookmarkSaved,
      page: pdfPage,
    }
    localStorage.setItem(`throught-the-books_pos_${key}`, JSON.stringify(positionData))

    // Also save to Supabase if authenticated
    if (user) {
      // Note: Supabase sync would be handled by the parent page via onProgressUpdate
      onProgressUpdate?.(progress, chapterIndex, chapters.length)
    }
  }, [key, chapterIndex, settings, bookmarkSaved, pdfPage, progress, chapters.length, user, onProgressUpdate])

  useEffect(() => {
    savePosition()
  }, [savePosition])

  useEffect(() => {
    if (!key) return
    const saved = localStorage.getItem(`throught-the-books_pos_${key}`)
    if (saved) {
      try {
        const data = JSON.parse(saved)
        if (data.chapterIndex !== undefined) setChapterIndex(data.chapterIndex)
        if (data.settings) setSettings(data.settings)
        setBookmarkSaved(!!data.bookmarkSaved)
        if (data.page !== undefined) setPdfPage(data.page)
      } catch {}
    }
  }, [key])

  useEffect(() => {
    const root = document.getElementById('reader-root')
    if (root) {
      root.className = `min-h-screen flex flex-col reader-theme ${READER_THEME_CLASSES[settings.theme]}`
    }
  }, [settings.theme])

  const toggleBookmark = () => {
    setBookmarkSaved((prev) => {
      const next = !prev
      localStorage.setItem(`throught-the-books_bm_${key}`, JSON.stringify({ chapterIndex, page: pdfPage }))
      toast(next ? 'Bookmark saved' : 'Bookmark removed', undefined, 'info')
      return next
    })
  }

  const goPrev = () => {
    if (format === 'pdf') {
      if (pdfPage > 1) setPdfPage((p) => p - 1)
    } else {
      if (chapterIndex > 0) setChapterIndex((p) => p - 1)
    }
  }

  const goNext = () => {
    if (format === 'pdf') {
      if (pdfPage < pdfTotalPages) setPdfPage((p) => p + 1)
    } else {
      if (chapterIndex < chapters.length - 1) setChapterIndex((p) => p + 1)
    }
  }

  const fontSizePx = `${settings.fontSize}px`
  const lineHeight = settings.lineSpacing

  // Create the epub.js rendition once its container has mounted.
  useEffect(() => {
    if (format !== 'epub' || !epubBook || !renderRef || epubReady) return

    try {
      const rendition = epubBook.renderTo(renderRef, {
        width: '100%',
        height: '100%',
        flow: 'scrolled-doc',
        allowScriptedContent: false,
      })
      epubRendererRef.current = rendition
      applyEpubTheme(rendition, settings)
      setEpubReady(true)
    } catch (err: any) {
      console.warn('EPUB init failed:', err?.message)
      setError('Failed to open this EPUB file.')
    }
  }, [format, epubBook, renderRef, epubReady])

  // Show the selected chapter whenever it changes.
  useEffect(() => {
    if (format !== 'epub' || !epubReady) return
    const href = epubChapters[chapterIndex]?.content_url
    if (!href) return

    try {
      const result = epubRendererRef.current?.display(href)
      if (result?.catch) result.catch(() => {})
    } catch (err: any) {
      console.warn('EPUB chapter display failed:', err?.message)
    }
  }, [chapterIndex, epubChapters, format, epubReady])

  // Re-apply font/spacing/theme to the live rendition.
  useEffect(() => {
    if (format !== 'epub' || !epubReady) return
    applyEpubTheme(epubRendererRef.current, settings)
  }, [settings, format, epubReady])

  // Release the rendition and book when leaving the reader.
  useEffect(() => {
    return () => {
      try {
        epubRendererRef.current?.destroy?.()
      } catch {}
      try {
        epubBook?.destroy?.()
      } catch {}
    }
  }, [epubBook])

  // Handle PDF page change
  useEffect(() => {
    if (format === 'pdf' && pdfRenderRef) {
      renderPdfPage(pdfPage)
    }
  }, [pdfPage, format, pdfRenderRef])

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-navy dark:bg-navy-900 sepia:bg-navy-900 text-white p-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 mb-6">
            <FileText className="w-8 h-8" />
          </div>
          <h2 className="serif font-bold text-2xl text-white mb-4 underline-gold">Unable to Load Book</h2>
          <p className="text-white/70 mb-6">{error}</p>
          <Link to={`/books/${key}`} className="btn-primary btn-glow inline-block">
            <BookOpen className="w-4 h-4 mr-2" /> Back to Details
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div id="reader-root" className={`min-h-screen flex flex-col ${READER_THEME_CLASSES[settings.theme]}`}>
      <header className="sticky top-0 z-30 border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-ivory/95 dark:bg-navy/95 sepia:bg-sepia-paper/95 backdrop-blur-md px-4 py-3 flex flex-col lg:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-brand-50 transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <Link to={`/books/${key}`} className="text-sm font-medium text-charcoal dark:text-cream sepia:text-sepia-text hover:text-brand-500 dark:hover:text-blue-400 sepia:hover:text-brand-600 transition-colors truncate max-w-xs underline-gold">
            {chapter?.title || 'Reading'}
          </Link>
        </div>

        <div className="flex items-center gap-2 flex-1 lg:flex-none justify-center lg:justify-end px-4">
          <div className="flex items-center gap-2">
            <button onClick={goPrev} disabled={format === 'pdf' ? pdfPage === 1 : chapterIndex === 0} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 disabled:opacity-40 disabled:pointer-events-none transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={goNext} disabled={format === 'pdf' ? pdfPage >= pdfTotalPages : chapterIndex >= chapters.length - 1} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 disabled:opacity-40 disabled:pointer-events-none transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="w-px h-6 bg-ink-300 dark:bg-ink-700 sepia:bg-sepia-text/40 mx-2 hidden lg:block" />
          <button onClick={toggleBookmark} className={`p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all ${bookmarkSaved ? 'text-navy bg-gold-50 glow-gold' : ''} dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 dark:${bookmarkSaved ? 'text-cream bg-brand-500/30 glow-blue' : ''} sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40 sepia:${bookmarkSaved ? 'text-brand-600 bg-gold-50/40' : ''}`} aria-label="Bookmark">
            <Bookmark className="w-5 h-5" fill={bookmarkSaved ? 'currentColor' : 'none'} />
          </button>
          <button onClick={() => setTocOpen((o) => !o)} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40">
            <List className="w-5 h-5" />
          </button>
          <Link to={`/books/${key}/assistant`} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40" title="Ask assistant">
            <MessageCircle className="w-5 h-5" />
          </Link>
          <button onClick={() => setSettingsOpen((o) => !o)} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40" title="Reading settings">
            <span className="text-xs font-medium">A</span>
          </button>
          <button onClick={() => setFullScreen((f) => !f)} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40">
            {fullScreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>
          <button className="p-2.5 rounded-xl text-warm-gray hover:bg-gold-50 transition-all lg:hidden dark:text-cream dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:bg-gold-50/40">
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {fullScreen ? null : (
        <div className="lg:hidden border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-ink-50/95 dark:bg-ink-700/95 sepia:bg-sepia-paper/95 backdrop-blur-md px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-warm-gray dark:text-cream sepia:text-sepia-text/80">Reading settings</span>
            <button onClick={() => setTocOpen(false)} className="p-1 rounded-xl text-warm-gray hover:bg-gold-50 transition-colors dark:text-cream dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:bg-gold-50/40">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-5">
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 font-semibold uppercase tracking-wider">Font size</span>
                <span className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-mono">{settings.fontSize}px</span>
              </div>
              <input
                type="range" min="12" max="32" step="2"
                value={settings.fontSize}
                onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })}
                className="w-full h-2 bg-ink-200 dark:bg-ink-800 sepia:bg-sepia-text/30 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
            </div>
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 font-semibold uppercase tracking-wider">Line spacing</span>
                <span className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-mono">{settings.lineSpacing}</span>
              </div>
              <input
                type="range" min="1.2" max="2.4" step="0.1"
                value={settings.lineSpacing}
                onChange={(e) => setSettings({ ...settings, lineSpacing: Number(e.target.value) })}
                className="w-full h-2 bg-ink-200 dark:bg-ink-800 sepia:bg-sepia-text/30 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Reading width</label>
              <select
                value={settings.width}
                onChange={(e) => setSettings({ ...settings, width: e.target.value as Width })}
                className="w-full input-field text-sm"
              >
                <option value="narrow">Narrow</option>
                <option value="medium">Medium</option>
                <option value="wide">Wide</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Font family</label>
              <select
                value={settings.fontFamily}
                onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value as FontFamily })}
                className="w-full input-field text-sm"
              >
                <option value="serif">Serif (Literata)</option>
                <option value="sans">Sans (Inter)</option>
                <option value="mono">Monospace</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Theme</label>
              <select
                value={settings.theme}
                onChange={(e) => setSettings({ ...settings, theme: e.target.value as any })}
                className="w-full input-field text-sm"
              >
                <option value="sepia">Sepia</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-6 md:p-10 relative">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <Skeleton className="h-12 w-32" />
            <p className="mt-4 text-warm-gray dark:text-cream sepia:text-sepia-text/80 text-sm">Loading ebook...</p>
          </div>
        ) : !canRead || !ebookFileUrl ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <BookOpen className="w-10 h-10 text-warm-gray dark:text-cream sepia:text-sepia-text/80 mb-4" />
            <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">No full text available</h3>
            <p className="text-warm-gray text-sm max-w-xs dark:text-cream sepia:text-sepia-text/80">
              This book is not available for full reading. It may be metadata-only or require an external authorized source.
            </p>
            {book.source_url && (
              <Link to={book.source_url} target="_blank" rel="noopener noreferrer" className="mt-4 btn-text">
                View on source platform <Download className="w-4 h-4 ml-2" />
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* EPUB content area */}
            {format === 'epub' && (
              <div className={`${FONT_CLASSES[settings.fontFamily]} reader-body text-[${fontSizePx}] leading-[${lineHeight}] ${WIDTH_CLASSES[settings.width]}`}>
                <div
                  ref={setRenderRef}
                  className="reader-content min-h-[60vh] h-[75vh]"
                />
              </div>
            )}

            {/* PDF content area */}
            {format === 'pdf' && (
              <div className="flex flex-col items-center justify-center min-h-[600px]">
                <div ref={setPdfRenderRef} className="max-w-full w-full" />
                <div className="mt-4 text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70">
                  Page {pdfPage} of {pdfTotalPages}
                </div>
              </div>
            )}

            {/* TXT/HTML content area */}
            {(format === 'txt' || format === 'html') && chapters[chapterIndex] && (
              <div className={`${FONT_CLASSES[settings.fontFamily]} reader-body text-[${fontSizePx}] leading-[${lineHeight}] ${WIDTH_CLASSES[settings.width]}`}>
                {chapter.content ? (
                  format === 'html' ? (
                    <div className="reader-content" dangerouslySetInnerHTML={{ __html: chapter.content }} />
                  ) : (
                    <div className="reader-content whitespace-pre-wrap">{chapter.content}</div>
                  )
                ) : (
                  <p className="text-warm-gray italic dark:text-cream sepia:text-sepia-text/80">No content available for this chapter.</p>
                )}
              </div>
            )}

            <div className="mt-10 flex items-center justify-between px-4">
              <span className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80">
                {format === 'pdf' ? `Page ${pdfPage} of ${pdfTotalPages}` : `Chapter ${chapterIndex + 1} of ${chapters.length}`}
              </span>
              <div className="flex-1 h-1.5 bg-beige dark:bg-navy/40 sepia:bg-sepia-text/30 rounded overflow-hidden mx-6">
                <div className="h-full bg-brand-500 rounded transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80">{progress}%</span>
            </div>
          </>
        )}
      </main>

      {tocOpen && (
        <div className="fixed inset-0 z-50 bg-ink-950/95 dark:bg-ink-700/95 sepia:bg-sepia-bg/95 backdrop-blur-lg flex flex-col">
          <div className="px-6 py-4 border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 flex items-center justify-between">
            <h3 className="serif font-bold text-charcoal dark:text-cream sepia:text-sepia-text text-lg underline-gold">Table of Contents</h3>
            <button onClick={() => setTocOpen(false)} className="p-2 text-warm-gray hover:text-brand-500 transition-colors dark:text-cream dark:hover:text-blue-400 sepia:text-sepia-text/70 sepia:hover:text-brand-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-2">
            {chapters.map((c) => (
              <button
                key={c.id}
                onClick={() => { setChapterIndex(c.index); setTocOpen(false) }}
                className={`w-full text-left px-4 py-3 rounded-2xl text-sm transition-all ${chapterIndex === c.index ? 'bg-gold-50 text-navy font-medium border border-brand-200 glow-gold dark:bg-brand-500/20 dark:text-cream dark:border-brand-400 sepia:bg-gold-50/40 sepia:text-sepia-text sepia:border-brand-400' : 'text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40'}`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-ink-950/95 dark:bg-ink-700/95 sepia:bg-sepia-bg/95 backdrop-blur-lg flex flex-col">
          <div className="px-6 py-4 border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 flex items-center justify-between">
            <h3 className="serif font-bold text-charcoal dark:text-cream sepia:text-sepia-text text-lg underline-gold">Reading Settings</h3>
            <button onClick={() => setSettingsOpen(false)} className="p-2 text-warm-gray hover:text-brand-500 transition-colors dark:text-cream dark:hover:text-blue-400 sepia:text-sepia-text/70 sepia:hover:text-brand-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 font-semibold uppercase tracking-wider">Font size</span>
                <span className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-mono">{settings.fontSize}px</span>
              </div>
              <input
                type="range" min="12" max="32" step="2"
                value={settings.fontSize}
                onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })}
                className="w-full h-2 bg-ink-200 dark:bg-ink-800 sepia:bg-sepia-text/30 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
            </div>
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 font-semibold uppercase tracking-wider">Line spacing</span>
                <span className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-mono">{settings.lineSpacing}</span>
              </div>
              <input
                type="range" min="1.2" max="2.4" step="0.1"
                value={settings.lineSpacing}
                onChange={(e) => setSettings({ ...settings, lineSpacing: Number(e.target.value) })}
                className="w-full h-2 bg-ink-200 dark:bg-ink-800 sepia:bg-sepia-text/30 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Reading width</label>
              <select
                value={settings.width}
                onChange={(e) => setSettings({ ...settings, width: e.target.value as Width })}
                className="w-full input-field text-sm"
              >
                <option value="narrow">Narrow</option>
                <option value="medium">Medium</option>
                <option value="wide">Wide</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Font family</label>
              <select
                value={settings.fontFamily}
                onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value as FontFamily })}
                className="w-full input-field text-sm"
              >
                <option value="serif">Serif (Literata)</option>
                <option value="sans">Sans (Inter)</option>
                <option value="mono">Monospace</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">Theme</label>
              <select
                value={settings.theme}
                onChange={(e) => setSettings({ ...settings, theme: e.target.value as any })}
                className="w-full input-field text-sm"
              >
                <option value="sepia">Sepia</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}