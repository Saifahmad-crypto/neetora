import { useState } from 'react'
import { CheckCircle2, Loader2, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { BrandLogo } from '../components/common/BrandLogo'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'

export function DashboardPage() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-svh flex-col bg-[#f6f7f8] text-[#111315]">
      <header className="border-b border-[#111315]/8 bg-white">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <div className="flex items-center gap-3">
            {user?.email && (
              <span className="hidden text-sm text-[#5f666d] sm:inline">
                {user.email}
              </span>
            )}
            <Button
              variant="secondary"
              size="sm"
              disabled={signingOut}
              onClick={handleSignOut}
            >
              {signingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#111315]/8 bg-white p-7 shadow-[0_18px_45px_-22px_rgba(17,19,21,0.16)] sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f6ee62] px-3 py-1 text-xs font-semibold text-[#111315]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#144d2b]" aria-hidden="true" />
            <span>Authenticated Student Workspace</span>
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#111315]">
            Welcome, {profile?.full_name ?? 'Student'}
          </h1>
          <p className="mt-2 text-base text-[#5f666d]">
            Your NEETORA account and onboarding profile are saved securely.
            Study modules and dashboard features will be added here next.
          </p>

          {profile && (
            <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#111315]/8 bg-[#f6f7f8] p-4">
                <dt className="text-xs font-medium text-[#5f666d]">
                  Target Attempt
                </dt>
                <dd className="mt-1 text-base font-semibold text-[#111315]">
                  NEET {profile.neet_attempt_year}
                </dd>
              </div>
              <div className="rounded-2xl border border-[#111315]/8 bg-[#f6f7f8] p-4">
                <dt className="text-xs font-medium text-[#5f666d]">
                  Preparation Mode
                </dt>
                <dd className="mt-1 text-base font-semibold capitalize text-[#111315]">
                  {profile.preparation_mode}
                </dd>
              </div>
              <div className="rounded-2xl border border-[#111315]/8 bg-[#f6f7f8] p-4">
                <dt className="text-xs font-medium text-[#5f666d]">
                  Preferred Language
                </dt>
                <dd className="mt-1 text-base font-semibold text-[#111315]">
                  {profile.preferred_language}
                </dd>
              </div>
              <div className="rounded-2xl border border-[#111315]/8 bg-[#f6f7f8] p-4">
                <dt className="text-xs font-medium text-[#5f666d]">
                  Daily Study Goal
                </dt>
                <dd className="mt-1 text-base font-semibold text-[#144d2b]">
                  {profile.daily_study_hours} hrs / day
                </dd>
              </div>
            </dl>
          )}
        </div>
      </main>
    </div>
  )
}
