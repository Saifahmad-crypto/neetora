import { useState } from 'react'
import { AlertCircle, BookOpen, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { NCERT_QUESTION_BANK } from '../data/ncertQuestions'
import { logStudySession, savePracticeAttempt } from '../services/studyService'
import type { NeetSubject } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Biology', 'Physics', 'Chemistry']

export function NcertPracticePage() {
  const { user } = useAuth()
  const [selectedSubject, setSelectedSubject] = useState<NeetSubject>('Biology')
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedBanner, setSavedBanner] = useState(false)

  const questions = NCERT_QUESTION_BANK.filter(
    (q) => q.subject === selectedSubject,
  )

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  const handleSubmit = async () => {
    if (questions.length === 0) return
    setError(null)

    let correct = 0
    let wrong = 0
    for (const q of questions) {
      const pick = answers[q.id]
      if (pick === undefined) continue
      if (pick === q.correctIndex) correct += 1
      else wrong += 1
    }
    const score = correct * 4 - wrong

    if (!user) {
      setSubmitted(true)
      return
    }

    setSaving(true)
    try {
      await Promise.all([
        savePracticeAttempt(user.id, {
          subject: selectedSubject,
          chapter: `${selectedSubject} NCERT Core Set`,
          total_questions: questions.length,
          correct_count: correct,
          wrong_count: wrong,
          score,
        }),
        logStudySession(user.id, {
          subject: selectedSubject,
          topic: `${selectedSubject} NCERT Practice`,
          duration_minutes: Math.max(5, questions.length * 2),
          questions_solved: correct + wrong,
          session_date: new Date().toISOString().slice(0, 10),
        }),
      ])
      setSubmitted(true)
      setSavedBanner(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save practice attempt.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleReset = (nextSubject?: NeetSubject) => {
    if (nextSubject) setSelectedSubject(nextSubject)
    setAnswers({})
    setSubmitted(false)
    setSavedBanner(false)
    setError(null)
  }

  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length
  const wrongCount = questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex,
  ).length
  const score = correctCount * 4 - wrongCount

  return (
    <AppShell
      title="NCERT Practice Arena"
      subtitle="Line-by-line NCERT MCQs (+4 / -1 NEET marking) saved to your analytics"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => handleReset(subj)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                selectedSubject === subj
                  ? 'bg-violet-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-300'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {submitted && (
          <button
            type="button"
            onClick={() => handleReset()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-500"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry Set</span>
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {savedBanner && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/30 bg-teal-500/10 p-4 text-sm">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-teal-500" aria-hidden="true" />
            <span>
              Score: <strong>{score}</strong> / {questions.length * 4} (
              {correctCount} correct, {wrongCount} wrong) — saved to your
              dashboard &amp; analytics.
            </span>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q, index) => {
          const picked = answers[q.id]
          return (
            <article
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0d152a]"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Q{index + 1} · {q.chapter}
                </span>
                <span>+4 / -1</span>
              </div>
              <h2 className="mt-2 text-base font-medium leading-relaxed">
                {q.question}
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, idx) => {
                  const isSelected = picked === idx
                  const isCorrect = q.correctIndex === idx

                  let style =
                    'border-slate-200 bg-slate-50 hover:border-violet-400 dark:border-slate-700 dark:bg-[#131d38]'
                  if (submitted) {
                    if (isCorrect) {
                      style =
                        'border-teal-500 bg-teal-500/15 text-teal-800 dark:text-teal-200'
                    } else if (isSelected && !isCorrect) {
                      style =
                        'border-red-500 bg-red-500/15 text-red-800 dark:text-red-200'
                    }
                  } else if (isSelected) {
                    style =
                      'border-violet-600 bg-violet-600/15 text-violet-900 dark:text-violet-200'
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelectOption(q.id, idx)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${style}`}
                    >
                      <span>{opt}</span>
                      {submitted && isCorrect && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-teal-500"
                          aria-hidden="true"
                        />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle
                          className="h-4 w-4 shrink-0 text-red-500"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {submitted && (
                <p className="mt-4 rounded-xl bg-slate-100 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-[#131d38] dark:text-slate-300">
                  <strong>Explanation:</strong> {q.explanation}
                </p>
              )}
            </article>
          )
        })}
      </div>

      {!submitted && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={saving || Object.keys(answers).length === 0}
            onClick={handleSubmit}
            className="cursor-pointer rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            {saving ? 'Saving results...' : 'Submit Practice Set'}
          </button>
        </div>
      )}
    </AppShell>
  )
}
