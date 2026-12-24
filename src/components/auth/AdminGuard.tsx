import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { KeyRound, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react'
import { AppShell } from '../layout/AppShell'
import { useAuth } from '../../context/AuthContext'
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase'

interface AdminGuardProps {
  children: ReactNode
}

export function AdminGuard({ children }: AdminGuardProps) {
  const {
    user,
    profile,
    isAdmin,
    loading,
    profileLoading,
    profileError,
    refreshProfile,
  } = useAuth()
  const location = useLocation()
  const [retryingRole, setRetryingRole] = useState(false)

  const [mfaChecking, setMfaChecking] = useState(
    Boolean(isSupabaseConfigured && user && isAdmin),
  )
  const [needsMfa, setNeedsMfa] = useState(false)
  const [totpFactorId, setTotpFactorId] = useState<string | null>(null)
  const [mfaCode, setMfaCode] = useState('')
  const [mfaError, setMfaError] = useState<string | null>(null)
  const [verifyingMfa, setVerifyingMfa] = useState(false)

  useEffect(() => {
    let active = true
    if (!isSupabaseConfigured || !user || !isAdmin) {
      return
    }

    const supabase = getSupabaseClient()
    supabase.auth.mfa
      .getAuthenticatorAssuranceLevel()
      .then(async ({ data }) => {
        if (!active) return
        if (data?.nextLevel === 'aal2' && data.currentLevel !== 'aal2') {
          const { data: factors } = await supabase.auth.mfa.listFactors()
          const verifiedTotp = factors?.totp?.find((f) => f.status === 'verified')
          if (verifiedTotp && active) {
            setTotpFactorId(verifiedTotp.id)
            setNeedsMfa(true)
          }
        } else {
          setNeedsMfa(false)
        }
      })
      .catch(() => {
        if (active) setNeedsMfa(false)
      })
      .finally(() => {
        if (active) setMfaChecking(false)
      })

    return () => {
      active = false
    }
  }, [user, isAdmin])

  const handleVerifyMfa = async (e: FormEvent) => {
    e.preventDefault()
    if (!totpFactorId || mfaCode.trim().length !== 6) return
    setVerifyingMfa(true)
    setMfaError(null)
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: totpFactorId,
        code: mfaCode.trim(),
      })
      if (error) {
        setMfaError(error.message)
      } else {
        setNeedsMfa(false)
        setMfaCode('')
      }
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'Invalid 2FA code.')
    } finally {
      setVerifyingMfa(false)
    }
  }

  if (loading || profileLoading || (isAdmin && mfaChecking)) {
    return (
      <AppShell title="Admin Portal" subtitle="Verifying access permissions...">
        <div className="flex min-h-[260px] items-center justify-center rounded-3xl bg-white/80 p-8 shadow-xs dark:bg-[#19221E]/70">
          <div className="flex items-center gap-3 text-sm font-medium text-[#52525b] dark:text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
            <span>Verifying server role & session security...</span>
          </div>
        </div>
      </AppShell>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  // Never rely on UI hiding alone: block non-admin users completely before rendering Admin UI
  if (!isAdmin || profile?.role !== 'admin') {
    return (
      <AppShell
        title="403 Â· Access Restricted"
        subtitle="Server-verified administrator privileges are required."
      >
        <div className="mx-auto max-w-lg rounded-3xl border border-rose-200/80 bg-white/95 p-7 text-center shadow-sm dark:border-rose-900/50 dark:bg-[#19221E]/85">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#111111] dark:text-slate-50">
            Admin Access Denied
          </h2>
          <p className="mt-2 text-sm text-[#52525b] dark:text-slate-400">
            This portal is protected by database-level Row Level Security (
            <code className="rounded bg-black/5 px-1.5 py-0.5 text-xs dark:bg-white/10">
              role = &apos;admin&apos;
            </code>
            ). Client-side flags or direct URL navigation cannot bypass this check.
          </p>
          <p className="mt-3 rounded-xl bg-black/[0.04] px-3 py-2 text-xs text-[#3f3f46] dark:bg-slate-800/70 dark:text-slate-300">
            Signed in as <strong>{user.email}</strong> ({user.id.slice(0, 8)}...) Â· Role:{' '}
            <code>{profile?.role ?? 'no profile row'}</code>
          </p>
          {profileError && (
            <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              Profile error: {profileError}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={retryingRole}
              onClick={async () => {
                setRetryingRole(true)
                try {
                  await refreshProfile()
                } finally {
                  setRetryingRole(false)
                }
              }}
              className="cursor-pointer rounded-full border border-black/15 px-5 py-2.5 text-xs font-semibold text-[#111111] hover:bg-black/5 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {retryingRole ? 'Checking...' : 'Refresh Permissions'}
            </button>
            <Link
              to="/dashboard"
              className="rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white hover:bg-black/85 dark:bg-teal-600"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </AppShell>
    )
  }

  if (needsMfa) {
    return (
      <AppShell
        title="Admin 2FA Verification"
        subtitle="Enter the 6-digit code from your Authenticator app to unlock the Admin Portal."
      >
        <div className="mx-auto max-w-md rounded-3xl border border-black/[0.07] bg-white/95 p-7 shadow-sm dark:border-slate-800 dark:bg-[#19221E]/90">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111] dark:text-slate-50">
                Two-Factor Authentication Required
              </h2>
              <p className="text-xs text-[#6b7280] dark:text-slate-400">
                AAL2 session verification protects all admin mutations.
              </p>
            </div>
          </div>

          <form onSubmit={handleVerifyMfa} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#3f3f46] dark:text-slate-300">
                6-Digit Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full rounded-2xl border border-black/10 bg-[#f8f9fa] px-4 py-3 text-center font-mono text-lg tracking-[0.35em] outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-[#111815] dark:text-white"
              />
            </div>

            {mfaError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                {mfaError}
              </p>
            )}

            <button
              type="submit"
              disabled={verifyingMfa || mfaCode.length !== 6}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-xs font-semibold text-white transition hover:bg-black/85 disabled:opacity-50 dark:bg-teal-600"
            >
              {verifyingMfa ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>{verifyingMfa ? 'Verifying...' : 'Unlock Admin Portal'}</span>
            </button>
          </form>
        </div>
      </AppShell>
    )
  }

  return <>{children}</>
}
