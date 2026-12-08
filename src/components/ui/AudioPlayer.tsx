import { Headphones, BookOpen } from 'lucide-react'

interface AudioPlayerProps {
  bookTitle: string
  author: string
  coverUrl?: string | null
  currentChapter: string
  totalChapters: number
  currentParagraph: number
  totalParagraphs: number
  playing: boolean
  onPlayPause: () => void
  onPrev: () => void
  onNext: () => void
  onStop: () => void
  rate: number
  onRateChange: (r: number) => void
  voice: string | null
  onVoiceChange: (v: string | null) => void
  volume: number
  onVolumeChange: (v: number) => void
  supported: boolean
  error?: string | null
}

export function AudioPlayer({
  bookTitle,
  author,
  coverUrl,
  currentChapter,
  totalChapters,
  currentParagraph,
  totalParagraphs,
  playing,
  onPlayPause,
  onPrev,
  onNext,
  onStop,
  rate,
  onRateChange,
  voice,
  onVoiceChange,
  volume,
  onVolumeChange,
  supported,
  error,
}: AudioPlayerProps) {
  const progress = totalParagraphs > 0 ? Math.round(((currentParagraph + 1) / totalParagraphs) * 100) : 0

  if (!supported) {
    return (
      <div className="premium-card p-8 text-center glow-soft">
        <div className="w-12 h-12 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mx-auto mb-4">
          <Headphones className="w-6 h-6" />
        </div>
        <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">
          Text-to-speech not supported
        </h3>
        <p className="text-warm-gray text-sm dark:text-cream sepia:text-sepia-text/80">
          Your browser doesn't support the Web Speech API.
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="premium-card p-8 text-center glow-soft">
        <div className="w-8 h-8 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mx-auto mb-4">
          <BookOpen className="w-5 h-5" />
        </div>
        <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">
          {error}
        </h3>
      </div>
    )
  }

  return (
    <div className="premium-card p-6 md:p-8 glow-soft">
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="relative aspect-[2/3] w-24 md:w-32 rounded-2xl overflow-hidden bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex-shrink-0">
          {coverUrl ? (
            <img src={coverUrl} alt={bookTitle} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 text-lg font-serif font-bold">
              {bookTitle.charAt(0)?.toUpperCase() || '?'}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-center md:text-left">
            <p className="text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80 mb-1">
              Listening
            </p>
            <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-1 underline-gold">
              {bookTitle}
            </h3>
            <p className="text-warm-gray text-sm dark:text-cream sepia:text-sepia-text/80">
              by {author}
            </p>
          </div>
          <div className="mt-4 md:mt-6">
            <p className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80 mb-3">
              Chapter {currentChapter} of {totalChapters} &bull; Paragraph {currentParagraph + 1} of {totalParagraphs}
            </p>
            <div className="h-2 w-full bg-beige dark:bg-navy/40 sepia:bg-sepia-text/30 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-brand-500 rounded-full transition-all duration-300 glow-gold"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80">
              <span>{currentParagraph + 1}</span>
              <span>{totalParagraphs}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 md:mt-8 flex flex-col md:flex-row items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onPrev}
            disabled={currentParagraph === 0}
            className="p-3 rounded-xl bg-ivory dark:bg-navy/40 sepia:bg-sepia-text/20 text-charcoal dark:text-cream sepia:text-sepia-text hover:bg-gold-50 hover:text-brand-500 dark:hover:bg-brand-500/40 dark:hover:text-blue-400 sepia:hover:bg-gold-50/40 transition-colors disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Previous paragraph"
          >
            <span className="w-5 h-5">⟨</span>
          </button>
          <button
            onClick={onPlayPause}
            className="p-4 rounded-full bg-brand-500 text-cream shadow-xl hover:bg-brand-600 hover:scale-105 btn-glow transition-all dark:bg-brand-500 dark:text-cream sepia:bg-brand-500 sepia:text-cream"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? (
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><rect width="6" height="14" x="11" y="5" /><rect width="6" height="14" x="7" y="5" /></svg>
            ) : (
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><polygon points="5,3 19,12 5,21" /></svg>
            )}
          </button>
          <button
            onClick={onNext}
            disabled={currentParagraph >= totalParagraphs - 1}
            className="p-3 rounded-xl bg-ivory dark:bg-navy/40 sepia:bg-sepia-text/20 text-charcoal dark:text-cream sepia:text-sepia-text hover:bg-gold-50 hover:text-brand-500 dark:hover:bg-brand-500/40 dark:hover:text-blue-400 sepia:hover:bg-gold-50/40 transition-colors disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Next paragraph"
          >
            <span className="w-5 h-5">⟩</span>
          </button>
          <button onClick={onStop} className="p-3 rounded-xl bg-ivory dark:bg-navy/40 sepia:bg-sepia-text/20 text-charcoal dark:text-cream sepia:text-sepia-text hover:bg-gold-50 hover:text-brand-500 dark:hover:bg-brand-500/40 dark:hover:text-blue-400 sepia:hover:bg-gold-50/40 transition-colors" aria-label="Stop">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><rect width="10" height="10" x="7" y="7" /></svg>
          </button>
        </div>

        <div className="mt-4 md:mt-0 w-full md:w-96 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">
              Speed
            </label>
            <select
              value={rate}
              onChange={(e) => onRateChange(parseFloat(e.target.value))}
              className="w-full input-field text-sm"
            >
              {[0.75, 1, 1.25, 1.5, 1.75, 2].map((r) => (
                <option key={r} value={r}>{r}x</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold mb-2 dark:text-cream sepia:text-sepia-text/80">
              Voice
            </label>
            <select
              value={voice || ''}
              onChange={(e) => onVoiceChange(e.target.value || null)}
              className="w-full input-field text-sm"
            >
              <option value="">Default voice</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
