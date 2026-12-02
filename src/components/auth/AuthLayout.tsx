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
    <div className="flex min-h-svh flex-col bg-[#f6f7f8] text-[#111315]">
      <header className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#5f666d] transition-colors hover:bg-white hover:text-[#111315]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-[#111315]/8 bg-white p-7 shadow-[0_18px_45px_-22px_rgba(17,19,21,0.18)] sm:p-9">
            <span className="inline-block rounded-full bg-[#f6ee62] px-3 py-1 text-xs font-semibold text-[#111315]">
              {badge}
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#111315] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[#5f666d]">{subtitle}</p>

            {!isConfigured && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Supabase not configured</p>
                  <p className="mt-0.5 text-amber-800">
                    Add <code>VITE_SUPABASE_URL</code> and{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
                    <code>.env.local</code> (or Vercel Environment Variables) to
                    enable authentication.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
