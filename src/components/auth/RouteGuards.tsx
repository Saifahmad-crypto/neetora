import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

function FullPageSpinner() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-svh flex-col items-center justify-center gap-3 bg-slate-50 text-slate-900 dark:bg-[#080e1f] dark:text-slate-100"
    >
      <Loader2
        className="h-7 w-7 animate-spin text-teal-500"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Checking your session...
      </p>
    </div>
  )
}

interface ProtectedRouteProps {
  children: ReactNode
  requireOnboarding?: boolean
}

export function ProtectedRoute({
  children,
  requireOnboarding = false,
}: ProtectedRouteProps) {
  const { user, profile, loading, profileLoading } = useAuth()
  const location = useLocation()

  if (loading || (user && profileLoading)) {
    return <FullPageSpinner />
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requireOnboarding && !profile?.onboarding_completed) {
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, profile, loading, profileLoading } = useAuth()

  if (loading || (user && profileLoading)) {
    return <FullPageSpinner />
  }

  if (user) {
    return (
      <Navigate
        to={profile?.onboarding_completed ? '/dashboard' : '/onboarding'}
        replace
      />
    )
  }

  return <>{children}</>
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin, loading, profileLoading } = useAuth()

  if (loading || (user && profileLoading)) {
    return <FullPageSpinner />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!profile?.onboarding_completed) {
    return <Navigate to="/onboarding" replace />
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
