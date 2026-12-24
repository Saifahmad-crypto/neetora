import { useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, Camera, Check, Download, Sparkles, Trophy, X } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import type { PreferredLanguage, PreparationMode } from '../types/database'

const ATTEMPT_YEARS = [2026, 2027, 2028]
const PREP_MODES: { value: PreparationMode; label: string }[] = [
  { value: 'self-study', label: 'Self-study' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'both', label: 'Both' },
]
const LANGUAGES: PreferredLanguage[] = ['English', 'Hindi', 'Hinglish']
const STUDY_HOURS = [4, 6, 8, 10, 12]
const DAILY_GOALS = ['15', '30', '50', '100']
const AVATAR_COLORS = ['#10b981', '#14b8a6', '#6366f1', '#f59e0b', '#ec4899']

function countKeys(key: string): number {
  try {
    const raw = localStorage.getItem(key)
    return raw ? Object.keys(JSON.parse(raw) as Record<string, unknown>).length : 0
  } catch {
    return 0
  }
}

export function OnboardingPage() {
  const { user, profile, saveOnboardingProfile } = useAuth()

  const initialFullName = profile?.full_name ?? ''
  const initialYear = profile?.neet_attempt_year ?? 2027
  const initialMode: PreparationMode = profile?.preparation_mode ?? 'self-study'
  const initialLang: PreferredLanguage = profile?.preferred_language ?? 'English'
  const initialHours = profile?.daily_study_hours ?? 6
  const initialCollege = localStorage.getItem('neetora_dream_college') ?? 'AIIMS Delhi'
  const initialGoal = localStorage.getItem('neetora_daily_goal') ?? '30'

  const [fullName, setFullName] = useState(initialFullName)
  const [attemptYear, setAttemptYear] = useState<number>(initialYear)
  const [prepMode, setPrepMode] = useState<PreparationMode>(initialMode)
  const [language, setLanguage] = useState<PreferredLanguage>(initialLang)
  const [studyHours, setStudyHours] = useState<number>(initialHours)
  const [dreamCollege, setDreamCollege] = useState(initialCollege)
  const [dailyGoal, setDailyGoal] = useState(initialGoal)

  const [avatarColor, setAvatarColor] = useState(
    () => localStorage.getItem('neetora_avatar_color') ?? '#10b981',
  )
  const [avatarPhoto, setAvatarPhoto] = useState<string | null>(
    () => localStorage.getItem('neetora_avatar_photo'),
  )
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState(false)

  const stats = useMemo(() => {
    const total =
      countKeys('neetora_phyhack_answers') +
      countKeys('neetora_chemhack_answers') +
      countKeys('neetora_jee_answers') +
      countKeys('neetora_sheets_answers')
    const speedBest = Number(localStorage.getItem('neetora_speed_best') ?? '0')
    return { total, speedBest }
  }, [])

  const isDirty =
    fullName.trim() !== initialFullName.trim() ||
    attemptYear !== initialYear ||
    prepMode !== initialMode ||
    language !== initialLang ||
    studyHours !== initialHours ||
    dreamCollege.trim() !== initialCollege.trim() ||
    dailyGoal !== initialGoal

  const initials = (fullName || profile?.full_name || user?.email || 'NT')
    .slice(0, 2)
    .toUpperCase()

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null
      if (result) {
        setAvatarPhoto(result)
        try {
          localStorage.setItem('neetora_avatar_photo', result)
          window.dispatchEvent(new Event('neetora-avatar-updated'))
        } catch {
          // ignore
        }
      }
      setAvatarMenuOpen(false)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!fullName.trim()) {
      setError('Please enter your name.')
      return
    }
    setSubmitting(true)
    try {
      localStorage.setItem('neetora_dream_college', dreamCollege.trim() || 'AIIMS Delhi')
      localStorage.setItem('neetora_daily_goal', dailyGoal)
      await saveOnboardingProfile({
        full_name: fullName.trim(),
        neet_attempt_year: attemptYear,
        preparation_mode: prepMode,
        preferred_language: language,
        daily_study_hours: studyHours,
      })
      setToast(true)
      setTimeout(() => setToast(false), 2500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      dreamCollege,
      dailyGoal,
      phyhack: localStorage.getItem('neetora_phyhack_answers'),
      chemhack: localStorage.getItem('neetora_chemhack_answers'),
      jee: localStorage.getItem('neetora_jee_answers'),
      sheets: localStorage.getItem('neetora_sheets_answers'),
      speedBest: localStorage.getItem('neetora_speed_best'),
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'neetoraa-progress-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleReset = () => {
    ;[
      'neetora_phyhack_answers',
      'neetora_chemhack_answers',
      'neetora_jee_answers',
      'neetora_sheets_answers',
      'neetora_speed_best',
    ].forEach((k) => localStorage.removeItem(k))
    setConfirmReset(false)
    window.location.reload()
  }

  const chipClass = (active: boolean) =>
    `min-h-[44px] rounded-2xl px-3.5 py-2 text-xs font-medium transition-all duration-150 ${
      active
        ? 'bg-emerald-600 text-white shadow-sm'
        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
    }`

  return (
    <AppShell
      title="My Profile & Preferences"
      subtitle="Manage your NEET target, study plan & progress"
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-5 pb-28">
        {/* 1. Compact Header Card */}
        <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#0d152a]">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setAvatarMenuOpen((o) => !o)}
                aria-label="Edit profile photo or color"
                className="relative flex h-14 w-14 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {avatarPhoto ? (
                  <img
                    src={avatarPhoto}
                    alt="Profile"
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-full text-base font-semibold text-white"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {initials}
                  </span>
                )}
                <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow">
                  <Camera className="h-3 w-3" />
                </span>
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                  {fullName || 'NEET Aspirant'}
                </h2>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  NEET {attemptYear}
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user?.email ?? 'Guest Mode'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Trophy className="h-3 w-3 text-emerald-600" /> {stats.total} Qs Solved
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Sparkles className="h-3 w-3 text-emerald-600" /> 60s Best: {stats.speedBest}
                </span>
              </div>
            </div>
          </div>

          {avatarMenuOpen && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Avatar color ${c}`}
                    onClick={() => {
                      setAvatarColor(c)
                      localStorage.setItem('neetora_avatar_color', c)
                      window.dispatchEvent(new Event('neetora-avatar-updated'))
                    }}
                    className={`h-6 w-6 rounded-full transition ${avatarColor === c ? 'ring-2 ring-emerald-600 ring-offset-2 dark:ring-offset-slate-900' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200">
                  Upload Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {avatarPhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarPhoto(null)
                      localStorage.removeItem('neetora_avatar_photo')
                      window.dispatchEvent(new Event('neetora-avatar-updated'))
                    }}
                    className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 2. Target Card */}
        <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm dark:bg-[#0d152a]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Target
          </h3>
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="min-h-[44px] w-full rounded-2xl bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
              NEET attempt year
            </span>
            <div className="grid grid-cols-3 gap-2">
              {ATTEMPT_YEARS.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setAttemptYear(y)}
                  className={chipClass(attemptYear === y)}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="dream-college" className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
              Dream medical college
            </label>
            <input
              id="dream-college"
              type="text"
              value={dreamCollege}
              onChange={(e) => setDreamCollege(e.target.value)}
              className="min-h-[44px] w-full rounded-2xl bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
              Preparation mode
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PREP_MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setPrepMode(m.value)}
                  className={chipClass(prepMode === m.value)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Study Plan Card */}
        <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm dark:bg-[#0d152a]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Study plan
          </h3>
          <div>
            <span className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
              Preferred language
            </span>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={chipClass(language === lang)}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
              Daily study hours
            </span>
            <div className="grid grid-cols-5 gap-2">
              {STUDY_HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setStudyHours(h)}
                  className={chipClass(studyHours === h)}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
              Daily question goal
            </span>
            <div className="grid grid-cols-4 gap-2">
              {DAILY_GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setDailyGoal(g)}
                  className={chipClass(dailyGoal === g)}
                >
                  {g} Qs
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Data Card */}
        <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-[#0d152a]">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Data
          </h3>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            Backup Progress (JSON)
          </button>
        </section>

        {/* 5. Danger Zone */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
          >
            Reset Progress
          </button>
        </div>

        {/* 6. Sticky Bottom Save Bar */}
        <div className="fixed right-0 bottom-16 left-0 z-30 border-t border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md lg:bottom-0 lg:left-64 dark:border-slate-800 dark:bg-[#0b1120]/95">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            {toast ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="h-4 w-4" /> Profile updated
              </span>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {isDirty ? 'You have unsaved changes' : 'All changes saved'}
              </span>
            )}
            <button
              type="submit"
              disabled={!isDirty || submitting}
              className="min-h-[44px] rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Reset all progress?
              </h4>
              <button type="button" onClick={() => setConfirmReset(false)} aria-label="Close modal">
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              This will clear your solved questions and 60s drill best score from this device.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-xl bg-slate-100 px-4 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[40px] rounded-xl bg-rose-600 px-4 text-xs font-medium text-white hover:bg-rose-700"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
