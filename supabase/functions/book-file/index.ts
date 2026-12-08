/**
 * book-file — CORS proxy + cache for public-domain / open-access ebook files.
 *
 * Why this exists:
 *  - Project Gutenberg and most open-access hosts do not send
 *    `Access-Control-Allow-Origin`, so the browser cannot fetch their files.
 *  - Gutenberg text downloads redirect to plain `http://`, which browsers block
 *    as mixed content when your site is served over HTTPS.
 *
 * Deploy:
 *   supabase functions deploy book-file --no-verify-jwt
 *
 * Then point the frontend at it:
 *   VITE_BOOK_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/book-file
 *
 * Optional persistent cache (recommended): create a public storage bucket named
 * `book-files` (see README.md). Without it the function still works and simply
 * streams from the upstream host on every request.
 */

import { createClient } from 'jsr:@supabase/supabase-js@2'

const ALLOWED_HOSTS = [
  'gutenberg.org',
  'standardebooks.org',
  'oapen.org',
  'doabooks.org',
  'directory.doabooks.org',
  'archive.org',
]

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range, Content-Type',
  'Access-Control-Expose-Headers':
    'Content-Length, Content-Range, Accept-Ranges, Content-Type, Content-Disposition',
  'Access-Control-Max-Age': '86400',
}

const PASS_THROUGH_HEADERS = [
  'content-type',
  'content-range',
  'accept-ranges',
  'etag',
  'last-modified',
  'content-disposition',
]

const CACHE_BUCKET = 'book-files'
const MAX_CACHE_BYTES = 25 * 1024 * 1024 // 25 MB
const UPSTREAM_TIMEOUT_MS = 30_000

function json(status: number, message: string): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

function isAllowed(target: URL): boolean {
  if (target.protocol !== 'https:' && target.protocol !== 'http:') return false
  return ALLOWED_HOSTS.some(
    (host) => target.hostname === host || target.hostname.endsWith(`.${host}`)
  )
}

function responseHeaders(upstream: Response): Headers {
  const headers = new Headers(CORS_HEADERS)
  for (const name of PASS_THROUGH_HEADERS) {
    const value = upstream.headers.get(name)
    if (value) headers.set(name, value)
  }
  headers.set('Cache-Control', 'public, max-age=86400')
  return headers
}

async function cacheKey(url: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url))
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return json(405, 'Method not allowed')
  }

  const requestUrl = new URL(req.url)
  const rawTarget = requestUrl.searchParams.get('url')
  if (!rawTarget) return json(400, 'Missing ?url= parameter')

  let target: URL
  try {
    target = new URL(rawTarget)
  } catch {
    return json(400, 'Invalid ?url= parameter')
  }
  if (!isAllowed(target)) return json(403, 'Host not allowed')

  const range = req.headers.get('range')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const canUseCache = Boolean(supabaseUrl && serviceKey) && !range && req.method === 'GET'

  let client: any = null
  let key = ''
  if (canUseCache) {
    client = createClient(supabaseUrl!, serviceKey!)
    key = await cacheKey(target.toString())

    try {
      const { data } = await client.storage.from(CACHE_BUCKET).download(key)
      if (data) {
        return new Response(data, {
          status: 200,
          headers: {
            ...CORS_HEADERS,
            'Content-Type': data.type || 'application/octet-stream',
            'Cache-Control': 'public, max-age=86400',
          },
        })
      }
    } catch {
      // Cache miss or bucket not created yet — fall through to upstream.
    }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)

  let upstream: Response
  try {
    upstream = await fetch(target, {
      method: req.method,
      headers: {
        'User-Agent': 'THE BOOKS/1.0 (public-domain ebook reader)',
        Accept: '*/*',
        ...(range ? { Range: range } : {}),
      },
      redirect: 'follow',
      signal: controller.signal,
    })
  } catch (err) {
    clearTimeout(timeout)
    return json(504, `Upstream fetch failed: ${(err as Error).message}`)
  }
  clearTimeout(timeout)

  if (!upstream.ok && upstream.status !== 206) {
    return json(upstream.status, `Upstream returned ${upstream.status}`)
  }

  const headers = responseHeaders(upstream)
  const contentEncoding = upstream.headers.get('content-encoding')
  const declaredLength = Number(upstream.headers.get('content-length') || 0)

  /*
   * Buffer and cache full-file responses so the next reader gets a cache hit.
   * Range requests and encoded bodies are streamed through untouched so PDF.js
   * can keep doing partial fetches.
   */
  const shouldBuffer =
    canUseCache &&
    client &&
    upstream.status === 200 &&
    req.method === 'GET' &&
    !contentEncoding &&
    (!declaredLength || declaredLength <= MAX_CACHE_BYTES)

  if (shouldBuffer) {
    const buffer = await upstream.arrayBuffer()
    if (buffer.byteLength <= MAX_CACHE_BYTES) {
      try {
        await client.storage.from(CACHE_BUCKET).upload(key, buffer, {
          contentType: upstream.headers.get('content-type') || 'application/octet-stream',
          upsert: true,
          cacheControl: '86400',
        })
      } catch {
        // Caching is best-effort; never fail the read because of it.
      }
    }
    headers.set('Content-Length', String(buffer.byteLength))
    return new Response(buffer, { status: 200, headers })
  }

  return new Response(upstream.body, { status: upstream.status, headers })
})
