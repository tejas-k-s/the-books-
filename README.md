# THE BOOKS

> Discover, read, listen, and understand books — all from one place.

THE BOOKS is a free, open-source digital reading platform. Search millions of books, read legally accessible full texts in a focused reader, listen with browser text-to-speech, and get instant summaries and answers — with no paid APIs and no paid infrastructure.

Originally built as **BookVerse**.

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

---

## Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Publishing to GitHub](#publishing-to-github)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Authentication](#authentication)
- [Book Summaries](#book-summaries)
- [Ebook Sources & CORS Proxy](#ebook-sources--cors-proxy)
- [Deployment](#deployment)
- [Available Scripts](#available-scripts)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Legal & Copyright](#legal--copyright)
- [License](#license)
- [Acknowledgments](#acknowledgments)

---

## Features

### Discover
- **Search & explore** — Debounced search across Open Library by title, author, subject, or keyword.
- **Filters & pagination** — Language, publication year, genre, and availability.
- **Categories** — 25 genres from Fiction and Science to Romance, Poetry, and Cybersecurity.
- **Free library** — Browsable Project Gutenberg catalog with format and language filters.
- **Mood recommendations** — Eight moods (Motivated, Curious, Relaxed, Stressed, Bored, Inspired, Focused, Adventurous) with metadata-based suggestions.
- **Authors** — Browse author storefronts and published works.

### Read
- **Full ebook reader** — EPUB, PDF, TXT, and HTML support.
- **Reading comfort** — Adjustable font size, line spacing, width, font family, and dark / light / sepia themes.
- **Navigation & progress** — Table of contents, chapter controls, full-screen mode, progress bar, bookmarks, and saved reading position.
- **Legal access classification** — Every book is marked as public domain, open access, authorized, preview, or metadata-only; only legally readable books open in the reader.

### Listen
- **Browser text-to-speech** — Play/pause/stop, previous/next paragraph, 0.75x–2x speed, voice selection, volume, and highlighted progress. Powered by the Web Speech API — no paid TTS service.

### Understand
- **Quick summaries** — 30-second, 2-minute, 5-minute, chapter-wise, and key-takeaway summaries.
- **Editorial + extractive** — Curated summaries from the database when available; otherwise an extractive summary is built in the browser from the book's public-domain text. Never AI-generated.
- **Smart Reading Assistant** — Rule-based Q&A that answers only from the book's available text and says so when an answer isn't present.
- **Summary tools** — Copy, share, download, and listen to any summary.

### Personalise
- **Accounts** — Email/password registration, login, logout, password reset, and profile editing.
- **My Library** — Favorites, currently reading, completed, saved for later, listening history, and bookmarks.
- **Reading stats** — Books read, reading/listening time, streak, monthly activity, and achievement badges.
- **Wishlist & orders** — Saved books and order history for author-published titles.
- **Author Studio** — Author registration, verification workflow, and a dashboard for managing published books and editions.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Motion & icons | Framer Motion, Lucide React |
| Reader | epub.js (EPUB), PDF.js (PDF) |
| Backend | Supabase (PostgreSQL, Auth, Row Level Security, Edge Functions) |
| Book metadata | Open Library API, Gutendex |
| Ebook sources | Project Gutenberg, Standard Ebooks, OAPEN, DOAB, Internet Archive |
| Text-to-speech | Web Speech API (`SpeechSynthesis`) |
| Hosting | Any static host, e.g. Cloudflare Pages |

---

## How It Works

1. **Search** queries Open Library and the ebook providers directly from the browser.
2. **Book details** merge Open Library metadata with provider availability (readable full text, preview, or metadata-only).
3. **Reading** streams the ebook through a CORS proxy, then renders it with the appropriate reader (epub.js / PDF.js / plain text chapters).
4. **Listening** reuses the book's chapter text and speaks it with the browser's speech synthesis.
5. **Summaries** first look for an editorial row in Supabase, then fall back to an in-browser extractive summariser that scores sentences from the public-domain text.
6. **Accounts and library data** live in Supabase with Row Level Security. If Supabase is not configured, the app runs in browser-only demo mode.

---

## Project Structure

```text
bookverse/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   ├── logo1.png
│   └── _redirects                  # SPA fallback for static hosts
├── supabase/
│   └── functions/book-file/        # Edge function: CORS proxy for ebook files
├── supabase_schema.sql             # Core schema: profiles, books, library, summaries…
├── supabase_schema_publishing.sql  # Authors, books, editions, orders, payouts…
├── supabase_schema_ebooks.sql      # Reading notes
├── src/
│   ├── App.tsx                     # Routes
│   ├── main.tsx
│   ├── style.css
│   ├── components/
│   │   ├── layout/                 # Navbar, Layout
│   │   ├── books/                  # BookCard
│   │   ├── reader/                 # BookReader (EPUB/PDF/text)
│   │   └── ui/                     # Button, Badge, Dialog, Toast, Skeleton…
│   ├── contexts/
│   │   ├── AuthContext.tsx         # Supabase auth + local demo fallback
│   │   └── ThemeContext.tsx        # Dark / light / sepia
│   ├── hooks/                      # useBooks, useDebounce
│   ├── lib/
│   │   ├── supabase.ts             # Supabase client
│   │   ├── localAuth.ts            # Browser-only demo auth
│   │   ├── openLibrary.ts          # Open Library API
│   │   ├── bookProxy.ts            # CORS proxy URL builder
│   │   ├── bookText.ts             # Resolve + download plain text
│   │   ├── ebookText.ts            # Chapter splitting helpers
│   │   ├── summaries.ts            # Extractive summariser
│   │   ├── editorialSummaries.ts   # Supabase editorial summaries
│   │   └── readingAssistant.ts     # Rule-based Q&A engine
│   ├── pages/
│   │   ├── Home.tsx, Explore.tsx, SearchPage.tsx, Categories.tsx
│   │   ├── BookDetail.tsx, Reader.tsx, Listen.tsx, EbookReader.tsx
│   │   ├── SummaryPage.tsx, ReadingAssistant.tsx
│   │   ├── Library.tsx, Wishlist.tsx, Orders.tsx, Profile.tsx
│   │   ├── Stats.tsx, MoodPage.tsx, Authors.tsx, About.tsx
│   │   ├── author/                 # StudioLayout, Overview, MyBooks
│   │   └── auth/                   # Login, Register, AuthorRegister
│   ├── services/                   # Gutenberg, Standard Ebooks, OAPEN, DOAB
│   └── types/index.ts
├── .env.example
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js                  # Includes the dev-only /api/proxy middleware
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js 20.19+** (or 22.12+) and npm
- A free [Supabase](https://supabase.com) project (optional — see auth modes)
- A [GitHub](https://github.com) account for hosting the repo

### 1. Clone and install

```bash
git clone <your-repo-url>
cd bookverse
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_OPEN_LIBRARY_BASE_URL=https://openlibrary.org
```

> **Never commit `.env`.** It is already in `.gitignore`. Only `VITE_*` variables reach the browser, and you should never put a Supabase service-role key in frontend code.

### 3. Set up the database (optional)

In your Supabase project, open **SQL Editor** and run these files **in order**:

1. `supabase_schema.sql` — profiles, books, library, bookmarks, summaries, reading history
2. `supabase_schema_publishing.sql` — authors, author books, editions, orders, payouts, reviews, wishlist
3. `supabase_schema_ebooks.sql` — reading notes

If you skip this step, the app still runs with browser-only demo auth.

### 4. Run the dev server

```bash
npm run dev
```

Open <http://localhost:5173>.

### 5. Build for production

```bash
npm run build     # outputs to dist/
npm run preview   # preview the production build locally
```

---

## Publishing to GitHub

To upload this project to a new GitHub repository:

```bash
git init
git add .
git commit -m "Initial commit: THE BOOKS"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Create the empty repository on GitHub **without** a README, `.gitignore`, or license so the first push does not conflict. `.env` is gitignored, so your Supabase keys stay local — add them later as environment variables in your hosting dashboard.

Once the repository is on GitHub, you can connect it to Cloudflare Pages or any other static host (see [Deployment](#deployment)).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Recommended | Supabase project URL. Without it, the app uses browser-only demo auth. |
| `VITE_SUPABASE_ANON_KEY` | Recommended | Supabase anonymous (public) key. |
| `VITE_OPEN_LIBRARY_BASE_URL` | No | Open Library API base. Defaults to `https://openlibrary.org`. |
| `VITE_BOOK_PROXY_URL` | Production | CORS proxy for ebook files and summary generation. Dev uses the built-in `/api/proxy`. |

All variables are `VITE_*` prefixed so Vite exposes them to the client. **Do not use service-role keys in the frontend.**

---

## Database

| Table | Purpose |
|---|---|
| `profiles` | User profile: username, email, avatar, role, author status |
| `books` | Book metadata and legal availability classification |
| `user_library` | Personal shelves with reading/listening progress |
| `bookmarks` | Saved reading positions per chapter/book |
| `summaries` | Editorial summaries (`30s`, `2min`, `5min`, `chapter`, `takeaways`) |
| `reading_history` | Reading sessions and duration |
| `user_preferences` | Preferred genres, theme, font size, reading mode |
| `authors`, `author_books`, `book_editions`, `inventory` | Author storefronts and published works |
| `orders`, `order_items`, `payments`, `royalty_ledger`, `payouts` | Marketplace and royalty data |
| `wishlist`, `reviews`, `notifications`, `book_submissions`, `author_follows` | Community and storefront features |
| `reading_notes` | Reader highlights and notes |

All user-owned tables enforce **Row Level Security**: users can only access their own rows. `books` and `summaries` are publicly readable.

A `handle_new_user` trigger in `supabase_schema_publishing.sql` creates a profile on signup, so registration works even when email confirmation is enabled.

---

## Authentication

Two modes, selected automatically:

### 1. Supabase (recommended)

With valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`:

- Email/password registration, login, logout, and password reset
- Profile creation on signup (via database trigger)
- Sessions persisted in `localStorage`
- Row Level Security on all user data
- Optional Google sign-in — enable it under **Supabase → Authentication → Providers**

### 2. Local demo mode

If Supabase is not configured, the app falls back to browser-only auth (`src/lib/localAuth.ts`):

- Accounts, profiles, authors, and libraries are stored in `localStorage`
- No email verification, no password reset, no cross-device sync
- Useful for local demos and screenshots

Add Supabase credentials and restart to switch back automatically — no code changes needed.

Auth-gated routes include `/library`, `/stats`, `/wishlist`, `/orders`, `/profile`, and `/author/studio`.

---

## Book Summaries

The summary page (`/books/:key/summary`) works in two layers:

1. **Editorial summaries (preferred).** A row in the `summaries` table is shown as-is and labelled *“Editorially prepared summary.”*
2. **Extractive summaries (fallback).** The app downloads the book's public-domain plain text (Project Gutenberg first, then Internet Archive) and builds a summary in the browser:
   - Sentences scored by term frequency, normalised by length, with a topic-sentence bonus
   - 30-second summary opens with the first story chapter, then adds strong sentences from the middle and end
   - 2-minute and 5-minute summaries use a per-chapter cap to avoid one chapter dominating
   - Chapter-wise summaries and key takeaways from diverse chapters
   - Front matter and Gutenberg licence text are excluded

Every generated sentence is quoted verbatim from the book, so the “not AI-generated” labelling stays honest. Only English plain-text sources are summarised.

To add an editorial summary:

```sql
insert into summaries (book_id, summary_type, summary_content, source)
select id, '30s', 'Your 30-second summary…', 'editorial'
from books
where external_book_id in ('OL12345W', '/works/OL12345W')
on conflict (book_id, summary_type)
do update set summary_content = excluded.summary_content;
```

`summary_type` is one of `30s`, `2min`, `5min`, `chapter`, or `takeaways`. For `chapter` and `takeaways`, `summary_content` can be plain text (one item per line) or a JSON array such as `[{"chapter":"Chapter 1","summary":"…"}]`.

---

## Ebook Sources & CORS Proxy

Ebook files from Project Gutenberg, Standard Ebooks, OAPEN, DOAB, and Internet Archive do not send CORS headers, and some redirect to plain HTTP. The app therefore routes file requests through a proxy:

- **Local development:** the `/api/proxy` middleware in `vite.config.js` handles this automatically.
- **Production:** deploy the included edge function and set `VITE_BOOK_PROXY_URL`:

  ```bash
  supabase functions deploy book-file --no-verify-jwt
  ```

  Then set `VITE_BOOK_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/book-file` in your hosting environment.

Without a proxy in production, reading external ebook files and generating summaries will fail (metadata browsing still works).

---

## Deployment

### Cloudflare Pages (recommended, free)

1. Push the repository to GitHub.
2. In the [Cloudflare dashboard](https://dash.cloudflare.com), go to **Workers & Pages → Create → Pages** and connect your repository.
3. Use these build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `/` (or the app folder if this lives in a monorepo)
4. Add environment variables under **Settings → Environment variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_BOOK_PROXY_URL` (recommended)
5. Deploy. Pushes to `main` redeploy automatically.

The included `public/_redirects` file (`/* /index.html 200`) makes client-side routes work on Cloudflare Pages and Netlify.

### Other static hosts

Any static host works (Vercel, Netlify, GitHub Pages, Firebase Hosting):

- Build command: `npm run build`
- Output directory: `dist`
- Set the same `VITE_*` environment variables
- Configure an SPA fallback that rewrites all routes to `index.html`

For GitHub Pages, note that the app uses `BrowserRouter`, so a 404 fallback or hash routing is required.

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the Vite dev server at <http://localhost:5173> |
| `npm run build` | Production build to `dist/` |
| `npm run typecheck` | Run TypeScript checks (`tsc --noEmit`) |
| `npm run preview` | Serve the production build locally |

---

## Known Limitations

- **Third-party availability:** Search, covers, full text, and summaries depend on public APIs; some books have no readable full text and will show a metadata-only state.
- **Production proxy required:** External ebook files and text-based summaries need `VITE_BOOK_PROXY_URL` in production.
- **Extractive summary quality:** Automatic summaries are verbatim sentence selections, not prose. Editorial rows give noticeably better results.
- **English-only summarisation:** The extractive summariser processes English text.
- **Demo auth:** Local accounts are browser-local and not secure for production.
- **Marketplace payments:** Orders, editions, royalties, and payouts have schemas and UI, but no payment gateway is connected yet.
- **Type checks:** `npm run typecheck` may report pre-existing errors in a few pages; `npm run build` compiles successfully. Fixing those is on the roadmap.

---

## Roadmap

- [x] Project setup, routing, and theme system
- [x] Open Library discovery, search, filters, and book details
- [x] Full-text reader for EPUB / PDF / TXT / HTML
- [x] Browser text-to-speech listening mode
- [x] Editorial + extractive book summaries
- [x] Rule-based Smart Reading Assistant
- [x] Authentication, profiles, and personal library
- [x] Mood-based recommendations
- [x] Reading statistics and achievements
- [x] Author Studio and publishing schema
- [x] Local demo mode without a backend
- [ ] Resolve remaining TypeScript errors
- [ ] Connect payment and payout providers
- [ ] Automated tests (unit + end-to-end)
- [ ] PWA / offline reading support
- [ ] Accessibility audit improvements

---

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a branch: `git checkout -b feature/your-feature`.
3. Make your changes and run `npm run build`.
4. Commit: `git commit -m "Add your feature"`.
5. Push: `git push origin feature/your-feature`.
6. Open a Pull Request.

Please keep the legal-access model intact: do not add sources that distribute copyrighted books without authorisation, and do not add paid APIs where a free source exists.

---

## Legal & Copyright

THE BOOKS only exposes full text for works it can legally access:

| `availability_type` | Meaning |
|---|---|
| `public_domain` | Public-domain full text (e.g. Project Gutenberg, Internet Archive) |
| `open_access` | Openly licensed full text |
| `authorized` | Authorised free-to-read text |
| `preview` | External authorised preview link only |
| `metadata_only` | Bibliographic information only |

READ and LISTEN are only offered when content is legally accessible; otherwise the app links out to an authorised source. No copyrighted books are redistributed. Copyright terms differ by country — verify before redistributing any work.

---

## License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

External content keeps its own licensing: Open Library metadata, Project Gutenberg texts, Internet Archive scans, and the respective providers' terms all apply.

---

## Acknowledgments

- [Open Library](https://openlibrary.org) — book metadata and covers
- [Project Gutenberg](https://www.gutenberg.org) — public-domain ebooks
- [Internet Archive](https://archive.org) — public-domain full texts
- [Standard Ebooks](https://standardebooks.org), [OAPEN](https://www.oapen.org), [DOAB](https://www.doabooks.org) — open-access catalogs
- [Supabase](https://supabase.com) — database, auth, and edge functions
- [Cloudflare Pages](https://pages.cloudflare.com) — free static hosting
- [epub.js](https://github.com/futurepress/epub.js) and [PDF.js](https://mozilla.github.io/pdf.js/) — document rendering
- [Lucide](https://lucide.dev) — icons
- [Framer Motion](https://www.framer.com/motion/) — animations
