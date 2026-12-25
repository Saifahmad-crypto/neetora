import { useQuery } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Award,
  Camera,
  Check,
  Eye,
  Flame,
  Lock,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { fetchMyAttempts } from '../services/examService'
import { fetchPracticeAttempts, fetchStudySessions } from '../services/studyService'
import type { PreparationMode } from '../types/database'

const ATTEMPT_YEARS = [2027, 2028, 2029]
const PREP_MODES: { value: PreparationMode; label: string }[] = [
  { value: 'self-study', label: 'Self-study' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'both', label: 'Both' },
]
const EDUCATION_STATUSES = ['Class 11', 'Class 12', 'Dropper'] as const
type EducationStatus = (typeof EDUCATION_STATUSES)[number]

const AVATAR_COLORS = ['#087F70', '#14b8a6', '#F28C28', '#0d9488', '#334155']
const BANNER_THEMES = [
  {
    id: 'minimal',
    label: 'Minimal',
    swatch: 'bg-[#F8FAF8] border-[#D1DBD6] dark:bg-[#222D27] dark:border-[#344139]',
    cls: 'bg-[#F8FAF8] border-b border-[#E3E9E5] dark:bg-[#222D27] dark:border-[#344139]',
  },
  {
    id: 'mint',
    label: 'Mint Canopy',
    swatch: 'bg-[#D9F0E8] border-[#087F70]/40 dark:bg-[#173D33] dark:border-[#20A889]/50',
    cls: 'bg-[#D9F0E8] border-b border-[#087F70]/25 dark:bg-[#173D33] dark:border-[#20A889]/35',
  },
  {
    id: 'teal',
    label: 'Deep Teal',
    swatch: 'bg-[#087F70]/20 border-[#087F70]/50 dark:bg-[#20A889]/25 dark:border-[#20A889]/60',
    cls: 'bg-[#087F70]/15 border-b border-[#087F70]/30 dark:bg-[#20A889]/20 dark:border-[#20A889]/40',
  },
  {
    id: 'amber',
    label: 'Warm Highlight',
    swatch: 'bg-[#F28C28]/25 border-[#F28C28]/50 dark:bg-[#F0A34A]/25 dark:border-[#F0A34A]/60',
    cls: 'bg-[#F28C28]/15 border-b border-[#F28C28]/35 dark:bg-[#F0A34A]/20 dark:border-[#F0A34A]/40',
  },
] as const
type BannerThemeId = (typeof BANNER_THEMES)[number]['id']

function countKeys(key: string): number {
  try {
    const raw = localStorage.getItem(key)
    return raw ? Object.keys(JSON.parse(raw) as Record<string, unknown>).length : 0
  } catch {
    return 0
  }
}

function computeBestStreak(dates: string[]): number {
  if (dates.length === 0) return 0
  const uniqueDays = Array.from(
    new Set(dates.map((d) => new Date(d).toISOString().slice(0, 10))),
  ).sort()
  let best = 1
  let cur = 1
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1]).getTime()
    const curr = new Date(uniqueDays[i]).getTime()
    if (curr - prev === 86_400_000) {
      cur += 1
      if (cur > best) best = cur
    } else {
      cur = 1
    }
  }
  return best
}

