import { useState, type FormEvent } from 'react'
import { AlertCircle, ArrowRight, Loader2, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { BrandLogo } from '../components/common/BrandLogo'
import { ProfileEnhancementsPanel } from '../components/dashboard/ProfileEnhancementsPanel'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'
import type {
  PreferredLanguage,
  PreparationMode,
} from '../types/database'

const ATTEMPT_YEARS = [2026, 2027, 2028] as const

const PREP_MODES: { value: PreparationMode; label: string; hint: string }[] = [
  { value: 'self-study', label: 'Self-study', hint: 'Independent NCERT & PYQs' },
  { value: 'coaching', label: 'Coaching', hint: 'Offline or online batch' },
  { value: 'both', label: 'Both', hint: 'Coaching + self-revision' },
]

const LANGUAGES: PreferredLanguage[] = ['English', 'Hindi', 'Hinglish']

const STUDY_HOUR_PRESETS = [2, 4, 6, 8, 10, 12] as const

export function OnboardingPage() {
  const { user, profile, saveOnboardingProfile, signOut } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [attemptYear, setAttemptYear] = useState<number>(
    profile?.neet_attempt_year ?? 2027,
  )
  const [prepMode, setPrepMode] = useState<PreparationMode>(
    profile?.preparation_mode ?? 'self-study',
  )
  const [language, setLanguage] = useState<PreferredLanguage>(
    profile?.preferred_language ?? 'English',
  )
  const [studyHours, setStudyHours] = useState<number>(
    profile?.daily_study_hours ?? 6,
  )
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).')
      return
    }

    setSubmitting(true)
    try {
      await saveOnboardingProfile({
        full_name: fullName.trim(),
        neet_attempt_year: attemptYear,
        preparation_mode: prepMode,
        preferred_language: language,
        daily_study_hours: studyHours,
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save your profile. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-svh flex-col bg-[#f6f7f8] text-[#111315]">
      <header className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />
        <div className="flex items-center gap-3">
          {user?.email && (
            <span className="hidden text-xs text-[#5f666d] sm:inline">
              {user.email}
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Log out</span>
          </Button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-2xl">
          <ProfileEnhancementsPanel />
          <div className="rounded-3xl border border-[#111315]/8 bg-white p-7 shadow-[0_18px_45px_-22px_rgba(17,19,21,0.18)] sm:p-9">
            <span className="inline-block rounded-full bg-[#f6ee62] px-3 py-1 text-xs font-semibold text-[#111315]">
              Student Onboarding
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#111315] sm:text-3xl">
              Personalize your NEETORA profile
            </h1>
            <p className="mt-1.5 text-sm text-[#5f666d]">
              Tell us a bit about your NEET goal so we can tailor your workspace.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-6" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              {/* Full Name */}
              <div>
                <label
                  htmlFor="onboarding-name"
                  className="block text-sm font-medium text-[#111315]"
                >
                  Full name
                </label>
                <input
                  id="onboarding-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="mt-1.5 block w-full rounded-xl border border-[#111315]/15 bg-[#f6f7f8] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5f666d]/60 focus:border-[#144d2b] focus:bg-white focus:outline-none"
                />
              </div>

              {/* NEET Attempt Year */}
              <div>
                <span className="block text-sm font-medium text-[#111315]">
                  Target NEET attempt year
                </span>
                <div
                  role="group"
                  aria-label="Target NEET attempt year"
                  className="mt-2 grid grid-cols-3 gap-2.5"
                >
                  {ATTEMPT_YEARS.map((year) => {
                    const selected = attemptYear === year
                    return (
                      <button
                        key={year}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setAttemptYear(year)}
                        className={`cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                          selected
                            ? 'border-[#144d2b] bg-[#144d2b] text-white'
                            : 'border-[#111315]/12 bg-[#f6f7f8] text-[#111315] hover:border-[#111315]/30'
                        }`}
                      >
                        NEET {year}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Preparation Mode */}
              <div>
                <span className="block text-sm font-medium text-[#111315]">
                  Preparation mode
                </span>
                <div
                  role="group"
                  aria-label="Preparation mode"
                  className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                >
                  {PREP_MODES.map((mode) => {
                    const selected = prepMode === mode.value
                    return (
                      <button
                        key={mode.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setPrepMode(mode.value)}
                        className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                          selected
                            ? 'border-[#144d2b] bg-[#144d2b] text-white'
                            : 'border-[#111315]/12 bg-[#f6f7f8] text-[#111315] hover:border-[#111315]/30'
                        }`}
                      >
                        <p className="text-sm font-semibold">{mode.label}</p>
                        <p
                          className={`mt-0.5 text-xs ${
                            selected ? 'text-emerald-100' : 'text-[#5f666d]'
                          }`}
                        >
                          {mode.hint}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Preferred Language */}
              <div>
                <span className="block text-sm font-medium text-[#111315]">
                  Preferred study language
                </span>
                <div
                  role="group"
                  aria-label="Preferred study language"
                  className="mt-2 grid grid-cols-3 gap-2.5"
                >
                  {LANGUAGES.map((lang) => {
                    const selected = language === lang
                    return (
                      <button
                        key={lang}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setLanguage(lang)}
                        className={`cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                          selected
                            ? 'border-[#111315] bg-[#111315] text-white'
                            : 'border-[#111315]/12 bg-[#f6f7f8] text-[#111315] hover:border-[#111315]/30'
                        }`}
                      >
                        {lang}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Daily Available Study Hours */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="onboarding-hours"
                    className="block text-sm font-medium text-[#111315]"
                  >
                    Daily available study hours
                  </label>
                  <span className="rounded-full bg-[#f6ee62] px-2.5 py-0.5 text-xs font-semibold text-[#111315]">
                    {studyHours} hrs / day
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-6 gap-2">
                  {STUDY_HOUR_PRESETS.map((hrs) => {
                    const selected = studyHours === hrs
                    return (
                      <button
                        key={hrs}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setStudyHours(hrs)}
                        className={`cursor-pointer rounded-xl border py-2 text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-[#144d2b] bg-[#144d2b] text-white'
                            : 'border-[#111315]/12 bg-[#f6f7f8] text-[#111315] hover:border-[#111315]/30'
                        }`}
                      >
                        {hrs}h
                      </button>
                    )
                  })}
                </div>

                <input
                  id="onboarding-hours"
                  type="range"
                  min={1}
                  max={14}
                  step={0.5}
                  value={studyHours}
                  onChange={(e) => setStudyHours(Number(e.target.value))}
                  className="mt-3 w-full accent-[#144d2b]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Saving profile...</span>
                  </>
                ) : (
                  <>
                    <span>Complete setup</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
