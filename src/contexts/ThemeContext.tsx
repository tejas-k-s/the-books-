import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

const STORAGE_KEY = 'throught-the-books_theme'

type ThemeContextType = {
  /** What the user chose: light, dark, or follow the OS. */
  preference: ThemePreference
  /** The theme actually rendered right now. */
  theme: ResolvedTheme
  /** Set an explicit preference (persisted). */
  setTheme: (preference: ThemePreference) => void
  /** Flip between light and dark, leaving "system" for an explicit choice. */
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | null>(null)

function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function storedPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system'
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    if (value === 'light' || value === 'dark' || value === 'system') return value
    // Legacy value from the old two-mode implementation.
    if (value === 'sepia') return 'light'
  } catch {
    /* localStorage can be unavailable in private mode */
  }
  return 'system'
}

function applyTheme(theme: ResolvedTheme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.classList.toggle('light', theme === 'light')
  root.dataset.theme = theme
  root.style.colorScheme = theme
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(storedPreference)
  const [osTheme, setOsTheme] = useState<ResolvedTheme>(systemTheme)

  const theme: ResolvedTheme = preference === 'system' ? osTheme : preference

  // React to OS changes while the user is in "system" mode.
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setOsTheme(query.matches ? 'dark' : 'light')
    onChange()
    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [])

  // Reflect the resolved theme on <html>. The inline script in index.html does
  // the same thing before first paint, so this only keeps things in sync.
  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const setTheme = useCallback((next: ThemePreference) => {
    setPreferenceState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setPreferenceState((prev) => {
      const current = prev === 'system' ? systemTheme() : prev
      const next: ThemePreference = current === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ preference, theme, setTheme, toggleTheme }),
    [preference, theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
