import { useMemo, useState } from 'react'
import { ArrowLeft, Camera, Download, Eye, RotateCcw, Sparkles, Trophy, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const AVATAR_COLORS = ['#e8908c', '#6366f1', '#14b8a6', '#f59e0b', '#ec4899']

function countKeys(key: string): number {
  try {
    const raw = localStorage.getItem(key)
    return raw ? Object.keys(JSON.parse(raw) as Record<string, unknown>).length : 0
  } catch {
    return 0
  }
}

export function ProfileEnhancementsPanel() {
  const { user, profile } = useAuth()
  const [dreamCollege, setDreamCollege] = useState(
    () => localStorage.getItem('neetora_dream_college') ?? 'AIIMS Delhi',
  )
  const [dailyGoal, setDailyGoal] = useState(
    () => localStorage.getItem('neetora_daily_goal') ?? '30',
  )
  const [avatarColor, setAvatarColor] = useState(
    () => localStorage.getItem('neetora_avatar_color') ?? '#e8908c',
  )
  const [avatarPhoto, setAvatarPhoto] = useState<string | null>(
    () => localStorage.getItem('neetora_avatar_photo'),
  )
  const [sepia, setSepia] = useState(false)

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
          // ignore quota errors
        }
      }
    }
    reader.readAsDataURL(file)
  }
  const [confirmReset, setConfirmReset] = useState(false)

  const stats = useMemo(() => {
    const phy = countKeys('neetora_phyhack_answers')
    const chem = countKeys('neetora_chemhack_answers')
    const jee = countKeys('neetora_jee_answers')
    const sheets = countKeys('neetora_sheets_answers')
    const speedBest = Number(localStorage.getItem('neetora_speed_best') ?? '0')
    return { total: phy + chem + jee + sheets, phy, chem, jee, sheets, speedBest }
  }, [])

  const initials = (profile?.full_name || user?.email || 'NT').slice(0, 2).toUpperCase()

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
    ;['neetora_phyhack_answers', 'neetora_chemhack_answers', 'neetora_jee_answers', 'neetora_sheets_answers', 'neetora_speed_best'].forEach((k) =>
      localStorage.removeItem(k),
    )
    setConfirmReset(false)
    window.location.reload()
  }

  return (
    <div className="mb-6 space-y-4">
      <div className="flex items-center justify-between">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Overview
        </Link>
        <button
          type="button"
          onClick={() => {
            const next = !sepia
            setSepia(next)
            document.documentElement.style.filter = next ? 'sepia(0.22)' : ''
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Eye className="h-3.5 w-3.5" /> {sepia ? 'Normal Mode' : 'Warm Eye-Care'}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              {avatarPhoto ? (
                <img
                  src={avatarPhoto}
                  alt="Profile"
                  className="h-14 w-14 rounded-full object-cover shadow-sm ring-2 ring-indigo-500/30"
                />
              ) : (
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-extrabold text-slate-900 shadow-sm"
                  style={{ backgroundColor: avatarColor }}
                >
                  {initials}
                </div>
              )}
              <label
                className="absolute -right-1 -bottom-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white bg-indigo-600 text-white shadow hover:bg-indigo-700 dark:border-slate-900"
                title="Upload Profile Photo"
              >
                <Camera className="h-3 w-3" />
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
                  title="Remove Photo"
                  className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {profile?.full_name ?? 'NEET Aspirant'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user?.email ?? 'Guest Mode'} · NEET {profile?.neet_attempt_year ?? 2027}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5">
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Select avatar color ${c}`}
                    onClick={() => {
                      setAvatarColor(c)
                      localStorage.setItem('neetora_avatar_color', c)
                      window.dispatchEvent(new Event('neetora-avatar-updated'))
                    }}
                    className={`h-4 w-4 rounded-full border ${avatarColor === c ? 'ring-2 ring-indigo-500 ring-offset-1' : 'border-slate-300'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              <Trophy className="h-3.5 w-3.5" /> {stats.total} Qs Solved
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> 60s Drill Best: {stats.speedBest}
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Dream Medical College
            </label>
            <input
              type="text"
              value={dreamCollege}
              onChange={(e) => {
                setDreamCollege(e.target.value)
                localStorage.setItem('neetora_dream_college', e.target.value)
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Daily Question Goal
            </label>
            <select
              value={dailyGoal}
              onChange={(e) => {
                setDailyGoal(e.target.value)
                localStorage.setItem('neetora_daily_goal', e.target.value)
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="15">15 Questions / day</option>
              <option value="30">30 Questions / day</option>
              <option value="50">50 Questions / day</option>
              <option value="100">100 Questions / day</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <Download className="h-3.5 w-3.5" /> Backup Progress (JSON)
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-600">Reset all solved Qs?</span>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
