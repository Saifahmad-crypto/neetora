import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Play,
  TrendingUp,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { NumberOdometer } from '../components/ui/NumberOdometer'
import { DataTable } from '../components/ui/DataTable'
import { ScienceAndOmrTools } from '../components/toolkit/ScienceAndOmrTools'
import { StudentPowerHub } from '../components/toolkit/StudentPowerHub'
import { useAuth } from '../context/AuthContext'
import { fetchMyAttempts } from '../services/examService'
import {
  getLocalAttempts,
  type LocalAttemptRecord,
} from '../services/localStore'
import { fetchPracticeAttempts } from '../services/studyService'
import type { ExamAttempt, PracticeAttempt } from '../types/database'

type TrendMetric = 'accuracy' | 'score' | 'questions'

interface NormalizedAttempt {
  id: string
  subject: string
  chapter: string
  totalQuestions: number
  correct: number
  wrong: number
  score: number
  secondsSpent: number
  createdAt: string
  accuracy: number
  isMock: boolean
}

export function TestAnalyticsPage() {
  const prefersReducedMotion = useReducedMotion()
  const { user } = useAuth()
  const [practiceAttempts, setPracticeAttempts] = useState<PracticeAttempt[]>([])
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>([])
  const [localAttempts] = useState<LocalAttemptRecord[]>(() => getLocalAttempts())
  const [loading, setLoading] = useState(Boolean(user))
  const [error, setError] = useState<string | null>(null)
  const [trendMetric, setTrendMetric] = useState<TrendMetric>('accuracy')
  const [simCorrect, setSimCorrect] = useState(145)
  const [simWrong, setSimWrong] = useState(20)
  const [selectedAttempt, setSelectedAttempt] = useState<NormalizedAttempt | null>(null)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    setLoading(true)
    let active = true
    Promise.all([fetchPracticeAttempts(user.id), fetchMyAttempts(user.id)])
      .then(([myPrac, myExams]) => {
        if (!active) return
        setPracticeAttempts(myPrac)
        setExamAttempts(myExams)
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load analytics.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const analytics = useMemo(() => {
    const cloudPractice: NormalizedAttempt[] = practiceAttempts.map((p) => {
      const att = p.correct_count + p.wrong_count
      return {
        id: p.id,
        subject: p.subject,
        chapter: p.chapter,
        totalQuestions: p.total_questions,
        correct: p.correct_count,
        wrong: p.wrong_count,
        score: p.score,
        secondsSpent: att * 45,
        createdAt: p.created_at,
        accuracy: att > 0 ? Math.round((p.correct_count / att) * 100) : 0,
        isMock: p.chapter.toLowerCase().includes('mock'),
      }
    })

    const localNormalized: NormalizedAttempt[] = localAttempts.map((l) => {
      const att = l.correct + l.wrong
      return {
        id: l.id,
        subject: l.subject,
        chapter: l.chapter,
        totalQuestions: l.totalQuestions,
        correct: l.correct,
        wrong: l.wrong,
        score: l.score,
        secondsSpent: l.secondsSpent,
        createdAt: l.createdAt,
        accuracy: att > 0 ? Math.round((l.correct / att) * 100) : 0,
        isMock: l.chapter.toLowerCase().includes('mock'),
      }
    })

    const baseSource = localNormalized.length > 0 ? localNormalized : cloudPractice

    // Sort newest first for recent list, chronological for trends
    const sortedDesc = [...baseSource].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    const chronological = [...sortedDesc].reverse().slice(-10)

    const attempted = baseSource.reduce((s, r) => s + r.correct + r.wrong, 0)
    const correct = baseSource.reduce((s, r) => s + r.correct, 0)
    const totalSeconds = baseSource.reduce((s, r) => s + r.secondsSpent, 0)

    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null
    const avgTimePerQ = attempted > 0 ? Math.round(totalSeconds / attempted) : null

    // Subject-wise breakdown
    const subjects = (['Biology', 'Physics', 'Chemistry'] as const).map((subj) => {
      const rows = baseSource.filter((r) => r.subject === subj)
      const sCorrect = rows.reduce((s, r) => s + r.correct, 0)
      const sWrong = rows.reduce((s, r) => s + r.wrong, 0)
      const sAttempted = sCorrect + sWrong
      const sSec = rows.reduce((s, r) => s + r.secondsSpent, 0)
      return {
        subject: subj,
        attempted: sAttempted,
        correct: sCorrect,
        wrong: sWrong,
        accuracy: sAttempted > 0 ? Math.round((sCorrect / sAttempted) * 100) : null,
        avgTime: sAttempted > 0 ? Math.round(sSec / sAttempted) : null,
      }
    })

    // Chapter-wise breakdown (exclude generic mock titles when real chapters exist)
    const chapterMap = new Map<
      string,
      { chapter: string; subject: string; correct: number; total: number; seconds: number }
    >()
    for (const r of baseSource) {
      const isGenericMock =
        r.chapter.toLowerCase().includes('neet pyq mock') ||
        r.chapter.toLowerCase().includes('random mock') ||
        r.chapter.toLowerCase().includes('custom test')
      if (isGenericMock) continue
      const key = `${r.subject}:${r.chapter}`
      const prev = chapterMap.get(key) ?? {
        chapter: r.chapter,
        subject: r.subject,
        correct: 0,
        total: 0,
        seconds: 0,
      }
      prev.correct += r.correct
      prev.total += r.correct + r.wrong
      prev.seconds += r.secondsSpent
      chapterMap.set(key, prev)
    }

    const chapters = Array.from(chapterMap.values())
      .filter((c) => c.total > 0)
      .map((c) => ({
        ...c,
        accuracy: Math.round((c.correct / c.total) * 100),
        avgSec: Math.round(c.seconds / c.total),
      }))

    const weakChapters = chapters
      .filter((c) => c.accuracy < 75)
      .sort((a, b) => a.accuracy - b.accuracy)

    const strongChapters = chapters
      .filter((c) => c.accuracy >= 75)
      .sort((a, b) => b.accuracy - a.accuracy)

    const slowestChapters = [...chapters]
      .sort((a, b) => b.avgSec - a.avgSec)
      .slice(0, 4)

    return {
      source: sortedDesc,
      chronological,
      totalTests: baseSource.length + examAttempts.filter((e) => e.status !== 'in_progress').length,
      attempted,
      accuracy,
      avgTimePerQ,
      subjects,
      weakChapters,
      strongChapters,
      slowestChapters,
    }
  }, [localAttempts, practiceAttempts, examAttempts])

  return (
    <AppShell
      title="Analytics Dashboard"
      subtitle="Trends, subject accuracy, weak chapters & time-per-question analysis"
      actions={
        <Link
          to="/mock-tests"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C]"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Take a Mock Test</span>
        </Link>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-[#D9F0E8]/50 dark:bg-slate-800" />
            ))}
          </div>
          <div className="h-48 animate-pulse rounded-xl bg-white dark:bg-[#19221E]" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. Performance Overview */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">
                Tests / Sets Completed
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#171B1A] dark:text-white">
                <NumberOdometer value={analytics.totalTests} />
              </p>
            </div>
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">
                Questions Attempted
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#171B1A] dark:text-white">
                <NumberOdometer value={analytics.attempted} />
              </p>
            </div>
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">
                Overall Accuracy
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#087F70] dark:text-emerald-400">
                {analytics.accuracy !== null ? `${analytics.accuracy}%` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">
                Avg Time / Question
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#F28C28]">
                {analytics.avgTimePerQ !== null ? `${analytics.avgTimePerQ}s` : '—'}
              </p>
            </div>
          </section>

          {/* 2. Performance Trends */}
          <section className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#087F70]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                  Performance Trends (Last {analytics.chronological.length} Sessions)
                </h2>
              </div>
              <div className="inline-flex gap-1 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-1 dark:border-slate-700 dark:bg-[#111815]">
                {(
                  [
                    { id: 'accuracy', label: 'Accuracy %' },
                    { id: 'score', label: 'Score' },
                    { id: 'questions', label: 'Questions' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTrendMetric(m.id)}
                    className={`relative cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      trendMetric === m.id
                        ? 'text-white'
                        : 'text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:text-slate-300'
                    }`}
                  >
                    {trendMetric === m.id && (
                      <motion.span
                        layoutId="analytics-metric-pill"
                        aria-hidden="true"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-lg bg-[#087F70] dark:bg-[#20A889]"
                      />
                    )}
                    <span className="relative z-10">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {analytics.chronological.length < 2 ? (
              <p className="mt-4 rounded-lg border border-dashed border-[#E3E9E5] p-6 text-center text-xs text-[#626B67] dark:border-slate-800 dark:text-slate-400">
                Complete at least 2 practice sets or mock tests to view your progression trend.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-10 items-end gap-2 pt-4">
                {(() => {
                  const vals = analytics.chronological.map((item) =>
                    trendMetric === 'accuracy'
                      ? item.accuracy
                      : trendMetric === 'score'
                        ? Math.max(0, item.score)
                        : item.correct + item.wrong,
                  )
                  const maxVal = Math.max(1, ...vals)
                  return analytics.chronological.map((item, idx) => {
                    const val = vals[idx]
                    const heightPct = Math.max(10, Math.round((val / maxVal) * 100))
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedAttempt(item)}
                        title={`${item.subject} · ${item.chapter}: ${val}${trendMetric === 'accuracy' ? '%' : ''}`}
                        className="group flex cursor-pointer flex-col items-center gap-1.5"
                      >
                        <span className="text-[10px] font-semibold tabular-nums text-[#626B67] group-hover:text-[#087F70]">
                          {val}{trendMetric === 'accuracy' ? '%' : ''}
                        </span>
                        <div className="flex h-28 w-full items-end rounded-md bg-[#F8FAF8] p-0.5 dark:bg-[#19221E]">
                          <div
                            className="w-full rounded-sm bg-[#087F70] transition-all group-hover:bg-[#06695C]"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-[#626B67] dark:text-slate-400">
                          #{idx + 1}
                        </span>
                      </button>
                    )
                  })
                })()}
              </div>
            )}
          </section>

          {/* 3. Subject-wise Analysis & 5. Time Analysis */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#087F70]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                  Subject-wise Analysis
                </h2>
              </div>
              <div className="mt-4 space-y-4">
                {analytics.subjects.map((sub) => (
                  <div key={sub.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#171B1A] dark:text-white">
                        {sub.subject}
                      </span>
                      <span className="tabular-nums text-[#626B67] dark:text-slate-400">
                        {sub.attempted > 0
                          ? `${sub.accuracy}% acc · ${sub.correct}✓ ${sub.wrong}✗ (${sub.attempted} Qs)`
                          : 'No attempts yet'}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#D9F0E8] dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#087F70] transition-all"
                        style={{ width: `${sub.accuracy ?? 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#F28C28]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                  Time Analysis (Avg Seconds / Question)
                </h2>
              </div>
              <div className="mt-4 space-y-3">
                {analytics.subjects.map((sub) => (
                  <div key={sub.subject} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#171B1A] dark:text-slate-200">
                      {sub.subject}
                    </span>
                    <span className="rounded-md bg-[#F8FAF8] px-2.5 py-1 font-semibold tabular-nums text-[#171B1A] dark:bg-slate-800 dark:text-slate-200">
                      {sub.avgTime !== null ? `${sub.avgTime}s / Q` : '—'}
                    </span>
                  </div>
                ))}

                {analytics.slowestChapters.length > 0 && (
                  <div className="border-t border-[#E3E9E5] pt-3 dark:border-slate-800">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#626B67] dark:text-slate-400">
                      Chapters Taking Most Time
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {analytics.slowestChapters.map((c) => (
                        <div
                          key={`${c.subject}-${c.chapter}`}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="truncate text-[#171B1A] dark:text-slate-200">
                            {c.chapter} <span className="text-[#626B67]">({c.subject})</span>
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums text-[#F28C28]">
                            {c.avgSec}s/Q
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* 4. Chapter-wise Performance (Weak + Strongest) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[#171B1A] dark:text-white">
                <AlertTriangle className="h-4 w-4 text-[#F28C28]" aria-hidden="true" />
                <span>Weak Chapters (&lt; 75% accuracy)</span>
              </h2>
              {analytics.weakChapters.length === 0 ? (
                <p className="mt-3 text-xs text-[#626B67] dark:text-slate-400">
                  {analytics.source.length === 0
                    ? 'Complete chapter practice sets to identify weak chapters.'
                    : 'No chapters below 75% accuracy right now.'}
                </p>
              ) : (
                <div className="mt-3 divide-y divide-[#E3E9E5] dark:divide-slate-800">
                  {analytics.weakChapters.slice(0, 6).map((wc) => (
                    <div
                      key={`${wc.subject}-${wc.chapter}`}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#171B1A] dark:text-white">
                          {wc.chapter}
                        </p>
                        <p className="text-[11px] text-[#626B67] dark:text-slate-400">
                          {wc.subject} · {wc.total} Qs attempted
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="rounded-md bg-[#F28C28]/15 px-2 py-0.5 font-bold tabular-nums text-[#F28C28]">
                          {wc.accuracy}%
                        </span>
                        <Link
                          to="/ncert-practice"
                          className="font-semibold text-[#087F70] hover:underline"
                        >
                          Practice →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[#171B1A] dark:text-white">
                <CheckCircle2 className="h-4 w-4 text-[#087F70]" aria-hidden="true" />
                <span>Strongest Chapters (&ge; 75% accuracy)</span>
              </h2>
              {analytics.strongChapters.length === 0 ? (
                <p className="mt-3 text-xs text-[#626B67] dark:text-slate-400">
                  Score 75%+ in chapter practice sets to build your mastered list.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-[#E3E9E5] dark:divide-slate-800">
                  {analytics.strongChapters.slice(0, 6).map((sc) => (
                    <div
                      key={`${sc.subject}-${sc.chapter}`}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#171B1A] dark:text-white">
                          {sc.chapter}
                        </p>
                        <p className="text-[11px] text-[#626B67] dark:text-slate-400">
                          {sc.subject} · {sc.total} Qs attempted
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-[#D9F0E8] px-2 py-0.5 font-bold tabular-nums text-[#087F70]">
                        {sc.accuracy}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* 6. Recent Test Attempts (Clickable + Reusable DataTable + Advanced Filtering) */}
          <section className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <h2 className="mb-3 text-sm font-semibold text-[#171B1A] dark:text-white">
              Recent Test &amp; Practice Attempts
            </h2>
            <DataTable<NormalizedAttempt>
              rows={analytics.source}
              getRowKey={(item) => item.id}
              onRowClick={(item) => setSelectedAttempt(item)}
              searchPlaceholder="Search chapter or subject…"
              getSearchText={(item) => `${item.subject} ${item.chapter}`}
              defaultSortKey="date"
              defaultSortDir="desc"
              emptyMessage="No attempts recorded yet. Start a PYQ set or NTA Mock Test to track your performance."
              filterChips={[
                { id: 'bio', label: 'Biology', predicate: (r) => r.subject.toLowerCase().includes('bio') },
                { id: 'phy', label: 'Physics', predicate: (r) => r.subject.toLowerCase().includes('phy') },
                { id: 'chem', label: 'Chemistry', predicate: (r) => r.subject.toLowerCase().includes('chem') },
                { id: 'weak', label: '< 75% Acc', predicate: (r) => r.accuracy < 75 },
              ]}
              columns={[
                {
                  key: 'chapter',
                  header: 'Test / Chapter',
                  sortValue: (r) => r.chapter,
                  render: (r) => (
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#171B1A] dark:text-white">
                        {r.chapter}
                      </p>
                      <p className="text-[11px] text-[#626B67] dark:text-slate-400">
                        {r.subject}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'date',
                  header: 'Date',
                  sortValue: (r) => new Date(r.createdAt).getTime(),
                  render: (r) => (
                    <span className="whitespace-nowrap text-[#626B67] dark:text-slate-400">
                      {new Date(r.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  ),
                },
                {
                  key: 'accuracy',
                  header: 'Accuracy',
                  align: 'right',
                  sortValue: (r) => r.accuracy,
                  render: (r) => (
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 font-semibold tabular-nums ${
                        r.accuracy >= 75
                          ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-[#F28C28]/15 text-[#F28C28]'
                      }`}
                    >
                      {r.accuracy}%
                    </span>
                  ),
                },
                {
                  key: 'score',
                  header: 'Score',
                  align: 'right',
                  sortValue: (r) => r.score,
                  render: (r) => (
                    <span className="font-semibold tabular-nums text-[#087F70] dark:text-emerald-400">
                      {r.score} pts
                    </span>
                  ),
                },
              ]}
            />
          </section>

          {/* 7. Cutoff Predictor, Target Gap & Offline OMR Calculator */}
          <section className="space-y-4 border-t border-[#E3E9E5] pt-6 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-[#171B1A] dark:text-white">
              Cutoff Predictor, Target Score Gap &amp; Offline OMR Calculator
            </h2>
            <StudentPowerHub />
            <ScienceAndOmrTools />
          </section>
        </div>
      )}

      {/* Attempt Detail Modal */}
      {selectedAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E3E9E5] bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex items-start justify-between gap-2 border-b border-[#E3E9E5] pb-3 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#087F70]">
                  {selectedAttempt.subject}
                </p>
                <h3 className="text-base font-semibold text-[#171B1A] dark:text-white">
                  {selectedAttempt.chapter}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAttempt(null)}
                aria-label="Close attempt details"
                className="cursor-pointer rounded-lg p-1 text-[#626B67] hover:bg-[#F8FAF8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-[#F8FAF8] p-3 dark:bg-slate-800">
                <p className="text-[#626B67] dark:text-slate-400">Score</p>
                <p className="mt-0.5 text-base font-bold text-[#087F70]">{selectedAttempt.score} pts</p>
              </div>
              <div className="rounded-lg bg-[#F8FAF8] p-3 dark:bg-slate-800">
                <p className="text-[#626B67] dark:text-slate-400">Accuracy</p>
                <p className="mt-0.5 text-base font-bold text-[#171B1A] dark:text-white">{selectedAttempt.accuracy}%</p>
              </div>
              <div className="rounded-lg bg-[#F8FAF8] p-3 dark:bg-slate-800">
                <p className="text-[#626B67] dark:text-slate-400">Correct / Wrong</p>
                <p className="mt-0.5 text-sm font-semibold text-[#171B1A] dark:text-white">
                  {selectedAttempt.correct}✓ / {selectedAttempt.wrong}✗
                </p>
              </div>
              <div className="rounded-lg bg-[#F8FAF8] p-3 dark:bg-slate-800">
                <p className="text-[#626B67] dark:text-slate-400">Avg Time / Q</p>
                <p className="mt-0.5 text-sm font-semibold text-[#F28C28]">
                  {Math.round(
                    selectedAttempt.secondsSpent /
                      Math.max(1, selectedAttempt.correct + selectedAttempt.wrong),
                  )}
                  s
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Link
                to="/ncert-practice"
                className="rounded-xl border border-[#E3E9E5] px-4 py-2 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:text-slate-200"
              >
                Practice Again
              </Link>
              <Link
                to={`/ai-tutor?q=${encodeURIComponent(`Help me improve in ${selectedAttempt.subject} - ${selectedAttempt.chapter}`)}`}
                className="rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
              >
                Ask AI Tutor →
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* Negative Marking & NEET Score Simulator */}
      <section className="mt-6 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              Negative Marking &amp; Score Simulator
            </h2>
            <p className="text-xs text-[#434D48] dark:text-[#AAB7AE]">
              Adjust Correct (+4) and Wrong (-1) answers out of 180 NEET questions
            </p>
          </div>
          <div className="rounded-xl bg-[#D9F0E8] px-3.5 py-2 text-right dark:bg-[#173D33]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#087F70] dark:text-[#20A889]">
              Simulated Score
            </p>
            <p className="text-xl font-black text-[#087F70] dark:text-[#20A889]">
              {simCorrect * 4 - simWrong} / 720
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            Correct (+4): <span className="text-[#087F70]">{simCorrect}</span>
            <input
              type="range"
              min={0}
              max={180}
              value={simCorrect}
              onChange={(e) => {
                const v = Number(e.target.value)
                setSimCorrect(v)
                if (v + simWrong > 180) setSimWrong(180 - v)
              }}
              className="mt-1.5 w-full accent-[#087F70]"
            />
          </label>
          <label className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            Wrong (-1): <span className="text-rose-600">{simWrong}</span>
            <input
              type="range"
              min={0}
              max={180 - simCorrect}
              value={simWrong}
              onChange={(e) => setSimWrong(Number(e.target.value))}
              className="mt-1.5 w-full accent-rose-600"
            />
          </label>
        </div>
      </section>
      {/* Subject-Wise Chapter Accuracy Heatmap */}
      <section className="mt-6 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <h2 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          Subject-Wise Accuracy Heatmap
        </h2>
        <p className="text-xs text-[#434D48] dark:text-[#AAB7AE]">
          Strong (&ge;75% green) · Average (50–74% amber) · Weak (&lt;50% rose)
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(['Biology', 'Physics', 'Chemistry'] as const).map((subj) => {
            const subjAttempts = analytics.recentAttempts.filter((a) => a.subject === subj)
            const avgAcc =
              subjAttempts.length > 0
                ? Math.round(subjAttempts.reduce((s, a) => s + a.accuracy, 0) / subjAttempts.length)
                : null
            const tone =
              avgAcc === null
                ? 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
                : avgAcc >= 75
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/50 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : avgAcc >= 50
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-200'
                    : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700/50 dark:bg-rose-950/40 dark:text-rose-200'
            return (
              <div key={subj} className={`rounded-xl border p-3.5 ${tone}`}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{subj}</span>
                  <span>{avgAcc === null ? 'No data' : `${avgAcc}%`}</span>
                </div>
                <p className="mt-1 text-[11px] opacity-80">
                  {subjAttempts.length} {subjAttempts.length === 1 ? 'attempt' : 'attempts'}
                </p>
              </div>
            )
          })}
        </div>
      </section>
    </AppShell>
  )
}
