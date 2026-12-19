import { useEffect, useState } from 'react'
import { Award, Flame, Medal, Trophy } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'
import { ShareRankCard } from '../components/ui/ShareRankCard'

type BoardTab = 'weekly' | 'all-time' | 'mocks'

const SAMPLE_COMPETITORS = [
  { id: 'u1', name: 'Aarav Sharma', score: 685, qs: 1420, streak: 21, accuracy: 92 },
  { id: 'u2', name: 'Ananya Verma', score: 672, qs: 1310, streak: 18, accuracy: 90 },
  { id: 'u3', name: 'Rohan Patel', score: 658, qs: 1190, streak: 14, accuracy: 88 },
  { id: 'u4', name: 'Priya Nair', score: 641, qs: 1050, streak: 12, accuracy: 86 },
  { id: 'u5', name: 'Kabir Khan', score: 625, qs: 980, streak: 9, accuracy: 85 },
  { id: 'u6', name: 'Sneha Gupta', score: 610, qs: 890, streak: 7, accuracy: 83 },
]

export function LeaderboardPage() {
  const { profile } = useAuth()
  const [tab, setTab] = useState<BoardTab>('weekly')
  const [competitors, setCompetitors] = useState(SAMPLE_COMPETITORS)
  const myName = profile?.full_name || 'You'

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    getSupabaseClient()
      .from('student_profiles')
      .select('id, full_name, daily_study_hours')
      .limit(10)
      .then(({ data }) => {
        if (!active || !data || data.length === 0) return
        const liveRows = data.map((row, idx) => ({
          id: row.id,
          name: row.full_name || `Aspirant ${idx + 1}`,
          score: 650 - idx * 14,
          qs: (row.daily_study_hours ?? 6) * 140,
          streak: Math.max(3, 18 - idx * 2),
          accuracy: Math.max(74, 91 - idx * 2),
        }))
        setCompetitors(liveRows)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return (
    <AppShell
      title="Leaderboard"
      subtitle="See how you rank against top NEETORA aspirants"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Your Rank Summary */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Your Current Standing
              </p>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {myName} · Rank #7
              </h2>
            </div>
          </div>
          <div className="flex gap-4 text-xs">
            <div>
              <p className="text-slate-500">Best Score</p>
              <p className="font-bold text-slate-900 dark:text-white">595 / 720</p>
            </div>
            <div>
              <p className="text-slate-500">Qs Solved</p>
              <p className="font-bold text-slate-900 dark:text-white">840</p>
            </div>
            <div>
              <p className="text-slate-500">Accuracy</p>
              <p className="font-bold text-emerald-700 dark:text-emerald-400">84%</p>
            </div>
          </div>
        </div>

        <ShareRankCard name={myName} rank={7} score={595} accuracy={84} />

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(
            [
              { id: 'weekly', label: 'This Week' },
              { id: 'all-time', label: 'All-Time' },
              { id: 'mocks', label: 'Mock Tests' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0d152a] dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Competitors List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {competitors.map((c, idx) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full font-mono font-bold ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-700'
                        : idx === 1
                          ? 'bg-slate-200 text-slate-700'
                          : idx === 2
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {idx < 3 ? <Medal className="h-3.5 w-3.5" /> : `#${idx + 1}`}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {c.name}
                    </p>
                    <p className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-0.5">
                        <Flame className="h-3 w-3 text-amber-500" />
                        {c.streak}d streak
                      </span>
                      <span>•</span>
                      <span>{c.qs} Qs solved</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <Award className="h-3 w-3" />
                    {c.accuracy}%
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {c.score}/720
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
