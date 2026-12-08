import { useParams, useNavigate, Link } from 'react-router-dom'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useFullText } from '@/hooks/useBooks'
import { Play, SkipBack, SkipForward, Square, Headphones, Volume2, ChevronLeft, BookOpen, Speaker } from 'lucide-react'
import { AudioPlayer } from '@/components/ui/AudioPlayer'

const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2]

export function Listen() {
  const { key } = useParams()
  const navigate = useNavigate()
  const { text, meta, loading } = useFullText(key || '')

  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  const supported = !!synth

  const [rate, setRate] = useState(1)
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [volume, setVolume] = useState(1)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [total, setTotal] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const paragraphsRef = useRef<string[]>([])
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    const paras = text ? text.split(/\n\s*\n/).filter((p) => p.trim().length > 0) : []
    paragraphsRef.current = paras
    setTotal(paras.length)
    if (paras.length === 0) setError('No readable text available for this book.')
    return () => { isMounted.current = false; stop() }
  }, [text])

  useEffect(() => {
    if (!supported) return
    const handleVoices = () => setVoices(synth!.getVoices().slice())
    synth!.addEventListener('voiceschanged', handleVoices)
    handleVoices()
    return () => synth!.removeEventListener('voiceschanged', handleVoices)
  }, [supported])

  const stop = useCallback(() => {
    if (!synth) return
    synth.cancel()
    setPlaying(false)
    setPaused(false)
    currentUtteranceRef.current = null
  }, [synth])

  const speak = useCallback((index: number) => {
    if (!synth) return
    stop()
    const para = paragraphsRef.current[index]
    if (!para) return
    const u = new SpeechSynthesisUtterance(para)
    u.rate = rate
    u.volume = volume
    if (voice) u.voice = voice
    u.onstart = () => {
      if (isMounted.current) { setPlaying(true); setPaused(false); setCurrentIndex(index) }
      currentUtteranceRef.current = u
    }
    u.onend = () => {
      if (isMounted.current) {
        currentUtteranceRef.current = null
        if (playing && index < paragraphsRef.current.length - 1) {
          speak(index + 1)
        } else {
          setPlaying(false)
        }
      }
    }
    u.onerror = () => {
      if (isMounted.current) { setPlaying(false); setError('Speech error. Try a different voice or rate.') }
    }
    synth.speak(u)
    setCurrentIndex(index)
  }, [synth, rate, volume, voice, playing])

  const bookTitle = meta?.chapters?.[0]?.title || 'This Book'
  const author = 'Unknown Author'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Link to={`/books/${key}`} className="p-2.5 rounded-xl text-warm-gray hover:text-brand-500 hover:bg-gold-50 transition-all dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/30 sepia:text-sepia-text/70 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">Listen</h1>
      </div>

      <AudioPlayer
        bookTitle={bookTitle}
        author={author}
        coverUrl={null}
        currentChapter="1"
        totalChapters={1}
        currentParagraph={currentIndex}
        totalParagraphs={total}
        playing={playing}
        onPlayPause={() => {
          if (paused) { synth.resume(); setPaused(false); setPlaying(true) }
          else if (playing) { synth.pause(); setPaused(true); setPlaying(false) }
          else speak(currentIndex)
        }}
        onPrev={() => currentIndex > 0 ? speak(currentIndex - 1) : null}
        onNext={() => currentIndex < total - 1 ? speak(currentIndex + 1) : null}
        onStop={stop}
        rate={rate}
        onRateChange={(r) => {
          setRate(r)
          if (currentUtteranceRef.current) currentUtteranceRef.current.rate = r
        }}
        voice={voice?.name || null}
        onVoiceChange={(v) => setVoice(voices.find((v) => v.name === v) || null)}
        volume={volume}
        onVolumeChange={(v) => {
          setVolume(v)
          if (currentUtteranceRef.current) currentUtteranceRef.current.volume = v
        }}
        supported={supported}
        error={error}
      />
    </div>
  )
}
