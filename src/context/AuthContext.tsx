import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthError, Session, User } from '@supabase/supabase-js'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'
import { mergeGuestForestOnLogin } from '../services/forestService'
import {
  fetchStudentProfile,
  upsertStudentProfile,
} from '../services/profileService'
import type {
  StudentOnboardingInput,
  StudentProfile,
} from '../types/database'

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: StudentProfile | null
  isAdmin: boolean
  loading: boolean
  profileLoading: boolean
  profileError: string | null
  isConfigured: boolean
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signInWithGoogle: (redirectPath?: string) => Promise<{ error: AuthError | null }>
  signUp: (
    email: string,
    password: string,
    age?: number,
  ) => Promise<{
    error: AuthError | null
    needsEmailConfirmation: boolean
  }>
  verifySignUpOtp: (
    email: string,
    token: string,
  ) => Promise<{ error: AuthError | null }>
  resendSignUpOtp: (email: string) => Promise<{ error: AuthError | null }>
  sendPasswordReset: (email: string) => Promise<{ error: AuthError | null }>
  updatePassword: (newPassword: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  saveOnboardingProfile: (
    input: StudentOnboardingInput,
  ) => Promise<StudentProfile>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [profileLoading, setProfileLoading] = useState<boolean>(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  const loadProfile = useCallback(async (userId: string) => {
    setProfileLoading(true)
    setProfileError(null)
    try {
      const data = await fetchStudentProfile(userId)
      setProfile(data)
    } catch (err) {
      setProfile(null)
      setProfileError(err instanceof Error ? err.message : 'Profile fetch failed')
    } finally {
      setProfileLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return
    }

    const supabase = getSupabaseClient()
    let active = true

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      if (!active) return
      setSession(initialSession)
      setUser(initialSession?.user ?? null)
      if (initialSession?.user) {
        await loadProfile(initialSession.user.id)
        void mergeGuestForestOnLogin(initialSession.user.id)
      }
      if (active) {
        setLoading(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (nextSession?.user) {
        void loadProfile(nextSession.user.id)
        void mergeGuestForestOnLogin(nextSession.user.id)
      } else {
        setProfile(null)
        setProfileLoading(false)
      }
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getSupabaseClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    return { error }
  }, [])

  const signUp = useCallback(
    async (email: string, password: string, age?: number) => {
      const supabase = getSupabaseClient()
      const emailRedirectTo = `${window.location.origin}/onboarding`
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo,
          data: typeof age === 'number' ? { age } : undefined,
        },
      })
      const needsEmailConfirmation = Boolean(
        !error && data.user && !data.session,
      )
      return { error, needsEmailConfirmation }
    },
    [],
  )

  const verifySignUpOtp = useCallback(async (email: string, token: string) => {
    const supabase = getSupabaseClient()
    const cleanEmail = email.trim()
    const cleanToken = token.trim()
    const { error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanToken,
      type: 'signup',
    })
    if (error) {
      const { error: emailErr } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email',
      })
      return { error: emailErr }
    }
    return { error: null }
  }, [])

  const resendSignUpOtp = useCallback(async (email: string) => {
    const supabase = getSupabaseClient()
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
    })
    return { error }
  }, [])

  const sendPasswordReset = useCallback(async (email: string) => {
    const supabase = getSupabaseClient()
    const redirectTo = `${window.location.origin}/reset-password`
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    })
    return { error }
  }, [])

  const signInWithGoogle = useCallback(async (redirectPath = '/dashboard') => {
    const supabase = getSupabaseClient()
    const safePath = redirectPath.startsWith('/') ? redirectPath : '/dashboard'
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${safePath}`,
      },
    })
    return { error }
  }, [])

  const updatePassword = useCallback(async (newPassword: string) => {
    const supabase = getSupabaseClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    return { error }
  }, [])

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) return
    const supabase = getSupabaseClient()
    await supabase.auth.signOut()
    setProfile(null)
    setUser(null)
    setSession(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user) return
    await loadProfile(user.id)
  }, [loadProfile, user])

  const saveOnboardingProfile = useCallback(
    async (input: StudentOnboardingInput) => {
      if (!user) {
        throw new Error('You must be signed in to save your profile.')
      }
      const saved = await upsertStudentProfile(user.id, input)
      setProfile(saved)
      return saved
    },
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      isAdmin: profile?.role === 'admin',
      loading,
      profileLoading,
      profileError,
      isConfigured: isSupabaseConfigured,
      signIn,
      signInWithGoogle,
      signUp,
      verifySignUpOtp,
      resendSignUpOtp,
      sendPasswordReset,
      updatePassword,
      signOut,
      refreshProfile,
      saveOnboardingProfile,
    }),
    [
      user,
      session,
      profile,
      loading,
      profileLoading,
      profileError,
      signIn,
      signInWithGoogle,
      signUp,
      verifySignUpOtp,
      resendSignUpOtp,
      sendPasswordReset,
      updatePassword,
      signOut,
      refreshProfile,
      saveOnboardingProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
