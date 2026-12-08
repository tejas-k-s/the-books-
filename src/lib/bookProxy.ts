/**
 * Routes external API and ebook-file URLs through a CORS proxy so the browser
 * can load them.
 *
 * Why this exists:
 *  - Gutendex (metadata) and Project Gutenberg (files) do not send
 *    `Access-Control-Allow-Origin`, so the browser blocks direct calls.
 *  - Gutenberg's text downloads redirect to plain `http://`, which browsers
 *    block as mixed content on an HTTPS site.
 *
 * Proxy implementations:
 *  - Local dev: `/api/proxy` middleware in `vite.config.js` (default below).
 *  - Production: `supabase/functions/book-file` (set VITE_BOOK_PROXY_URL).
 */
const configuredProxy = (import.meta.env.VITE_BOOK_PROXY_URL as string | undefined)?.trim()

export const BOOK_PROXY_URL = (
  configuredProxy || (import.meta.env.DEV ? '/api/proxy' : '')
).replace(/\/+$/, '')

/** Hosts the proxy is allowed to fetch from (keep in sync with the proxies). */
const PROXYABLE_HOSTS = [
  'gutendex.com',
  'gutenberg.org',
  'standardebooks.org',
  'oapen.org',
  'doabooks.org',
  'directory.doabooks.org',
  'archive.org',
  'openlibrary.org',
]

export function isBookProxyConfigured(): boolean {
  return BOOK_PROXY_URL.length > 0
}

/**
 * Wrap an absolute URL in the proxy. Returns the input unchanged when no proxy
 * is configured or the host is not allow-listed.
 */
export function toProxyUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (!BOOK_PROXY_URL) return url

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return url
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return url

  const allowed = PROXYABLE_HOSTS.some(
    (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
  )
  if (!allowed) return url

  return `${BOOK_PROXY_URL}?url=${encodeURIComponent(parsed.toString())}`
}

/** Backwards-compatible alias used by the ebook providers. */
export const toBookFileUrl = toProxyUrl
