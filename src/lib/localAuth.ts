/**
 * Local (browser-only) auth fallback.
 *
 * Used when Supabase is not configured, so the site stays fully usable for
 * demos and local development. Accounts, profiles, authors and libraries are
 * stored in localStorage on this device only.
 *
 * This is NOT secure authentication: passwords are only lightly hashed to keep
 * them out of plain sight. Use Supabase for anything real.
 */
import type { Author, Profile, UserLibraryItem } from '@/types'
import type { AuthorRegisterData } from '@/contexts/AuthContext'

const STORAGE_KEY = 'bookverse:local-auth:v1'
const SALT = 'bookverse-local-salt'

type LocalUser = {
  id: string
  email: string
  passwordHash: string
  created_at: string
}

type LocalStore = {
  version: 1
  users: LocalUser[]
  profiles: Record<string, Profile>
  authors: Author[]
  library: Record<string, UserLibraryItem[]>
  sessionId: string | null
}

function emptyStore(): LocalStore {
  return { version: 1, users: [], profiles: {}, authors: [], library: {}, sessionId: null }
}

function hasStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage
  } catch {
    return false
  }
}

function readStore(): LocalStore {
  if (!hasStorage()) return emptyStore()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyStore()
    const parsed = JSON.parse(raw) as Partial<LocalStore>
    return {
      version: 1,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      profiles: parsed.profiles ?? {},
      authors: Array.isArray(parsed.authors) ? parsed.authors : [],
      library: parsed.library ?? {},
      sessionId: parsed.sessionId ?? null,
    }
  } catch {
    return emptyStore()
  }
}

function writeStore(store: LocalStore) {
  if (!hasStorage()) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Storage full / disabled: nothing we can do in demo mode.
  }
}

/** FNV-1a hash. Demo-grade obfuscation only. */
function hashPassword(password: string): string {
  const input = `${SALT}:${password}`
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function delay<T>(value: T): Promise<T> {
  // Mimic a tiny bit of network latency so loading states still feel right.
  return new Promise((resolve) => setTimeout(() => resolve(value), 250))
}

function asUser(user: LocalUser, store: LocalStore) {
  return {
    id: user.id,
    email: user.email,
    user_metadata: {
      username: store.profiles[user.id]?.username ?? user.email.split('@')[0],
      role: store.profiles[user.id]?.role ?? 'reader',
    },
    created_at: user.created_at,
  }
}

export function localGetSessionUser() {
  const store = readStore()
  if (!store.sessionId) return null
  const user = store.users.find((u) => u.id === store.sessionId)
  return user ? asUser(user, store) : null
}

export function localGetProfile(userId: string): Profile | null {
  return readStore().profiles[userId] ?? null
}

export function localGetAuthor(userId: string): Author | null {
  return readStore().authors.find((a) => a.user_id === userId) ?? null
}

export async function localSignUp(email: string, password: string, username?: string) {
  const cleanEmail = normalizeEmail(email)
  if (!cleanEmail.includes('@')) return { error: new Error('Please enter a valid email address.') }
  if (password.length < 6) return { error: new Error('Password must be at least 6 characters.') }

  const store = readStore()
  if (store.users.some((u) => u.email === cleanEmail)) {
    return { error: new Error('An account with this email already exists. Try signing in.') }
  }

  const displayName = username?.trim() || cleanEmail.split('@')[0]
  const id = uid()
  const now = new Date().toISOString()

  store.users.push({ id, email: cleanEmail, passwordHash: hashPassword(password), created_at: now })
  store.profiles[id] = {
    id,
    username: displayName,
    full_name: displayName,
    email: cleanEmail,
    role: 'reader',
    created_at: now,
  }
  store.sessionId = id
  writeStore(store)

  return { error: null as Error | null }
}

export async function localSignIn(email: string, password: string) {
  const cleanEmail = normalizeEmail(email)
  const store = readStore()
  const user = store.users.find((u) => u.email === cleanEmail)

  // Small delay used to be uniform to avoid leaking whether an account exists.
  await delay(null)

  if (!user || user.passwordHash !== hashPassword(password)) {
    return { error: new Error('Incorrect email or password.') }
  }

  store.sessionId = user.id
  writeStore(store)
  return { error: null as Error | null }
}

export function localSignOut() {
  const store = readStore()
  store.sessionId = null
  writeStore(store)
}

export async function localResetPassword(_email: string) {
  return {
    error: new Error(
      'Password reset needs a real email provider. Configure Supabase to enable reset emails.',
    ),
  }
}

export function localUpdateProfile(userId: string, data: Partial<Profile>): Profile {
  const store = readStore()
  const next: Profile = { ...(store.profiles[userId] ?? { id: userId }), ...data, id: userId }
  store.profiles[userId] = next
  writeStore(store)
  return next
}

export function localGetLibrary(userId: string): UserLibraryItem[] {
  return readStore().library[userId] ?? []
}

export function localRegisterAuthor(userId: string, data: AuthorRegisterData) {
  const store = readStore()
  const now = new Date().toISOString()
  const slug = data.penName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  store.profiles[userId] = {
    ...(store.profiles[userId] ?? { id: userId }),
    id: userId,
    role: 'author',
    full_name: data.fullName,
    country: data.country,
    bio: data.biography,
    author_status: 'pending',
  }

  const existing = store.authors.find((a) => a.user_id === userId)
  const author: Author = {
    ...(existing ?? {}),
    id: existing?.id ?? uid(),
    user_id: userId,
    pen_name: data.penName,
    biography: data.biography,
    country: data.country,
    preferred_language: data.preferredLanguage,
    writing_genres: data.writingGenres,
    social_links: data.socialLinks,
    website: data.website || null,
    copyright_declaration: data.copyrightDeclaration,
    terms_agreed: data.termsAgreed,
    verification_status: 'pending',
    storefront_slug: slug,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  }

  store.authors = existing
    ? store.authors.map((a) => (a.user_id === userId ? author : a))
    : [...store.authors, author]

  writeStore(store)
  return author
}
