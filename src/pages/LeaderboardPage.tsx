import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Award, Flame, Medal, Trophy } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { fetchMyAttempts } from '../services/examService'
import { getStreakState } from '../services/localStore'
import { fetchPracticeAttempts } from '../services/studyService'
import { ShareRankCard } from '../components/ui/ShareRankCard'

type BoardTab = 'weekly' | 'all-time' | 'mocks'

const BENCHMARK_COHORT = [
  { id: 'b1', name: 'NEET Top 1% Benchmark', score: 685, qs: 1420, streak: 21, accuracy: 92 },
  { id: 'b2', name: 'AIIMS Target Benchmark', score: 672, qs: 1310, streak: 18, accuracy: 90 },
  { id: 'b3', name: 'Govt MBBS Safe Benchmark', score: 658, qs: 1190, streak: 14, accuracy: 88 },
  { id: 'b4', name: 'State Quota Benchmark', score: 641, qs: 1050, streak: 12, accuracy: 86 },
  { id: 'b5', name: 'Consistent Aspirant Benchmark', score: 625, qs: 980, streak: 9, accuracy: 85 },
  { id: 'b6', name: 'Starter Milestone Benchmark', score: 610, qs: 890, streak: 7, accuracy: 83 },
]

function countLocalKeys(key: string): number {
  try {
    const raw = localStorage.getItem(key)
    return raw ? Object.keys(JSON.parse(raw) as Record<string, unknown>).length : 0
  } catch {
    return 0
  }
}

export function LeaderboardPage() {
  const { user, profile } = useAuth()
  const [tab, setTab] = useState<BoardTab>('weekly')
  const myName = profile?.full_name || 'You'

  const { data: practiceAttempts = [] } = useQuery({
    queryKey: ['leaderboard-practice', user?.id],
    queryFn: () => fetchPracticeAttempts(user!.id),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  })

  const { data: examAttempts = [] } = useQuery({
    queryKey: ['leaderboard-exams', user?.id],
    queryFn: () => fetchMyAttempts(user!.id),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  })

  const myStats = useMemo(() => {
    const localTotal =
      countLocalKeys('neetora_phyhack_answers') +
      countLocalKeys('neetora_chemhack_answers') +
      countLocalKeys('neetora_jee_answers') +
      countLocalKeys('neetora_sheets_answers')

    const attemptQs = practiceAttempts.reduce((sum, a) => sum + a.total_questions, 0)
    const correctQs = practiceAttempts.reduce((sum, a) => sum + a.correct_count, 0)
    const qsSolved = attemptQs > 0 ? attemptQs : localTotal
    const accuracy = attemptQs > 0 ? Math.round((correctQs / attemptQs) * 100) : 0

    const mockScores = examAttempts
      .map((e) => e.verified_score ?? e.raw_score ?? 0)
      .filter((s) => s > 0)
    const bestScore = mockScores.length > 0 ? Math.max(...mockScores) : 0
    const streak = getStreakState().streakDays

    const higherCount = BENCHMARK_COHORT.filter((b) => b.score > bestScore).length
    const rank = qsSolved > 0 || bestScore > 0 ? higherCount + 1 : 0

    return { qsSolved, accuracy, bestScore, streak, rank }
  }, [practiceAttempts, examAttempts])

  const sortedRows = useMemo(() => {
    const rows = [
      ...BENCHMARK_COHORT.map((b) => ({ ...b, isMe: false })),
      {
        id: 'me',
        name: `${myName} (You)`,
        score: myStats.bestScore,
        qs: myStats.qsSolved,
        streak: myStats.streak,
        accuracy: myStats.accuracy,
        isMe: true,
      },
    ]
    if (tab === 'mocks') return rows.sort((a, b) => b.score - a.score)
    if (tab === 'all-time') return rows.sort((a, b) => b.qs - a.qs)
    return rows.sort((a, b) => b.streak - a.streak)
  }, [myName, myStats, tab])

  return (
    <AppShell
      title="Leaderboard"
      subtitle="Compare your real progress against NEET target benchmarks"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Your Real Rank Summary */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E3E9E5] bg-[#D9F0E8]/60 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#087F70] text-white">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#087F70] dark:text-emerald-400">
                Your Real Standing
              </p>
              <h2 className="text-base font-bold text-[#171B1A] dark:text-white">
                {myName} · {myStats.rank > 0 ? `Benchmark Rank #${myStats.rank}` : 'Solve Qs to Rank'}
              </h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-xs">
            <div>
              <p className="text-[#626B67] dark:text-slate-400">Best Mock Score</p>
              <p className="font-bold tabular-nums text-[#171B1A] dark:text-white">
                {myStats.bestScore > 0 ? `${myStats.bestScore} / 720` : '—'}
              </p>
            </div>
            <div>
              <p className="text-[#626B67] dark:text-slate-400">Qs Solved</p>
              <p className="font-bold tabular-nums text-[#171B1A] dark:text-white">
                {myStats.qsSolved}
              </p>
            </div>
            <div>
              <p className="text-[#626B67] dark:text-slate-400">Accuracy</p>
              <p className="font-bold tabular-nums text-[#087F70] dark:text-emerald-400">
                {myStats.accuracy > 0 ? `${myStats.accuracy}%` : '—'}
              </p>
            </div>
          </div>
        </div>

        <ShareRankCard
          name={myName}
          rank={myStats.rank || 7}
          score={myStats.bestScore}
          accuracy={myStats.accuracy}
        />

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {(
              [
                { id: 'weekly', label: 'By Streak' },
                { id: 'all-time', label: 'By Qs Solved' },
                { id: 'mocks', label: 'By Mock Score' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-[#087F70] text-white'
                    : 'border border-[#E3E9E5] bg-white text-[#626B67] hover:text-[#171B1A] dark:border-slate-800 dark:bg-[#0d152a] dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">
            Your row uses live data · Others are NEET target benchmarks
          </span>
        </div>

        {/* Benchmark & Real User Standing List */}
        <div className="overflow-hidden rounded-xl border border-[#E3E9E5] bg-white dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="divide-y divide-[#E3E9E5] dark:divide-slate-800">
            {sortedRows.map((c, idx) => (
              <div
                key={c.id}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs ${
                  c.isMe ? 'bg-[#D9F0E8]/40 dark:bg-emerald-950/30' : ''
                }`}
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
                            : 'bg-[#F8FAF8] text-[#626B67] dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {idx < 3 ? <Medal className="h-3.5 w-3.5" /> : `#${idx + 1}`}
                  </span>
                  <div>
                    <p className="font-bold text-[#171B1A] dark:text-white">
                      {c.name}
                    </p>
                    <p className="flex items-center gap-2 text-[11px] text-[#626B67] dark:text-slate-400">
                      <span className="inline-flex items-center gap-0.5">
                        <Flame className="h-3 w-3 text-[#F28C28]" />
                        {c.streak}d streak
                      </span>
                      <span>•</span>
                      <span>{c.qs} Qs solved</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#D9F0E8] px-2.5 py-0.5 font-semibold text-[#087F70] dark:bg-emerald-950/40 dark:text-emerald-300">
                    <Award className="h-3 w-3" />
                    {c.accuracy > 0 ? `${c.accuracy}%` : '—'}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#171B1A] dark:text-white">
                    {c.score > 0 ? `${c.score}/720` : '—'}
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
