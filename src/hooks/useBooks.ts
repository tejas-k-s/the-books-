import { useState, useCallback, useEffect } from 'react'
import { openLibrary } from '@/lib/openLibrary'
import type { SearchFilters, SearchResult, Book } from '@/types'

export function useBooks(filters: SearchFilters) {
  const [result, setResult] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchBooks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await openLibrary.searchBooks(filters)
      setResult(data)
    } catch (e: any) {
      setError(e.message || 'Failed to load books')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  return { result, loading, error, refetch: fetchBooks }
}

export function useBook(key: string) {
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    openLibrary.getBookByKey(key).then((b) => {
      if (!cancelled) setBook(b)
    }).catch((e: any) => {
      if (!cancelled) setError(e.message || 'Failed to load book')
    }).finally(() => {
      if (!cancelled) setLoading(false)
    })
    return () => { cancelled = true }
  }, [key])

  return { book, loading, error }
}

export function useFullText(key: string) {
  const [text, setText] = useState<string | null>(null)
  const [meta, setMeta] = useState<{ chapters: any[]; source: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const m = await openLibrary.getBookFullText(key)
      if (m) {
        setMeta(m)
        const res = await fetch(m.full_text_url as string)
        const txt = await res.text()
        setText(txt)
      }
    } catch (e: any) {
      // no full text available
    } finally {
      setLoading(false)
    }
  }, [key])

  useEffect(() => { load() }, [load])

  return { text, meta, loading }
}
