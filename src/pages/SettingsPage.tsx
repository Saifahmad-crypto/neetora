import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Bell,
  Check,
  Download,
  Lock,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import {
  HoldToConfirmButton,
  ProgressMorphButton,
  SquashToggle,
} from '../components/ui/MotionPrimitives'
import { useAuth } from '../context/AuthContext'
import type { PreferredLanguage } from '../types/database'

const LANGUAGES: PreferredLanguage[] = ['English', 'Hindi', 'Hinglish']
const STUDY_HOURS = [2, 4, 6, 8, 10] as const
const DAILY_GOALS = ['40', '80', '120', '160'] as const

export function SettingsPage() {
  const { user, profile, saveOnboardingProfile } = useAuth()

  const initialLang: PreferredLanguage = profile?.preferred_language ?? 'English'
  const initialHours = profile?.daily_study_hours ?? 6
  const initialGoal = (() => {
    try {
      return localStorage.getItem('neetora_daily_goal') || '80'
    } catch {
      return '80'
    }
  })()
  const initialReminders = (() => {
    try {
      return localStorage.getItem('neetora_study_reminders') !== 'false'
    } catch {
      return true
    }
  })()
  const initialAutoAdvance = (() => {
    try {
      return localStorage.getItem('neetora_auto_advance') === 'true'
    } catch {
      return false
    }
  })()
  const initialCompactView = (() => {
    try {
      return localStorage.getItem('neetora_view_density') === 'compact'
    } catch {
      return false
    }
  })()
  const initialBatterySaver = (() => {
    try {
      return localStorage.getItem('neetora_battery_saver') === 'true'
    } catch {
      return false
    }
  })()

  const [language, setLanguage] = useState(initialLang)
  const [studyHours, setStudyHours] = useState<number>(initialHours)
  const [dailyGoal, setDailyGoal] = useState<string>(initialGoal)
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(initialReminders)
  const [autoAdvance, setAutoAdvance] = useState<boolean>(initialAutoAdvance)
  const [compactView, setCompactView] = useState<boolean>(initialCompactView)
  const [batterySaver, setBatterySaver] = useState<boolean>(initialBatterySaver)

  const [confirmReset, setConfirmReset] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState(false)

  const isDirty =
    language !== initialLang ||
    studyHours !== initialHours ||
    dailyGoal !== initialGoal ||
    remindersEnabled !== initialReminders ||
    autoAdvance !== initialAutoAdvance ||
    compactView !== initialCompactView ||
    batterySaver !== initialBatterySaver

  const handleCancel = () => {
    setLanguage(initialLang)
    setStudyHours(initialHours)
    setDailyGoal(initialGoal)
    setRemindersEnabled(initialReminders)
    setAutoAdvance(initialAutoAdvance)
    setCompactView(initialCompactView)
    setBatterySaver(initialBatterySaver)
    setError(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      localStorage.setItem('neetora_daily_goal', dailyGoal)
      localStorage.setItem('neetora_daily_q_target', dailyGoal)
      localStorage.setItem('neetora_study_reminders', String(remindersEnabled))
      localStorage.setItem('neetora_auto_advance', String(autoAdvance))
      localStorage.setItem('neetora_view_density', compactView ? 'compact' : 'comfortable')
      localStorage.setItem('neetora_battery_saver', String(batterySaver))
      await saveOnboardingProfile({
        full_name: profile?.full_name ?? 'NEET Aspirant',
        neet_attempt_year: profile?.neet_attempt_year ?? 2027,
        preparation_mode: profile?.preparation_mode ?? 'self-study',
        preferred_language: language,
        daily_study_hours: studyHours,
      })
      setToast(true)
      setTimeout(() => setToast(false), 2500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      dailyGoal,
      language,
      studyHours,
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
    setDownloaded(true)
    window.setTimeout(() => setDownloaded(false), 2200)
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
      title="Settings"
      subtitle="Study goals, language, reminders, privacy & data backup"
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6 pb-6">
        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Study Plan & Language */}
        <section className="space-y-4 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#087F70]" aria-hidden="true" />
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
              Study Plan &amp; Language
            </h2>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
              Preferred explanation language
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

        {/* 2. Reminders & Practice Preferences */}
        <section className="space-y-4 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#087F70]" aria-hidden="true" />
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
              Reminders &amp; Practice Behavior
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#E3E9E5] pb-3.5 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-[#171B1A] dark:text-white">
                Daily study &amp; streak reminders
              </p>
              <p className="text-xs text-[#626B67] dark:text-slate-400">
                Show gentle in-app nudges when today&apos;s PYQ target is pending.
              </p>
            </div>
            <SquashToggle
              checked={remindersEnabled}
              onChange={setRemindersEnabled}
              label="Daily study & streak reminders"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#E3E9E5] pb-3.5 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-[#171B1A] dark:text-white">
                Auto-advance after answering MCQs
              </p>
              <p className="text-xs text-[#626B67] dark:text-slate-400">
                Move smoothly to the next question during rapid practice drills.
              </p>
            </div>
            <SquashToggle
              checked={autoAdvance}
              onChange={setAutoAdvance}
              label="Auto-advance after answering MCQs"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#E3E9E5] pb-3.5 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-[#171B1A] dark:text-white">
                View Density: {compactView ? 'Compact' : 'Comfortable'}
              </p>
              <p className="text-xs text-[#626B67] dark:text-slate-400">
                Switch between spacious comfortable reading or compact high-density lists.
              </p>
            </div>
            <SquashToggle
              checked={compactView}
              onChange={setCompactView}
              label="Compact view density"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#171B1A] dark:text-white">
                Battery Saver Mode
              </p>
              <p className="text-xs text-[#626B67] dark:text-slate-400">
                Reduce background animations and visual effects to save battery.
              </p>
            </div>
            <SquashToggle
              checked={batterySaver}
              onChange={setBatterySaver}
              label="Battery Saver Mode"
            />
          </div>
        </section>

        {/* 3. Privacy & Security */}
        <section className="space-y-3 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#087F70]" aria-hidden="true" />
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
              Privacy &amp; Security
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#171B1A] dark:text-white">
                {user ? `Signed in as ${user.email}` : 'Guest Mode (Local Storage)'}
              </p>
              <p className="text-xs text-[#626B67] dark:text-slate-400">
                {user ? 'Your progress syncs with your NEETORA account.' : 'Sign in anytime to sync across devices.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {user ? (
                <Link
                  to="/forgot-password"
                  className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Change Password
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
                >
                  Sign In
                </Link>
              )}
              <Link
                to="/privacy"
                className="rounded-xl border border-[#E3E9E5] bg-white px-3.5 py-2 text-xs font-semibold text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Data & Backup */}
        <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
                Data &amp; Backup
              </h2>
              <p className="mt-0.5 text-xs text-[#626B67] dark:text-slate-400">
                Download your solved answers, bookmarks, and speed-drill records as JSON.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-4 py-2 text-xs font-semibold text-[#171B1A] transition-colors hover:border-[#087F70] hover:bg-[#D9F0E8]/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
                  <span className="text-[#087F70] dark:text-[#20A889]">Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 text-[#087F70]" />
                  <span>Backup Progress (JSON)</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* 5. Separated Danger Zone */}
        <section className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 sm:p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                Danger Zone
              </h2>
              <p className="mt-0.5 text-xs text-[#626B67] dark:text-slate-400">
                Permanently clear local practice answers and speed drill high scores.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {user && (
                <a
                  href={`mailto:saifahmad.neetora@gmail.com?subject=${encodeURIComponent('NEETORA Account & Data Deletion Request')}&body=${encodeURIComponent(`Please delete my NEETORA account and cloud data.\nAccount Email: ${user.email ?? 'N/A'}\nUser ID: ${user.id}`)}`}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border border-rose-300/70 bg-white px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 dark:border-rose-800 dark:bg-[#19221E] dark:text-rose-300"
                >
                  Request Account Deletion
                </a>
              )}
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-800 dark:bg-[#19221E] dark:text-rose-400"
              >
                Reset Progress
              </button>
            </div>
          </div>
        </section>

        {/* 6. Sticky Save / Cancel Bar */}
        <div className="sticky bottom-16 z-20 rounded-xl border border-[#E3E9E5] bg-white/95 px-4 py-3 shadow-md backdrop-blur-md lg:bottom-2 dark:border-slate-800 dark:bg-[#19221E]/95">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {toast ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087F70] dark:text-emerald-400">
                <Check className="h-4 w-4" /> Settings saved
              </span>
            ) : (
              <span className={`text-xs font-medium ${isDirty ? 'text-[#F28C28]' : 'text-[#626B67] dark:text-slate-400'}`}>
                {isDirty ? 'You have unsaved changes' : 'All settings saved'}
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
              <ProgressMorphButton
                type="submit"
                loading={submitting}
                disabled={!isDirty}
                loadingLabel="Saving…"
              >
                Save Settings
              </ProgressMorphButton>
            </div>
          </div>
        </div>
      </form>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#E3E9E5] bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#19221E]">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                Reset all progress?
              </h4>
              <button type="button" onClick={() => setConfirmReset(false)} aria-label="Close modal">
                <X className="h-4 w-4 text-[#626B67]" />
              </button>
            </div>
            <p className="mb-4 text-xs text-[#626B67] dark:text-slate-400">
              This will permanently delete your locally solved answers and speed drill high score. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[#E3E9E5] bg-white px-4 py-2 text-xs font-semibold text-[#171B1A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <HoldToConfirmButton
                onConfirm={handleReset}
                label="Hold to Reset"
                holdingLabel="Keep holding…"
              />
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