export function OnboardingPage() {
  const { user, profile, saveOnboardingProfile } = useAuth()

  const initialFullName = profile?.full_name ?? ''
  const initialYear = profile?.neet_attempt_year ?? 2027
  const initialMode: PreparationMode = profile?.preparation_mode ?? 'self-study'
  const initialCollege = localStorage.getItem('neetora_dream_college') ?? 'AIIMS Delhi'
  const initialBio = localStorage.getItem('neetora_student_bio') ?? ''
  const initialEdu = (localStorage.getItem('neetora_education_status') as EducationStatus) || 'Dropper'
  const initialBanner = (localStorage.getItem('neetora_profile_banner') as BannerThemeId) || 'mint'
  const initialShowAch = localStorage.getItem('neetora_show_achievements') !== 'false'
  const initialVisibility = (localStorage.getItem('neetora_profile_visibility') as 'private' | 'cohort') || 'private'

  const [fullName, setFullName] = useState(initialFullName)
  const [studentBio, setStudentBio] = useState(initialBio)
  const [attemptYear, setAttemptYear] = useState<number>(initialYear)
  const [prepMode, setPrepMode] = useState<PreparationMode>(initialMode)
  const [educationStatus, setEducationStatus] = useState<EducationStatus>(initialEdu)
  const [dreamCollege, setDreamCollege] = useState(initialCollege)

  const [avatarColor, setAvatarColor] = useState(
    () => localStorage.getItem('neetora_avatar_color') ?? '#087F70',
  )
  const [avatarPhoto, setAvatarPhoto] = useState<string | null>(
    () => localStorage.getItem('neetora_avatar_photo'),
  )
  const [bannerTheme, setBannerTheme] = useState<BannerThemeId>(initialBanner)
  const [showAchievements, setShowAchievements] = useState<boolean>(initialShowAch)
  const [profileVisibility, setProfileVisibility] = useState<'private' | 'cohort'>(initialVisibility)

  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState(false)

  // Real backend study records (empty arrays when in guest mode)
  const { data: practiceAttempts = [] } = useQuery({
    queryKey: ['profile-practice-attempts', user?.id],
    queryFn: () => fetchPracticeAttempts(user!.id),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  })

  const { data: studySessions = [] } = useQuery({
    queryKey: ['profile-study-sessions', user?.id],
    queryFn: () => fetchStudySessions(user!.id),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  })

  const { data: examAttempts = [] } = useQuery({
    queryKey: ['profile-exam-attempts', user?.id],
    queryFn: () => fetchMyAttempts(user!.id),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  })

  const stats = useMemo(() => {
    const localTotal =
      countKeys('neetora_phyhack_answers') +
      countKeys('neetora_chemhack_answers') +
      countKeys('neetora_jee_answers') +
      countKeys('neetora_sheets_answers')
    const speedBest = Number(localStorage.getItem('neetora_speed_best') ?? '0')

    const attemptQuestions = practiceAttempts.reduce((sum, a) => sum + a.total_questions, 0)
    const totalSolved = attemptQuestions > 0 ? attemptQuestions : localTotal
    const correctCount = practiceAttempts.reduce((sum, a) => sum + a.correct_count, 0)
    const overallAccuracy =
      attemptQuestions > 0
        ? Math.round((correctCount / attemptQuestions) * 100)
        : null

    const completedMocks =
      examAttempts.filter((e) => e.status !== 'in_progress').length +
      practiceAttempts.filter((a) => a.chapter.toLowerCase().includes('mock')).length

    const scoredMocks = examAttempts
      .filter((e) => e.status === 'released' && typeof e.verified_score === 'number')
      .map((e) => e.verified_score as number)
      .filter((s) => s > 0)
    const bestMockScore = scoredMocks.length > 0 ? Math.max(...scoredMocks) : null

    const allDates = [
      ...studySessions.map((s) => s.created_at),
      ...practiceAttempts.map((a) => a.created_at),
    ]
    const totalStudyDays = new Set(
      allDates.map((d) => new Date(d).toISOString().slice(0, 10)),
    ).size
    const bestStreak = computeBestStreak(allDates)

    const subjects = (['Biology', 'Physics', 'Chemistry'] as const).map((subj) => {
      const rows = practiceAttempts.filter((a) => a.subject === subj)
      const qCount = rows.reduce((sum, r) => sum + r.total_questions, 0)
      const cCount = rows.reduce((sum, r) => sum + r.correct_count, 0)
      const acc = qCount > 0 ? Math.round((cCount / qCount) * 100) : null
      return { subject: subj, count: qCount, accuracy: acc }
    })

    return {
      totalSolved,
      speedBest,
      overallAccuracy,
      completedMocks,
      bestMockScore,
      totalStudyDays,
      bestStreak,
      subjects,
    }
  }, [practiceAttempts, studySessions, examAttempts])

  const achievements = useMemo(
    () => [
      {
        id: 'first-step',
        title: 'First Step',
        desc: 'Solve your first NEET question',
        unlocked: stats.totalSolved >= 1,
      },
      {
        id: 'consistent',
        title: 'Consistent',
        desc: 'Reach a 7-day study streak',
        unlocked: stats.bestStreak >= 7,
      },
      {
        id: 'mock-master',
        title: 'Mock Master',
        desc: 'Complete your first mock test',
        unlocked: stats.completedMocks >= 1,
      },
      {
        id: 'accuracy-pro',
        title: 'Accuracy Pro',
        desc: '75%+ accuracy (min. 10 Qs)',
        unlocked:
          stats.totalSolved >= 10 &&
          stats.overallAccuracy !== null &&
          stats.overallAccuracy >= 75,
      },
      {
        id: 'practice-champion',
        title: 'Practice Champion',
        desc: 'Solve 100+ practice questions',
        unlocked: stats.totalSolved >= 100,
      },
    ],
    [stats],
  )

  const isDirty =
    fullName.trim() !== initialFullName.trim() ||
    studentBio.trim() !== initialBio.trim() ||
    attemptYear !== initialYear ||
    prepMode !== initialMode ||
    educationStatus !== initialEdu ||
    dreamCollege.trim() !== initialCollege.trim() ||
    bannerTheme !== initialBanner ||
    showAchievements !== initialShowAch ||
    profileVisibility !== initialVisibility

  const initials = (fullName || profile?.full_name || user?.email || 'NT')
    .slice(0, 2)
    .toUpperCase()

  const joinedLabel = useMemo(() => {
    const raw = profile?.created_at || user?.created_at
    if (!raw) return 'Guest Session'
    try {
      return `Joined ${new Date(raw).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })}`
    } catch {
      return 'Active Member'
    }
  }, [profile?.created_at, user?.created_at])

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile photo must be smaller than 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null
      if (result) {
        setAvatarPhoto(result)
        setError(null)
        try {
          localStorage.setItem('neetora_avatar_photo', result)
          window.dispatchEvent(new Event('neetora-avatar-updated'))
        } catch {
          setError('Could not store image locally (storage quota exceeded).')
        }
      }
      setAvatarMenuOpen(false)
    }
    reader.readAsDataURL(file)
  }

  const handleCancel = () => {
    setFullName(initialFullName)
    setStudentBio(initialBio)
    setAttemptYear(initialYear)
    setPrepMode(initialMode)
    setEducationStatus(initialEdu)
    setDreamCollege(initialCollege)
    setBannerTheme(initialBanner)
    setShowAchievements(initialShowAch)
    setProfileVisibility(initialVisibility)
    setError(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!fullName.trim()) {
      setError('Please enter your name.')
      return
    }
    if (studentBio.trim().length > 160) {
      setError('Student bio must be 160 characters or fewer.')
      return
    }
    setSubmitting(true)
    try {
      localStorage.setItem('neetora_dream_college', dreamCollege.trim() || 'AIIMS Delhi')
      localStorage.setItem('neetora_student_bio', studentBio.trim())
      localStorage.setItem('neetora_education_status', educationStatus)
      localStorage.setItem('neetora_profile_banner', bannerTheme)
      localStorage.setItem('neetora_show_achievements', String(showAchievements))
      localStorage.setItem('neetora_profile_visibility', profileVisibility)

      await saveOnboardingProfile({
        full_name: fullName.trim(),
        neet_attempt_year: attemptYear,
        preparation_mode: prepMode,
        preferred_language: profile?.preferred_language ?? 'English',
        daily_study_hours: profile?.daily_study_hours ?? 6,
      })
      setToast(true)
      setTimeout(() => setToast(false), 2500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setSubmitting(false)
    }
  }

  const chipClass = (active: boolean) =>
    `min-h-[40px] cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
      active
        ? 'border-[#087F70] bg-[#087F70] text-white'
        : 'border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] hover:bg-[#D9F0E8]/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
    }`

  const activeBannerCls =
    BANNER_THEMES.find((b) => b.id === bannerTheme)?.cls ?? BANNER_THEMES[1].cls

  return (
    <AppShell
      title="My Profile"
      subtitle="Student identity, study statistics, achievements & appearance"
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6 pb-6">
        {/* 1. Student Identity Header with Optional Profile Banner */}
        <section className="overflow-hidden rounded-xl border border-[#E3E9E5] bg-white dark:border-slate-800 dark:bg-[#19221E]">
          <div className={`h-14 w-full px-4 sm:px-5 flex items-center justify-between ${activeBannerCls}`}>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
              NEET {attemptYear} · {educationStatus}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#626B67] dark:text-slate-400">
              {profileVisibility === 'private' ? (
                <>
                  <Lock className="h-3 w-3" /> Private Profile
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3 text-[#087F70]" /> Cohort Visible
                </>
              )}
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => setAvatarMenuOpen((o) => !o)}
                  aria-label="Edit profile photo or color"
                  className="relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-white shadow-xs focus:outline-none focus:ring-2 focus:ring-[#087F70]"
                >
                  {avatarPhoto ? (
                    <img
                      src={avatarPhoto}
                      alt="Profile"
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-semibold text-white"
                      style={{ backgroundColor: avatarColor }}
                    >
                      {initials}
                    </span>
                  )}
                  <span className="absolute -right-0.5 -bottom-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#087F70] text-white shadow">
                    <Camera className="h-3 w-3" />
                  </span>
                </button>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold text-[#171B1A] dark:text-white">
                    {fullName || 'NEET Aspirant'}
                  </h2>
                  <span className="rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[11px] font-semibold text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {dreamCollege || 'AIIMS Delhi'}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#626B67] dark:text-slate-400">
                  {user?.email ?? 'Guest Mode'} · {joinedLabel}
                </p>
                {studentBio.trim() && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#171B1A] dark:text-slate-300">
                    {studentBio}
                  </p>
                )}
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
                    Upload Photo (max 2MB)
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
          </div>
        </section>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 2. Personal Study Statistics (Real Backend + Local Activity) */}
        <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
              Personal Study Statistics
            </h3>
            <Link to="/analytics" className="text-xs font-semibold text-[#087F70] hover:underline">
              Full Analytics →
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-slate-800 dark:bg-[#19221E]/60">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">Questions Solved</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#171B1A] dark:text-white">
                {stats.totalSolved}
              </p>
            </div>
            <div className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-slate-800 dark:bg-[#19221E]/60">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">Overall Accuracy</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#087F70] dark:text-emerald-400">
                {stats.overallAccuracy !== null ? `${stats.overallAccuracy}%` : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-slate-800 dark:bg-[#19221E]/60">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">Mocks Completed</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#171B1A] dark:text-white">
                {stats.completedMocks}
              </p>
            </div>
            <div className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-slate-800 dark:bg-[#19221E]/60">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">Total Study Days</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#171B1A] dark:text-white">
                {stats.totalStudyDays}
              </p>
            </div>
            <div className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-slate-800 dark:bg-[#19221E]/60">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">Best Streak</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-semibold tabular-nums text-[#F28C28]">
                <Flame className="h-4 w-4" />
                {stats.bestStreak}d
              </p>
            </div>
            <div className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-slate-800 dark:bg-[#19221E]/60">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">Best Mock Score</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-[#171B1A] dark:text-white">
                {stats.bestMockScore !== null ? stats.bestMockScore : '—'}
              </p>
            </div>
          </div>

          {/* Subject-wise Performance */}
          <div className="mt-4 space-y-2.5 border-t border-[#E3E9E5] pt-3.5 dark:border-slate-800">
            <p className="text-xs font-semibold text-[#171B1A] dark:text-slate-200">
              Subject-wise Accuracy
            </p>
            {stats.subjects.map((s) => (
              <div key={s.subject} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171B1A] dark:text-slate-200">{s.subject}</span>
                  <span className="tabular-nums text-[#626B67] dark:text-slate-400">
                    {s.count > 0 ? `${s.accuracy}% (${s.count} Qs)` : 'No attempts yet'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D9F0E8] dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#087F70] transition-all"
                    style={{ width: `${s.accuracy ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Achievement Showcase */}
        {showAchievements && (
          <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#F28C28]" />
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
                  Achievement Showcase
                </h3>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[#626B67] dark:text-slate-400">
                {achievements.filter((a) => a.unlocked).length} / {achievements.length} Unlocked
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`flex items-start gap-2.5 rounded-lg border p-3 ${
                    ach.unlocked
                      ? 'border-[#087F70]/40 bg-[#D9F0E8]/50 dark:border-emerald-800 dark:bg-emerald-950/30'
                      : 'border-[#E3E9E5] bg-[#F8FAF8] opacity-75 dark:border-slate-800 dark:bg-[#19221E]/50'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      ach.unlocked
                        ? 'bg-[#087F70] text-white'
                        : 'bg-white text-[#626B67] border border-[#E3E9E5] dark:bg-slate-800 dark:border-slate-700'
                    }`}
                  >
                    {ach.unlocked ? <Trophy className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#171B1A] dark:text-white">
                      {ach.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#626B67] dark:text-slate-400">
                      {ach.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. Editable Student Identity */}
        <section className="space-y-4 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-[#087F70]" />
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
              Student Identity &amp; Target
            </h3>
          </div>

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

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="student-bio" className="text-xs font-medium text-[#171B1A] dark:text-slate-200">
                Student bio
              </label>
              <span className="text-[11px] tabular-nums text-[#626B67]">{studentBio.length}/160</span>
            </div>
            <textarea
              id="student-bio"
              rows={2}
              maxLength={160}
              value={studentBio}
              onChange={(e) => setStudentBio(e.target.value)}
              placeholder="Write a short note about your NEET goal..."
              className="w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
                NEET target year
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
                Education status
              </span>
              <div className="grid grid-cols-3 gap-2">
                {EDUCATION_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEducationStatus(st)}
                    className={chipClass(educationStatus === st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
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
        </section>

        {/* 5. Profile Customization */}
        <section className="space-y-4 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#087F70]" />
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
              Profile Customization
            </h3>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
              Profile header banner
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {BANNER_THEMES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBannerTheme(b.id)}
                  className={`${chipClass(bannerTheme === b.id)} inline-flex items-center justify-center gap-2`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-3 w-3 shrink-0 rounded-full border ${b.swatch}`}
                  />
                  <span>{b.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#171B1A] dark:text-slate-200">
                Profile visibility
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setProfileVisibility('private')}
                  className={chipClass(profileVisibility === 'private')}
                >
                  Private (Default)
                </button>
                <button
                  type="button"
                  onClick={() => setProfileVisibility('cohort')}
                  className={chipClass(profileVisibility === 'cohort')}
                >
                  Cohort Visible
                </button>
              </div>
            </div>

            <div className="flex items-end">
              <label className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2 text-xs font-semibold text-[#171B1A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <span>Show achievements on profile</span>
                <input
                  type="checkbox"
                  checked={showAchievements}
                  onChange={(e) => setShowAchievements(e.target.checked)}
                  className="h-4 w-4 accent-[#087F70]"
                />
              </label>
            </div>
          </div>
        </section>

        {/* 6. Preferences Shortcut */}
        <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
                App Preferences
              </h3>
              <p className="mt-0.5 text-xs text-[#626B67] dark:text-slate-400">
                Language, daily study hours, reminders, privacy &amp; data backup are in Settings.
              </p>
            </div>
            <Link
              to="/settings"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-4 py-2 text-xs font-semibold text-[#171B1A] transition-colors hover:border-[#087F70] hover:bg-[#D9F0E8]/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Open Settings →
            </Link>
          </div>
        </section>

        {/* 7. Sticky Save / Cancel Bar */}
        <div className="sticky bottom-16 z-20 rounded-xl border border-[#E3E9E5] bg-white/95 px-4 py-3 shadow-md backdrop-blur-md lg:bottom-2 dark:border-slate-800 dark:bg-[#19221E]/95">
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
    </AppShell>
  )
}
