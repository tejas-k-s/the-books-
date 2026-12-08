# `book-file` edge function

A small CORS proxy + cache that lets the browser read public-domain and
open-access ebook files (EPUB / PDF / TXT / HTML) from hosts that don't send
`Access-Control-Allow-Origin`.

## Why it's needed

Project Gutenberg (and most other public hosts) serve ebook files without CORS
headers, and Gutenberg's text downloads redirect to plain `http://`. Direct
`fetch()` / epub.js / pdf.js requests therefore fail in the browser, or get
blocked as mixed content once the site is on HTTPS.

## Deploy

```bash
# from the repo root, with the Supabase CLI logged in and linked
supabase functions deploy book-file --no-verify-jwt
```

`--no-verify-jwt` is required because readers are anonymous.

## Configure the frontend

Add the deployed URL to `.env` (and to your production environment):

```env
VITE_BOOK_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/book-file
```

Then rebuild. `src/lib/bookProxy.ts` wraps every allowed ebook file URL with
this function. Without it, the app still works in dev but shows a clear error
when a file fetch is blocked by CORS.

## Optional persistent cache

The function caches successful full-file downloads (≤ 25 MB) in Supabase
Storage, keyed by a SHA-256 hash of the source URL. Range requests (used by
PDF.js) are always streamed through.

Create the bucket once (Dashboard → Storage → New bucket, **public**, named
`book-files`), or run:

```sql
insert into storage.buckets (id, name, public)
values ('book-files', 'book-files', true)
on conflict (id) do nothing;
```

Uploads use the service-role key that Supabase injects into edge functions, so
no extra secrets are needed. If the bucket is missing, caching silently falls
back to streaming.

## Allowed hosts

Edit `ALLOWED_HOSTS` in `index.ts` to add sources. Keep the same list in
`src/lib/bookProxy.ts` (`PROXYABLE_HOSTS`).

## Legal note

Only proxy material you have the right to distribute. Project Gutenberg works
are public domain in the US; India's term is life + 60 years. The Gutenberg
service skips records flagged `copyright: true`.
