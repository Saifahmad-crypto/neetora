import { motion, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Award, Flame, Medal, Trophy, Users } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'
import { fetchMyAttempts } from '../services/examService'
import { getStreakState } from '../services/localStore'
import { fetchPracticeAttempts } from '../services/studyService'
import { ShareRankCard } from '../components/ui/ShareRankCard'
import { AvatarFanOut } from '../components/ui/AvatarFanOut'

type BoardTab = 'weekly' | 'all-time' | 'mocks'

interface LeaderboardRow {
  id: string
  name: string
  targetYear: number | null
  score: number | null
  qs: number | null
  streak: number | null
  accuracy: number | null
  isMe: boolean
}

function countLocalKeys(key: string): number {
  try {
    const raw = localStorage.getItem(key)
    return raw ? Object.keys(JSON.parse(raw) as Record<string, unknown>).length : 0
  } catch {
    return 0
  }
}

export function LeaderboardPage() {
  const prefersReducedMotion = useReducedMotion()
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

  const { data: realProfiles = [] } = useQuery({
    queryKey: ['leaderboard-real-users'],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from('student_profiles')
        .select('id, full_name, neet_attempt_year')
        .limit(50)
      if (error || !data) return []
      return data
    },
    enabled: isSupabaseConfigured,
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
      .filter((e) => e.status === 'released' && typeof e.verified_score === 'number')
      .map((e) => e.verified_score as number)
      .filter((s) => s > 0)
    const bestScore = mockScores.length > 0 ? Math.max(...mockScores) : 0
    const streak = getStreakState().streakDays

    return { qsSolved, accuracy, bestScore, streak }
  }, [practiceAttempts, examAttempts])

  const userRows = useMemo<LeaderboardRow[]>(() => {
    const myRow: LeaderboardRow = {
      id: user?.id ?? 'guest-me',
      name: `${myName} (You)`,
      targetYear: profile?.neet_attempt_year ?? 2027,
      score: myStats.bestScore,
      qs: myStats.qsSolved,
      streak: myStats.streak,
      accuracy: myStats.accuracy,
      isMe: true,
    }

    const others: LeaderboardRow[] = realProfiles
      .filter((p) => p.id !== user?.id)
      .map((p, idx) => ({
        id: p.id,
        name: p.full_name || `NEET Aspirant ${idx + 1}`,
        targetYear: p.neet_attempt_year ?? null,
        score: null,
        qs: null,
        streak: null,
        accuracy: null,
        isMe: false,
      }))

    const combined = [myRow, ...others]
    if (tab === 'mocks') {
      return combined.sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
    }
    if (tab === 'all-time') {
      return combined.sort((a, b) => (b.qs ?? -1) - (a.qs ?? -1))
    }
    return combined.sort((a, b) => (b.streak ?? -1) - (a.streak ?? -1))
  }, [user?.id, myName, profile?.neet_attempt_year, myStats, realProfiles, tab])

  const myRank = userRows.findIndex((r) => r.isMe) + 1

  return (
    <AppShell
      title="Leaderboard"
      subtitle="Real NEETORA aspirants and your verified study standing"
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
                Your Current Standing
              </p>
              <h2 className="text-base font-bold text-[#171B1A] dark:text-white">
                {myName} · Rank #{myRank} of {userRows.length}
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
          rank={myRank}
          score={myStats.bestScore}
          accuracy={myStats.accuracy}
        />

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative inline-flex gap-1 rounded-xl border border-[#E3E9E5] bg-white p-1 dark:border-slate-800 dark:bg-[#19221E]">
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
                className={`relative cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'text-white'
                    : 'text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:text-slate-300'
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="leaderboard-tab-pill"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-0 rounded-lg bg-[#087F70] dark:bg-[#20A889]"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <AvatarFanOut
              users={userRows.map((u) => ({
                id: u.id,
                name: u.name,
                subtitle: u.targetYear ? `NEET ${u.targetYear}` : undefined,
                isMe: u.isMe,
              }))}
              maxVisible={5}
            />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#626B67] dark:text-slate-400">
              <Users className="h-3.5 w-3.5 text-[#087F70]" />
              {userRows.length} {userRows.length === 1 ? 'user' : 'users'}
            </span>
          </div>
        </div>

        {/* Real Users List */}
        <div className="overflow-hidden rounded-xl border border-[#E3E9E5] bg-white dark:border-slate-800 dark:bg-[#19221E]">
          <div className="divide-y divide-[#E3E9E5] dark:divide-slate-800">
            {userRows.map((c, idx) => (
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
                      {c.streak !== null ? (
                        <>
                          <span className="inline-flex items-center gap-0.5">
                            <Flame className="h-3 w-3 text-[#F28C28]" />
                            {c.streak}d streak
                          </span>
                          <span>•</span>
                          <span>{c.qs ?? 0} Qs solved</span>
                        </>
                      ) : (
                        <span>
                          {c.targetYear ? `NEET ${c.targetYear} Aspirant` : 'Registered Aspirant'}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#D9F0E8] px-2.5 py-0.5 font-semibold text-[#087F70] dark:bg-emerald-950/40 dark:text-emerald-300">
                    <Award className="h-3 w-3" />
                    {c.accuracy !== null && c.accuracy > 0 ? `${c.accuracy}%` : '—'}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#171B1A] dark:text-white">
                    {c.score !== null && c.score > 0 ? `${c.score}/720` : '—'}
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
