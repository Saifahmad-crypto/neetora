import type { ReactNode } from 'react'
import { AlertTriangle, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { BrandLogo } from '../common/BrandLogo'

interface AuthLayoutProps {
  badge: string
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({
  badge,
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  const { isConfigured } = useAuth()

  return (
    <div className="flex min-h-svh flex-col bg-[#F8FAF8] text-[#171B1A]">
      <header className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between border-b border-[#E3E9E5] px-4 sm:px-6 lg:px-8">
        <BrandLogo />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#626B67] transition-colors hover:bg-[#D9F0E8]/60 hover:text-[#087F70]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 pt-5 pb-8 sm:items-center sm:px-6 sm:py-10">
        <div className="w-full max-w-[420px]">
          <div className="rounded-2xl border border-[#E3E9E5] border-t-2 border-t-[#087F70] bg-white p-5 sm:p-7">
            <span className="inline-block rounded-md bg-[#D9F0E8] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#087F70]">
              {badge}
            </span>
            <h1 className="mt-3 text-xl font-semibold tracking-tight text-[#171B1A] sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#626B67] sm:text-sm">
              {subtitle}
            </p>

            {!isConfigured && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#F28C28]/40 bg-[#F28C28]/10 p-3 text-xs text-[#171B1A]"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F28C28]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Supabase not configured</p>
                  <p className="mt-0.5 text-[#626B67]">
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

          <p className="mt-4 text-center text-xs text-[#626B67]">
            Studying in guest mode?{' '}
            <Link
              to="/dashboard"
              className="font-semibold text-[#087F70] hover:underline"
            >
              Continue without signing in →
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
