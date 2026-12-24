import type { ReactNode } from 'react'
import { AlertTriangle, ArrowLeft, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { BrandLogo } from '../common/BrandLogo'
import { AuthRingBadge } from './AuthRingBadge'

interface AuthLayoutProps {
  badge: string
  title: string
  subtitle: string
  mode?: 'login' | 'signup'
  ringProgress?: number
  completed?: boolean
  children: ReactNode
}

export function AuthLayout({
  badge,
  title,
  subtitle,
  mode,
  ringProgress,
  completed = false,
  children,
}: AuthLayoutProps) {
  const { isConfigured } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="flex min-h-svh flex-col bg-[#F8FAF8] text-[#171B1A] transition-colors dark:bg-[#111815] dark:text-[#F1F5F2]">
      <header className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between border-b border-[#E3E9E5] px-4 sm:px-6 lg:px-8 dark:border-[#344139]">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E3E9E5] bg-white text-[#626B67] transition-colors hover:border-[#087F70] hover:text-[#087F70] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE] dark:hover:border-[#20A889] dark:hover:text-[#F1F5F2]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#626B67] transition-colors hover:bg-[#D9F0E8]/60 hover:text-[#087F70] dark:text-[#AAB7AE] dark:hover:bg-[#173D33] dark:hover:text-[#F1F5F2]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 pt-5 pb-8 sm:items-center sm:px-6 sm:py-10">
        <div className="w-full max-w-[420px]">
          <div className="rounded-3xl border border-[#E3E9E5] bg-white p-6 shadow-[0_18px_48px_-24px_rgba(8,127,112,0.18),0_2px_8px_rgba(0,0,0,0.04)] sm:p-7 dark:border-[#344139] dark:bg-[#19221E] dark:shadow-[0_24px_56px_-20px_rgba(0,0,0,0.6)]">
            {mode ? (
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="mx-auto mb-5 grid max-w-[220px] grid-cols-2 rounded-full border border-[#E3E9E5] bg-[#F8FAF8] p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)] dark:border-[#344139] dark:bg-[#111815]"
              >
                <Link
                  to="/login"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`rounded-full py-1.5 text-center text-xs font-semibold transition-all ${
                    mode === 'login'
                      ? 'bg-white text-[#171B1A] shadow-xs dark:bg-[#222D27] dark:text-[#F1F5F2]'
                      : 'text-[#626B67] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`rounded-full py-1.5 text-center text-xs font-semibold transition-all ${
                    mode === 'signup'
                      ? 'bg-white text-[#171B1A] shadow-xs dark:bg-[#222D27] dark:text-[#F1F5F2]'
                      : 'text-[#626B67] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                  }`}
                >
                  Join
                </Link>
              </div>
            ) : (
              <span className="inline-block rounded-md bg-[#D9F0E8] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                {badge}
              </span>
            )}

            {typeof ringProgress === 'number' && (
              <div className="mb-4">
                <AuthRingBadge progress={ringProgress} completed={completed} />
              </div>
            )}

            <div className={typeof ringProgress === 'number' ? 'text-center' : ''}>
              <h1 className="text-xl font-semibold tracking-tight text-[#171B1A] sm:text-2xl dark:text-[#F1F5F2]">
                {title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#626B67] sm:text-sm dark:text-[#AAB7AE]">
                {subtitle}
              </p>
            </div>

            {!isConfigured && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#F28C28]/40 bg-[#F28C28]/10 p-3 text-xs text-[#171B1A] dark:text-[#F1F5F2]"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F28C28]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Supabase not configured</p>
                  <p className="mt-0.5 text-[#626B67] dark:text-[#AAB7AE]">
                    Add <code>VITE_SUPABASE_URL</code> and{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
                    <code>.env.local</code> (or Vercel Environment Variables) to
                    enable authentication.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5">{children}</div>
          </div>

          <p className="mt-4 text-center text-xs text-[#626B67] dark:text-[#AAB7AE]">
            Studying in guest mode?{' '}
            <Link
              to="/dashboard"
              className="font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
            >
              Continue without signing in →
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
