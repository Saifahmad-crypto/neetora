import { useEffect, useState } from 'react'
import { CheckSquare, Plus, Trash2, TrendingUp } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { showToast } from '../components/ui/Toast'

const HABITS_KEY = 'neetora_daily_habits_v1'
const SCORES_KEY = 'neetora_test_scores_v1'

const DEFAULT_HABITS = [
  'NCERT Biology Reading (30 min)',
  'BioHack Active Recall (25 cards)',
  '50 Practice Questions / PYQs',
  'Physics & Chemistry Formula Revision',
]

interface ScoreEntry {
  id: number
  name: string
  score: number
  date: string
}

export function StudyTrackerPage() {
  const [habits, setHabits] = useState<Record<number, boolean>>(() => {
    try {
      const raw = localStorage.getItem(HABITS_KEY)
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })

  const [scores, setScores] = useState<ScoreEntry[]>(() => {
    try {
      const raw = localStorage.getItem(SCORES_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })
  const [testName, setTestName] = useState('')
  const [testScore, setTestScore] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(HABITS_KEY, JSON.stringify(habits))
    } catch {}
  }, [habits])

  useEffect(() => {
    try {
      localStorage.setItem(SCORES_KEY, JSON.stringify(scores))
    } catch {}
  }, [scores])

  const addScore = () => {
    const num = Number(testScore)
    if (!testName.trim() || Number.isNaN(num) || num < 0 || num > 720) {
      showToast('Enter valid test name and score (0-720)', 'info')
      return
    }
    setScores((p) => [
      {
        id: Date.now(),
        name: testName.trim(),
        score: num,
        date: new Date().toLocaleDateString(),
      },
      ...p,
    ])
    setTestName('')
    setTestScore('')
    showToast('Test score logged!')
  }

  const doneCount = DEFAULT_HABITS.filter((_, i) => habits[i]).length

  return (
    <AppShell
      title="Study Tracker"
      subtitle="Track your daily study habits & mock test scores"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Daily Habits */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold">
                Daily Study Habits ({doneCount}/{DEFAULT_HABITS.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setHabits({})}
              className="text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              Reset Today
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {DEFAULT_HABITS.map((h, i) => (
              <label
                key={i}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-900"
              >
                <input
                  type="checkbox"
                  checked={Boolean(habits[i])}
                  onChange={(e) =>
                    setHabits((p) => ({ ...p, [i]: e.target.checked }))
                  }
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className={habits[i] ? 'line-through text-slate-400' : 'font-medium'}>
                  {h}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Mock Test Score Tracker */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold">Mock Test Score Tracker</h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder="Test name (e.g. Allen Minor 4)"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-900"
            />
            <input
              type="number"
              min={0}
              max={720}
              value={testScore}
              onChange={(e) => setTestScore(e.target.value)}
              placeholder="Score / 720"
              className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-900"
            />
            <button
              type="button"
              onClick={addScore}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="mt-4 space-y-2 text-xs">
            {scores.length === 0 ? (
              <p className="text-slate-500">No test scores logged yet.</p>
            ) : (
              scores.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-[11px] text-slate-500">{s.date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {s.score}/720
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setScores((p) => p.filter((x) => x.id !== s.id))
                      }
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
