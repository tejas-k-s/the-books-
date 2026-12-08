import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

/*
 * Dev-only mirror of the `book-file` Supabase edge function.
 *
 * Gutendex and the public-domain file hosts do not send CORS headers, so the
 * browser cannot call them directly. This middleware proxies the request on the
 * server side (and follows Gutenberg's http:// redirect) so the site works on
 * localhost without deploying anything. In production, set
 * VITE_BOOK_PROXY_URL to the deployed edge function URL instead.
 */
const PROXY_ALLOWED_HOSTS = [
  'gutendex.com',
  'gutenberg.org',
  'standardebooks.org',
  'oapen.org',
  'doabooks.org',
  'directory.doabooks.org',
  'archive.org',
  'openlibrary.org',
]

const PASS_THROUGH_HEADERS = [
  'content-type',
  'content-range',
  'accept-ranges',
  'etag',
  'last-modified',
  'content-disposition',
  'cache-control',
]

function isAllowedHost(hostname) {
  return PROXY_ALLOWED_HOSTS.some(
    (host) => hostname === host || hostname.endsWith(`.${host}`)
  )
}

function ebookProxyPlugin() {
  return {
    name: 'ebook-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/proxy', async (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type')
        res.setHeader(
          'Access-Control-Expose-Headers',
          'Content-Length, Content-Range, Accept-Ranges, Content-Type, Content-Disposition'
        )

        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.statusCode = 405
          res.end('Method not allowed')
          return
        }

        const requestUrl = new URL(req.url || '/', 'http://localhost')
        const rawTarget = requestUrl.searchParams.get('url')
        if (!rawTarget) {
          res.statusCode = 400
          res.end('Missing ?url= parameter')
          return
        }

        let target
        try {
          target = new URL(rawTarget)
        } catch {
          res.statusCode = 400
          res.end('Invalid ?url= parameter')
          return
        }
        if (!/^https?:$/.test(target.protocol) || !isAllowedHost(target.hostname)) {
          res.statusCode = 403
          res.end('Host not allowed')
          return
        }

        try {
          const headers = { 'User-Agent': 'THE BOOKS dev proxy', Accept: '*/*' }
          if (req.headers.range) headers.Range = req.headers.range

          const upstream = await fetch(target, { headers, redirect: 'follow' })
          res.statusCode = upstream.status

          for (const name of PASS_THROUGH_HEADERS) {
            const value = upstream.headers.get(name)
            if (value) res.setHeader(name, value)
          }

          const buffer = Buffer.from(await upstream.arrayBuffer())
          res.setHeader('Content-Length', String(buffer.byteLength))
          res.end(buffer)
        } catch (err) {
          res.statusCode = 502
          res.end(`Proxy error: ${err?.message || err}`)
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), ebookProxyPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true,
    port: 5173,
  },
})
