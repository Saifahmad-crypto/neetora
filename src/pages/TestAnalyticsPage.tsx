import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Loader2,
  Play,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { NtaMockRunner } from '../components/dashboard/NtaMockRunner'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { fetchMyAttempts, fetchPublishedExams } from '../services/examService'
import {
  getLocalAttempts,
  type LocalAttemptRecord,
} from '../services/localStore'
import { fetchPracticeAttempts } from '../services/studyService'
import type { Exam, ExamAttempt, PracticeAttempt } from '../types/database'

export function TestAnalyticsPage() {
  const { user } = useAuth()
  const [exams, setExams] = useState<Exam[]>([])
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>([])
  const [practiceAttempts, setPracticeAttempts] = useState<PracticeAttempt[]>(
    [],
  )
  const [localAttempts, setLocalAttempts] = useState<LocalAttemptRecord[]>(() =>
    getLocalAttempts(),
  )
  const [showNtaMock, setShowNtaMock] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    let active = true
    Promise.all([
      fetchPublishedExams(),
      fetchMyAttempts(user.id),
      fetchPracticeAttempts(user.id),
    ])
      .then(([ex, myEx, myPrac]) => {
        if (!active) return
        setExams(ex)
        setExamAttempts(myEx)
        setPracticeAttempts(myPrac)
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Could not load test data.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  // Combine cloud + local attempts for rich analytics
  const combinedStats = useMemo(() => {
    const source =
      localAttempts.length > 0
        ? localAttempts
        : practiceAttempts.map((p) => ({
            id: p.id,
            subject: p.subject,
            chapter: p.chapter,
            totalQuestions: p.total_questions,
            correct: p.correct_count,
            wrong: p.wrong_count,
            score: p.score,
            secondsSpent: (p.correct_count + p.wrong_count) * 45,
            createdAt: p.created_at,
          }))

    const attempted = source.reduce((s, r) => s + r.correct + r.wrong, 0)
    const correct = source.reduce((s, r) => s + r.correct, 0)
    const totalSeconds = source.reduce((s, r) => s + r.secondsSpent, 0)

    const accuracy =
      attempted > 0 ? Math.round((correct / attempted) * 100) : null
    const avgTimePerQ =
      attempted > 0 ? Math.round(totalSeconds / attempted) : null

    // Weak chapters (< 75% accuracy)
    const chapterMap = new Map<
      string,
      { chapter: string; subject: string; correct: number; total: number }
    >()
    for (const r of source) {
      const key = `${r.subject}:${r.chapter}`
      const prev = chapterMap.get(key) ?? {
        chapter: r.chapter,
        subject: r.subject,
        correct: 0,
        total: 0,
      }
      prev.correct += r.correct
      prev.total += r.correct + r.wrong
      chapterMap.set(key, prev)
    }

    const weakChapters = Array.from(chapterMap.values())
      .filter((c) => c.total > 0)
      .map((c) => ({
        ...c,
        accuracy: Math.round((c.correct / c.total) * 100),
      }))
      .filter((c) => c.accuracy < 75)
      .sort((a, b) => a.accuracy - b.accuracy)

    return { source, attempted, accuracy, avgTimePerQ, weakChapters }
  }, [localAttempts, practiceAttempts])

  return (
    <AppShell
      title="NTA Mock Tests & Analytics"
      subtitle="OMR-style timed tests (+4 / -1), weak chapters, accuracy & time per question"
      actions={
        <button
          type="button"
          onClick={() => setShowNtaMock((s) => !s)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showNtaMock ? 'Close NTA Mock' : 'Start NTA Mock'}</span>
        </button>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {showNtaMock && (
        <div className="mb-8">
          <NtaMockRunner
            onComplete={() => setLocalAttempts(getLocalAttempts())}
          />
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          Loading tests &amp; analytics...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Analytics Summary */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tests / Sets Taken
              </p>
              <p className="mt-2 text-3xl font-bold">
                {combinedStats.source.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Questions Attempted
              </p>
              <p className="mt-2 text-3xl font-bold">
                {combinedStats.attempted}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Overall Accuracy
              </p>
              <p className="mt-2 text-3xl font-bold text-teal-600 dark:text-teal-400">
                {combinedStats.accuracy !== null
                  ? `${combinedStats.accuracy}%`
                  : '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Avg Time / Question
              </p>
              <p className="mt-2 text-3xl font-bold text-violet-600 dark:text-violet-400">
                {combinedStats.avgTimePerQ !== null
                  ? `${combinedStats.avgTimePerQ}s`
                  : '—'}
              </p>
            </div>
          </section>

          {/* Weak Chapters */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <AlertTriangle
                className="h-4 w-4 text-amber-500"
                aria-hidden="true"
              />
              <span>Weak Chapters (&lt; 75% accuracy)</span>
            </h2>
            {combinedStats.weakChapters.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {combinedStats.source.length === 0
                  ? 'Complete an NTA Mock or NCERT Practice set to identify weak chapters.'
                  : 'Great job! No chapters below 75% accuracy right now.'}
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {combinedStats.weakChapters.map((wc) => (
                  <div
                    key={`${wc.subject}-${wc.chapter}`}
                    className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                        {wc.subject}
                      </p>
                      <p className="text-sm font-medium">{wc.chapter}</p>
                    </div>
                    <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                      {wc.accuracy}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Admin Published Exams */}
          <section>
            <h2 className="text-lg font-semibold">Admin Custom Exams</h2>
            {exams.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-[#0d152a]">
                <Clock
                  className="mx-auto h-6 w-6 text-violet-500"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold">
                  Use &ldquo;Start NTA Mock&rdquo; above or check back for Admin
                  exams
                </p>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                {exams.map((exam) => {
                  const myAttempt = examAttempts.find(
                    (a) => a.exam_id === exam.id,
                  )
                  return (
                    <article
                      key={exam.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
                    >
                      <div>
                        <h3 className="text-base font-semibold">
                          {exam.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-400">
                          {exam.duration_minutes} mins · {exam.total_marks} marks
                        </p>
                      </div>
                      <div className="mt-4">
                        {!myAttempt || myAttempt.status === 'in_progress' ? (
                          <Link
                            to={`/exam/${exam.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                          >
                            <span>
                              {myAttempt ? 'Resume Exam' : 'Start Exam'}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        ) : myAttempt.status === 'released' ? (
                          <span className="rounded-xl bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
                            Verified Score: {myAttempt.verified_score} /{' '}
                            {exam.total_marks}
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                            Submitted · Pending Verification
                          </span>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  )
}
