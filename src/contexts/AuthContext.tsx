import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import {
  localGetAuthor,
  localGetLibrary,
  localGetProfile,
  localGetSessionUser,
  localRegisterAuthor,
  localResetPassword,
  localSignIn,
  localSignOut,
  localSignUp,
  localUpdateProfile,
} from '@/lib/localAuth'
import type { Profile, Author, UserLibraryItem, UserRole } from '@/types'

export type AuthMode = 'supabase' | 'local'

type AuthContextType = {
  user: any | null
  profile: Profile | null
  author: Author | null
  loading: boolean
  mode: AuthMode
  isAuthenticated: boolean
  isReader: boolean
  isAuthor: boolean
  isAdmin: boolean
  canPublish: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (
    email: string,
    password: string,
    username?: string,
  ) => Promise<{ error: any; needsEmailConfirmation?: boolean }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: any }>
  updateProfile: (data: Partial<Profile>) => Promise<{ error: any }>
  getLibrary: () => Promise<UserLibraryItem[]>
  registerAuthor: (data: AuthorRegisterData) => Promise<{ error: any }>
  upgradeToAuthor: (data: AuthorRegisterData) => Promise<{ error: any }>
}

export interface AuthorRegisterData {
  fullName: string
  penName: string
  email: string
  password: string
  biography: string
  country: string
  preferredLanguage: string
  writingGenres: string[]
  socialLinks: Record<string, string>
  website?: string
  copyrightDeclaration: boolean
  termsAgreed: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [author, setAuthor] = useState<Author | null>(null)
  const [loading, setLoading] = useState(true)
  const mode: AuthMode = supabase ? 'supabase' : 'local'

  useEffect(() => {
    let mounted = true

    if (!supabase) {
      const localUser = localGetSessionUser()
      setUser(localUser)
      setProfile(localUser ? localGetProfile(localUser.id) : null)
      setAuthor(localUser ? localGetAuthor(localUser.id) : null)
      setLoading(false)
      return () => {
        mounted = false
      }
    }

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!mounted) return
      setUser(session?.user ?? null)
      if (session?.user) {
        loadProfile(session.user.id)
        loadAuthor(session.user.id)
      }
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return
      setUser(session?.user ?? null)
      if (session?.user) {
        loadProfile(session.user.id)
        loadAuthor(session.user.id)
      } else {
        setProfile(null)
        setAuthor(null)
      }
      setLoading(false)
    })

    return () => {
      mounted = false
      sub?.subscription?.unsubscribe()
    }
  }, [])

  const loadProfile = useCallback(async (uid: string) => {
    if (!supabase) {
      setProfile(localGetProfile(uid))
      return
    }
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single()
    setProfile(data ?? null)
  }, [])

  const loadAuthor = useCallback(async (uid: string) => {
    if (!supabase) {
      setAuthor(localGetAuthor(uid))
      return
    }
    const { data } = await supabase.from('authors').select('*').eq('user_id', uid).maybeSingle()
    setAuthor(data ?? null)
  }, [])

  const isAuthenticated = !!user
  const role: UserRole | undefined = profile?.role as UserRole | undefined
  const isReader = role === 'reader' || role === undefined
  const isAuthor = role === 'author' || role === 'admin'
  const isAdmin = role === 'admin'
  const canPublish = isAuthor && author?.verification_status === 'approved' && !isAdmin

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      const { error } = await localSignIn(email, password)
      if (!error) {
        const localUser = localGetSessionUser()
        setUser(localUser)
        setProfile(localUser ? localGetProfile(localUser.id) : null)
        setAuthor(localUser ? localGetAuthor(localUser.id) : null)
      }
      return { error }
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const signUp = useCallback(
    async (email: string, password: string, username?: string) => {
      if (!supabase) {
        const { error } = await localSignUp(email, password, username)
        if (!error) {
          const localUser = localGetSessionUser()
          setUser(localUser)
          setProfile(localUser ? localGetProfile(localUser.id) : null)
          setAuthor(null)
        }
        return { error, needsEmailConfirmation: false }
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username: username || email.split('@')[0], role: 'reader' } },
      })

      // With email confirmation enabled there is no session yet, so the profile
      // row is created by the handle_new_user trigger (see supabase_schema.sql).
      // Only insert here when we actually have an authenticated session.
      if (!error && data.user && data.session) {
        await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            username: username || email.split('@')[0],
            email,
            role: 'reader',
          },
          { onConflict: 'id' },
        )
      }

      return { error, needsEmailConfirmation: !error && !data.session }
    },
    [],
  )

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    } else {
      localSignOut()
    }
    setUser(null)
    setProfile(null)
    setAuthor(null)
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) return localResetPassword(email)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    return { error }
  }, [])

  const updateProfile = useCallback(async (data: Partial<Profile>) => {
    if (!user) return { error: new Error('Not authenticated') }
    if (!supabase) {
      const updated = localUpdateProfile(user.id, data)
      setProfile(updated)
      return { error: null }
    }
    const { data: updated, error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, ...data })
      .select()
      .single()
    if (!error) setProfile((updated ?? null) as Profile | null)
    return { error }
  }, [user, profile])

  const getLibrary = useCallback(async () => {
    if (!user) return []
    if (!supabase) return localGetLibrary(user.id)
    const { data } = await supabase
      .from('user_library')
      .select('*, books(*)')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
    return (data ?? []) as UserLibraryItem[]
  }, [user])

  const registerAuthor = useCallback(async (data: AuthorRegisterData) => {
    if (!user) return { error: new Error('Not authenticated') }
    if (!supabase) {
      const created = localRegisterAuthor(user.id, data)
      setAuthor(created)
      setProfile(localGetProfile(user.id))
      return { error: null }
    }
    const slug = data.penName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: user.id,
      role: 'author',
      full_name: data.fullName,
      country: data.country,
      bio: data.biography,
      author_status: 'pending',
    })
    if (profileError) return { error: profileError }

    const { error: authorError } = await supabase.from('authors').insert({
      user_id: user.id,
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
    })
    if (authorError) return { error: authorError }

    return { error: null }
  }, [user])

  const upgradeToAuthor = useCallback(async (data: AuthorRegisterData) => {
    return registerAuthor(data)
  }, [registerAuthor])

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        author,
        loading,
        mode,
        isAuthenticated,
        isReader,
        isAuthor,
        isAdmin,
        canPublish,
        signIn,
        signUp,
        signOut,
        resetPassword,
        updateProfile,
        getLibrary,
        registerAuthor,
        upgradeToAuthor,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
