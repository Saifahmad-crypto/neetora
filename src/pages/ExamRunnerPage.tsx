import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldAlert,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { notifyForestUpdated } from '../services/forestService'
import {
  autosaveAttempt,
  fetchPublishedExams,
  fetchStudentExamQuestions,
  incrementAttemptViolation,
  logAntiCheatEvent,
  startOrResumeAttempt,
  submitAttempt,
  type StudentExamQuestion,
} from '../services/examService'
import type { Exam, ExamAttempt } from '../types/database'

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function ExamRunnerPage() {
  const { examId } = useParams<{ examId: string }>()
  const { user } = useAuth()

  const [exam, setExam] = useState<Exam | null>(null)
  const [questions, setQuestions] = useState<StudentExamQuestion[]>([])
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [lastSaved, setLastSaved] = useState<string | null>(null)
  const [violations, setViolations] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sectionFilter, setSectionFilter] = useState<'All' | 'Physics' | 'Chemistry' | 'Biology'>('All')

  const answersRef = useRef(answers)
  const timeRef = useRef(timeRemaining)
  const attemptRef = useRef(attempt)
  useEffect(() => {
    answersRef.current = answers
    timeRef.current = timeRemaining
    attemptRef.current = attempt
  }, [answers, timeRemaining, attempt])

  useEffect(() => {
    if (!examId || !user) return
    let active = true

    Promise.all([fetchPublishedExams(), fetchStudentExamQuestions(examId)])
      .then(async ([exams, qs]) => {
        if (!active) return
        const found = exams.find((e) => e.id === examId) ?? null
        if (!found) {
          setError('Exam not found or not published yet.')
          setLoading(false)
          return
        }
        setExam(found)
        setQuestions(qs)
        const started = await startOrResumeAttempt(found, user.id)
        if (!active) return
        setAttempt(started)
        setAnswers(started.answers ?? {})
        setTimeRemaining(started.time_remaining_seconds)
        setViolations(started.tab_switches + started.fullscreen_exits)
        setLoading(false)
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not start exam.')
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [examId, user])

  const handleSubmit = useCallback(async () => {
    if (!attemptRef.current || submitting || submitted) return
    setSubmitting(true)
    try {
      await submitAttempt(
        attemptRef.current.id,
        answersRef.current,
        timeRef.current,
        questions,
      )
      notifyForestUpdated()
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit exam.')
    } finally {
      setSubmitting(false)
    }
  }, [questions, submitted, submitting])

  // Countdown Timer
  useEffect(() => {
    if (loading || submitted || !attempt) return
    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          void handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [attempt, handleSubmit, loading, submitted])

  // Autosave every 15s
  useEffect(() => {
    if (loading || submitted || !attempt) return
    const interval = window.setInterval(async () => {
      try {
        await autosaveAttempt(attempt.id, answersRef.current, timeRef.current)
        setLastSaved(new Date().toLocaleTimeString())
      } catch {
        // Silent retry on next tick
      }
    }, 15000)
    return () => window.clearInterval(interval)
  }, [attempt, loading, submitted])

  // Anti-Cheating Event Logging
  useEffect(() => {
    if (loading || submitted || !attempt || !user) return

    const onVisibility = () => {
      if (document.hidden) {
        setViolations((v) => v + 1)
        void logAntiCheatEvent(attempt.id, user.id, 'tab_switch')
        void incrementAttemptViolation(
          attempt.id,
          'tab_switches',
          attempt.tab_switches + 1,
        )
      }
    }

    const onBlur = () => {
      void logAntiCheatEvent(attempt.id, user.id, 'window_blur')
    }

    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault()
      void logAntiCheatEvent(attempt.id, user.id, 'copy_attempt')
    }

    const onContext = (e: MouseEvent) => {
      e.preventDefault()
      void logAntiCheatEvent(attempt.id, user.id, 'context_menu')
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onBlur)
    document.addEventListener('copy', onCopy)
    document.addEventListener('contextmenu', onContext)

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('copy', onCopy)
      document.removeEventListener('contextmenu', onContext)
    }
  }, [attempt, loading, submitted, user])

  const saveDebounceRef = useRef<number | null>(null)

  const handleAnswer = (questionId: string, optionIdx: number) => {
    if (submitted || !attempt) return
    const next = { ...answers, [questionId]: optionIdx }
    setAnswers(next)

    if (saveDebounceRef.current) {
      window.clearTimeout(saveDebounceRef.current)
    }
    saveDebounceRef.current = window.setTimeout(async () => {
      try {
        await autosaveAttempt(attempt.id, next, timeRef.current)
        setLastSaved(new Date().toLocaleTimeString())
      } catch {
        // Periodic autosave will catch up
      }
    }, 800)
  }

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-slate-50 text-slate-900 dark:bg-[#111815] dark:text-slate-100">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-500" aria-hidden="true" />
        <span className="text-sm">Preparing secure exam session...</span>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-slate-50 p-4 text-slate-900 dark:bg-[#111815] dark:text-slate-100">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-[#19221E]">
          <CheckCircle2
            className="mx-auto h-10 w-10 text-teal-500"
            aria-hidden="true"
          />
          <h1 className="mt-4 text-2xl font-bold">Exam Submitted</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Your responses have been saved securely. Your verified result will
            appear in <strong>Test &amp; Analytics</strong> once released by the
            Admin.
          </p>
          <Link
            to="/mock-tests"
            className="mt-6 inline-flex rounded-full bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Go to Mock Tests
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-slate-50 text-slate-900 dark:bg-[#111815] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-[#19221E]/95">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold">{exam?.title ?? 'Exam'}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lastSaved ? `Autosaved at ${lastSaved}` : 'Autosave enabled'}
              {violations > 0 && ` · Warnings logged: ${violations}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3.5 py-1.5 font-mono text-sm font-bold text-violet-700 dark:text-violet-300">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(timeRemaining)}</span>
            </span>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="cursor-pointer rounded-full bg-[#087F70] px-5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Exam'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Proctored mode active: Tab switches, window blur, and copy actions
            are logged automatically.
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', 'Physics', 'Chemistry', 'Biology'] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectionFilter(sec)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                sectionFilter === sec
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-800 dark:bg-[#19221E] dark:text-slate-200'
              }`}
            >
              {sec === 'All' ? 'All Sections' : sec}
            </button>
          ))}
        </div>

        {questions
          .filter((q) => sectionFilter === 'All' || q.subject === sectionFilter)
          .map((q, idx) => (
          <article
            key={q.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#19221E]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                Q{idx + 1} · {q.subject} (+{q.marks} / -{q.negative_marks})
              </p>
              <Link
                to={`/contact?report=${encodeURIComponent(q.id)}`}
                className="text-[11px] font-medium text-slate-500 hover:text-amber-600 hover:underline dark:text-slate-400"
              >
                Report error
              </Link>
            </div>
            <p className="mt-2 text-base font-medium leading-relaxed">
              {q.question_text}
            </p>

            {q.image_url && (
              <img
                src={q.image_url}
                alt={`Diagram for question ${idx + 1}`}
                loading="lazy"
                decoding="async"
                className="mt-3 max-h-64 rounded-xl border border-slate-200 object-contain dark:border-slate-700"
              />
            )}

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {q.options.map((opt, oIdx) => {
                const selected = answers[q.id] === oIdx
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(q.id, oIdx)}
                    className={`cursor-pointer rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                      selected
                        ? 'border-violet-600 bg-violet-600/15 font-medium text-violet-900 dark:text-violet-200'
                        : 'border-slate-200 bg-slate-50 hover:border-violet-400 dark:border-slate-700 dark:bg-[#222D27]'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </article>
        ))}
      </main>
    </div>
  )
}
