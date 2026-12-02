import { useEffect, useState } from 'react'
import { AlertCircle, ArrowUpRight, BarChart3, Clock, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { fetchMyAttempts, fetchPublishedExams } from '../services/examService'
import { fetchPracticeAttempts } from '../services/studyService'
import type { Exam, ExamAttempt, PracticeAttempt } from '../types/database'

export function TestAnalyticsPage() {
  const { user } = useAuth()
  const [exams, setExams] = useState<Exam[]>([])
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>([])
  const [practiceAttempts, setPracticeAttempts] = useState<PracticeAttempt[]>(
    [],
  )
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

  const totalPracticed = practiceAttempts.reduce(
    (sum, p) => sum + p.correct_count + p.wrong_count,
    0,
  )
  const totalCorrect = practiceAttempts.reduce(
    (sum, p) => sum + p.correct_count,
    0,
  )
  const avgAccuracy =
    totalPracticed > 0 ? Math.round((totalCorrect / totalPracticed) * 100) : null

  return (
    <AppShell
      title="Test & Analytics"
      subtitle="Live proctored exams, released results, and NCERT accuracy analytics"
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

      {loading ? (
        <div className="flex items-center justify-center py-12 text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          Loading tests &amp; analytics...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Analytics Summary */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Practice sets completed
              </p>
              <p className="mt-2 text-3xl font-bold">{practiceAttempts.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Questions attempted
              </p>
              <p className="mt-2 text-3xl font-bold">{totalPracticed}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Overall accuracy
              </p>
              <p className="mt-2 text-3xl font-bold text-teal-600 dark:text-teal-400">
                {avgAccuracy !== null ? `${avgAccuracy}%` : '—'}
              </p>
            </div>
          </section>

          {/* Published Exams */}
          <section>
            <h2 className="text-lg font-semibold">Published Exams</h2>
            {exams.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0d152a]">
                <Clock
                  className="mx-auto h-6 w-6 text-violet-500"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold">
                  No custom exams published yet
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  When the Admin publishes a mock exam, it will appear here
                  ready to start.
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
                        {exam.description && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {exam.description}
                          </p>
                        )}
                        <p className="mt-2 text-xs font-medium text-teal-600 dark:text-teal-400">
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
                          <div className="rounded-xl bg-teal-500/15 p-3 text-xs text-teal-800 dark:text-teal-200">
                            Verified Score:{' '}
                            <strong>
                              {myAttempt.verified_score} / {exam.total_marks}
                            </strong>
                            {myAttempt.admin_notes && (
                              <p className="mt-1 opacity-85">
                                Note: {myAttempt.admin_notes}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                            Submitted · Pending Admin Verification
                          </span>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* Practice History */}
          <section>
            <h2 className="text-lg font-semibold">Recent NCERT Practice</h2>
            {practiceAttempts.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0d152a]">
                <BarChart3
                  className="mx-auto h-6 w-6 text-teal-500"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold">
                  No practice attempts yet
                </p>
                <Link
                  to="/ncert-practice"
                  className="mt-3 inline-flex rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  Open NCERT Practice
                </Link>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d152a]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Chapter</th>
                      <th className="px-4 py-3">Correct / Wrong</th>
                      <th className="px-4 py-3 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {practiceAttempts.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-medium">{p.subject}</td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                          {p.chapter}
                        </td>
                        <td className="px-4 py-3">
                          {p.correct_count} / {p.wrong_count}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          {p.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  )
}
