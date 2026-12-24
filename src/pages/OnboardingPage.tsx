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

  const handleCancel = () => {
    setFullName(initialFullName)
    setAttemptYear(initialYear)
    setPrepMode(initialMode)
    setLanguage(initialLang)
    setStudyHours(initialHours)
    setDreamCollege(initialCollege)
    setDailyGoal(initialGoal)
    setError(null)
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
    `min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
      active
        ? 'border-[#087F70] bg-[#087F70] text-white'
        : 'border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] hover:bg-[#D9F0E8]/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
    }`

  return (
    <AppShell
      title="My Profile & Preferences"
      subtitle="Manage your NEET target, study plan & progress"
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6 pb-6">
        {/* 1. Editorial Profile Header */}
        <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setAvatarMenuOpen((o) => !o)}
                aria-label="Edit profile photo or color"
                className="relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-[#087F70]"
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
                <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#087F70] text-white shadow">
                  <Camera className="h-3 w-3" />
                </span>
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-semibold text-[#171B1A] dark:text-white">
                  {fullName || 'NEET Aspirant'}
                </h2>
                <span className="rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[11px] font-semibold text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
                  NEET {attemptYear}
                </span>
              </div>
              <p className="truncate text-xs text-[#626B67] dark:text-slate-400">
                {user?.email ?? 'Guest Mode · Local Progress'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#171B1A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Trophy className="h-3 w-3 text-[#087F70]" /> {stats.total} Qs Solved
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#171B1A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Sparkles className="h-3 w-3 text-[#F28C28]" /> 60s Best: {stats.speedBest}
                </span>
              </div>
            </div>
          </div>

          {avatarMenuOpen && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E9E5] pt-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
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
                    className={`h-6 w-6 cursor-pointer rounded-full transition ${avatarColor === c ? 'ring-2 ring-[#087F70] ring-offset-2 dark:ring-offset-slate-900' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-1.5 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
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
                    className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 2. Target Section */}
        <section className="space-y-4 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
            Target &amp; Exam Goal
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="min-h-[42px] w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="dream-college" className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
                Dream medical college
              </label>
              <input
                id="dream-college"
                type="text"
                value={dreamCollege}
                onChange={(e) => setDreamCollege(e.target.value)}
                placeholder="e.g. AIIMS Delhi"
                className="min-h-[42px] w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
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
              <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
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
          </div>
        </section>

        {/* 3. Study Plan Section */}
        <section className="space-y-4 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
            Study Plan
          </h3>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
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
            <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
              Daily study hours
            </span>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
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
            <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
              Daily question goal
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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

        {/* 4. Data & Backup */}
        <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
                Data &amp; Backup
              </h3>
              <p className="mt-0.5 text-xs text-[#626B67] dark:text-slate-400">
                Download your solved answers, bookmarks, and speed-drill records as JSON.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-4 py-2 text-xs font-semibold text-[#171B1A] transition-colors hover:border-[#087F70] hover:bg-[#D9F0E8]/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <Download className="h-4 w-4 text-[#087F70]" />
              <span>Backup Progress (JSON)</span>
            </button>
          </div>
        </section>

        {/* 5. Separated Danger Zone */}
        <section className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 sm:p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                Danger Zone
              </h3>
              <p className="mt-0.5 text-xs text-[#626B67] dark:text-slate-400">
                Permanently clear local practice answers and speed drill high scores.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-400"
            >
              Reset Progress
            </button>
          </div>
        </section>

        {/* 6. Sticky Save / Cancel Bar (respects mobile safe-area & never overlaps nav/content) */}
        <div className="sticky bottom-16 z-20 rounded-xl border border-[#E3E9E5] bg-white/95 px-4 py-3 shadow-md backdrop-blur-md lg:bottom-2 dark:border-slate-800 dark:bg-[#0d152a]/95">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {toast ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087F70] dark:text-emerald-400">
                <Check className="h-4 w-4" /> Profile updated
              </span>
            ) : (
              <span className={`text-xs font-medium ${isDirty ? 'text-[#F28C28]' : 'text-[#626B67] dark:text-slate-400'}`}>
                {isDirty ? 'You have unsaved changes' : 'All changes saved'}
              </span>
            )}
            <div className="flex items-center gap-2">
              {isDirty && (
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={submitting}
                  className="min-h-[40px] cursor-pointer rounded-xl border border-[#E3E9E5] bg-white px-4 py-2 text-xs font-semibold text-[#171B1A] hover:bg-[#F8FAF8] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={!isDirty || submitting}
                className="min-h-[40px] cursor-pointer rounded-xl bg-[#087F70] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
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
