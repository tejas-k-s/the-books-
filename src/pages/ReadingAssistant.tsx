import { useParams } from 'react-router-dom'
import { useState, useCallback } from 'react'
import { useFullText } from '@/hooks/useBooks'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { BookOpen, Search, MessageCircle, Copy, AlertCircle, RotateCw } from 'lucide-react'
import { answerQuestion } from '@/lib/readingAssistant'
import type { Chapter } from '@/types'
import { Badge } from '@/components/ui/Badge'

export function ReadingAssistant() {
  const { key } = useParams()
  const { user } = useAuth()
  const { toast } = useToast()
  const { text, meta, loading } = useFullText(key || '')

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<ReturnType<typeof answerQuestion> | null>(null)
  const [asking, setAsking] = useState(false)

  const chapters: Chapter[] = (meta?.chapters || []).map((c: any, i: number) => ({
    id: c.id || `ch-${i}`,
    title: c.title || `Chapter ${i + 1}`,
    content: c.content,
    index: c.index ?? i,
    word_count: c.word_count,
    summary: c.summary,
  }))

  const handleAsk = useCallback(async () => {
    const q = question.trim()
    if (!q) return
    setAsking(true)
    setAnswer(null)
    await new Promise((r) => setTimeout(r, 400))
    const result = answerQuestion(q, chapters)
    setAnswer(result)
    if (result.found) {
      toast('Answer found in the book', undefined, 'success')
    } else {
      toast('No answer found in this book', undefined, 'info')
    }
    setAsking(false)
  }, [question, chapters, toast])

  const handleCopy = () => {
    if (!answer?.answer) return
    navigator.clipboard.writeText(answer.answer)
    toast('Answer copied to clipboard', undefined, 'success')
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-12 h-12 rounded-full bg-brand-50 dark:bg-brand-900/20 sepia:bg-brand-50/30 flex items-center justify-center text-brand-500 dark:text-brand-400 sepia:text-brand-600 mx-auto mb-6 animate-pulse">
          <RotateCw className="w-6 h-6" />
        </div>
        <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/80 text-sm">Loading book content...</p>
      </div>
    )
  }

  if (!text && !meta) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mx-auto mb-6 glow-soft">
          <BookOpen className="w-6 h-6" />
        </div>
        <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">No book content available</h3>
        <p className="text-warm-gray text-sm max-w-xs dark:text-cream sepia:text-sepia-text/80">
          The reading assistant requires full text to answer questions. This book may not have legally accessible full text available.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1 text-gradient-navy underline-gold">Smart Reading Assistant</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80">Ask questions about the book&rsquo;s content. Answers are based only on the available text.</p>
        </div>
        <Badge variant="info">
          Rule-based • No AI API
        </Badge>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="premium-card p-6 glow-soft hover:glow-blue transition-shadow duration-300">
            <div className="flex items-center gap-2.5 mb-5">
              <Search className="w-5 h-5 text-brand-500" />
              <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">Ask a question</h3>
            </div>
            <div className="space-y-4">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. What is the central idea of this chapter? Explain this paragraph in simple English."
                rows={4}
                className="w-full input-field resize-none min-h-[120px]"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleAsk}
                  disabled={asking || !question.trim()}
                  className="btn-primary px-6 py-3 text-sm btn-glow disabled:opacity-50 disabled:pointer-events-none"
                >
                  {asking ? 'Thinking...' : 'Ask'}
                </button>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
              <p className="text-[10px] text-warm-gray uppercase tracking-wider font-semibold mb-3 dark:text-cream sepia:text-sepia-text/80">Try asking</p>
              <div className="flex flex-wrap gap-2.5">
                {['What is the central idea?', 'Explain this in simple terms.', 'What are the key points?', 'Give a practical example.'].map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuestion(q)}
                    className="text-xs bg-ivory hover:bg-gold-50 border border-ink-200/40 rounded-xl px-3 py-1.5 text-warm-gray hover:text-brand-500 transition-all dark:bg-navy/40 dark:border-ink-800 dark:text-cream dark:hover:text-blue-400 dark:hover:bg-brand-500/40 sepia:bg-sepia-paper/50 sepia:border-sepia-text/40 sepia:text-sepia-text/80 sepia:hover:text-brand-600 sepia:hover:bg-gold-50/40"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {answer ? (
            <div className="premium-card p-6 glow-soft">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-5 h-5 text-brand-500" />
                  <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">Answer</h3>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${answer.found ? 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400 sepia:bg-green-50/30 sepia:text-green-700' : 'bg-ivory text-warm-gray dark:bg-navy/40 dark:text-cream sepia:bg-sepia-paper/50 sepia:text-sepia-text/90'}`}>
                    {answer.found ? 'Found in book' : 'Not found'}
                  </span>
                  <button onClick={handleCopy} className="p-2 text-warm-gray hover:text-brand-500 transition-colors dark:text-cream dark:hover:text-blue-400 sepia:text-sepia-text/70 sepia:hover:text-brand-600" title="Copy">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {answer.chapter && (
                <div className="mb-6 flex items-center gap-2 text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80">
                  <span className="w-1 h-1 rounded-full bg-brand-500" />
                  <span className="text-charcoal dark:text-cream sepia:text-sepia-text/90 font-medium">Chapter: {answer.chapter}</span>
                </div>
              )}

              <div className="prose prose-invert max-w-none text-charcoal dark:text-cream sepia:text-sepia-text/90 leading-relaxed mb-6 whitespace-pre-wrap text-sm">
                {answer.found ? answer.answer : answer.notPresentMessage}
              </div>

              {!answer.found && (
                <div className="bg-ivory dark:bg-navy/40 sepia:bg-sepia-paper/50 border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 rounded-2xl p-5 glow-soft">
                  <AlertCircle className="w-4 h-4 text-warm-gray dark:text-cream sepia:text-sepia-text/60 mr-2.5" />
                  <span className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/80">
                    The answer isn&rsquo;t present in the available book text. Try rephrasing your question or asking about a different topic.
                  </span>
                </div>
              )}

              {answer.sourceSentences.length > 0 && (
                <div className="mt-8 pt-6 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
                  <h4 className="text-[10px] text-warm-gray uppercase tracking-wider font-semibold mb-4 dark:text-cream sepia:text-sepia-text/80 underline-gold">Source passages</h4>
                  <div className="space-y-3">
                    {answer.sourceSentences.map((s, i) => (
                      <div key={i} className="bg-ivory dark:bg-navy/40 sepia:bg-sepia-paper/50 border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 rounded-xl p-4 glow-soft">
                        <p className="text-sm text-charcoal dark:text-cream sepia:text-sepia-text/90 leading-relaxed">{s.text}</p>
                        <p className="text-[10px] text-warm-gray dark:text-cream sepia:text-sepia-text/80 mt-2 uppercase tracking-wider font-semibold">— {s.chapter}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
              <div className="w-16 h-16 rounded-2xl bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mb-4 glow-soft">
                <MessageCircle className="w-8 h-8" />
              </div>
              <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2 underline-gold">Ask your first question</h3>
              <p className="text-warm-gray text-sm max-w-xs dark:text-cream sepia:text-sepia-text/80">
                Type a question about the book to get an answer based on its content.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-12 premium-card p-6 glow-soft">
        <h3 className="serif font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-4 underline-gold">How it works</h3>
        <ul className="space-y-3 text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/80 list-disc pl-6">
          <li>Answers are generated from the book&rsquo;s available text only — no external AI or paid APIs.</li>
          <li>If information isn&rsquo;t in the text, the assistant will tell you it couldn&rsquo;t find an answer.</li>
          <li>This is a rule-based implementation, ready for future AI integration without requiring paid services.</li>
        </ul>
      </div>
    </div>
  )
}
