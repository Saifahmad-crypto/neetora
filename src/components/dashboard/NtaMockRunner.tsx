import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flag,
  PenTool,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NCERT_QUESTION_BANK, type NcertMcq } from '../../data/ncertQuestions'
import {
  notifyForestUpdated,
  recordGuestForestSolves,
} from '../../services/forestService'
import { savePracticeAttempt } from '../../services/studyService'
import {
  checkInDailyStreak,
  getStreakState,
  saveLocalAttempt,
} from '../../services/localStore'
import { estimateNeetRank } from '../../services/neetRank'
import { downloadOrShareScoreCard } from '../../services/shareCard'
import { launchConfettiBurst } from '../../services/confetti'
import { FormulaDrawer } from '../practice/FormulaDrawer'
import { RoughPadDrawer } from '../practice/RoughPadDrawer'

interface NtaMockRunnerProps {
  onComplete: () => void
  customQuestions?: NcertMcq[]
  durationMinutes?: number
  mockTitle?: string
}

const MOCK_RESUME_KEY = 'neetora_mock_resume_v1'

interface SavedMockProgress {
  signature: string
  currentIndex: number
  answers: Record<string, number>
  marked: Record<string, boolean>
  visited: Record<string, boolean>
  timeLeft: number
}

function loadSavedMockProgress(signature: string): SavedMockProgress | null {
  try {
    const raw = window.localStorage.getItem(MOCK_RESUME_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SavedMockProgress
    if (parsed.signature !== signature || parsed.timeLeft <= 0) return null
    return parsed
  } catch {
    return null
  }
}

export function NtaMockRunner({
  onComplete,
  customQuestions,
  durationMinutes = 20,
  mockTitle = 'NTA Full Mock (24 Qs)',
}: NtaMockRunnerProps) {
  const { user } = useAuth()
  const questions = (
    customQuestions && customQuestions.length > 0
      ? customQuestions
      : NCERT_QUESTION_BANK
  ).filter((q) => q.correctIndex !== null && (!q.needsImage || Boolean(q.imageUrl)))
  const totalSeconds = durationMinutes * 60
  const signature = `${mockTitle}:${questions.length}:${questions[0]?.id ?? ''}`
  const initialSaved =
    typeof window !== 'undefined' ? loadSavedMockProgress(signature) : null

  const [currentIndex, setCurrentIndex] = useState(
    initialSaved?.currentIndex ?? 0,
  )
  const [answers, setAnswers] = useState<Record<string, number>>(
    initialSaved?.answers ?? {},
  )
  const [marked, setMarked] = useState<Record<string, boolean>>(
    initialSaved?.marked ?? {},
  )
  const [visited, setVisited] = useState<Record<string, boolean>>(
    initialSaved?.visited ?? {
      [questions[0].id]: true,
    },
  )
  const [timeLeft, setTimeLeft] = useState(
    initialSaved?.timeLeft ?? totalSeconds,
  )
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct' | 'skipped'>('all')
  const [roughOpen, setRoughOpen] = useState(false)
  const [formulaOpen, setFormulaOpen] = useState(false)

  useEffect(() => {
    if (submitted) return
    try {
      const payload: SavedMockProgress = {
        signature,
        currentIndex,
        answers,
        marked,
        visited,
        timeLeft,
      }
      window.localStorage.setItem(MOCK_RESUME_KEY, JSON.stringify(payload))
    } catch {
      // ignore storage quota errors
    }
  }, [answers, currentIndex, marked, signature, submitted, timeLeft, visited])

  const submitMock = useCallback(() => {
    if (submitted) return
    let correct = 0
    let wrong = 0
    for (const q of questions) {
      if (q.correctIndex === null) continue
      const pick = answers[q.id]
      if (pick === undefined) continue
      if (pick === q.correctIndex) correct += 1
      else wrong += 1
    }
    const score = correct * 4 - wrong
    const spent = Math.max(1, totalSeconds - timeLeft)

    saveLocalAttempt({
      id: `nta-${Date.now()}`,
      subject: 'Biology',
      chapter: mockTitle,
      totalQuestions: questions.length,
      correct,
      wrong,
      score,
      secondsSpent: spent,
      createdAt: new Date().toISOString(),
    })
    checkInDailyStreak()
    launchConfettiBurst()
    if (!user) {
      recordGuestForestSolves(correct + wrong)
    } else if (correct + wrong > 0) {
      void savePracticeAttempt(user.id, {
        subject: 'Biology',
        chapter: mockTitle,
        total_questions: questions.length,
        correct_count: correct,
        wrong_count: wrong,
        score,
      })
        .then(() => notifyForestUpdated())
        .catch(() => {})
    }
    try {
      window.localStorage.removeItem(MOCK_RESUME_KEY)
    } catch {
      // ignore
    }
    setSubmitted(true)
    onComplete()
  }, [answers, mockTitle, onComplete, questions, submitted, timeLeft, totalSeconds, user])

  useEffect(() => {
    if (submitted) return
    const timer = window.setInterval(() => {
      const activeQ = questions[currentIndex]
      if (activeQ) {
        setQuestionTimes((prev) => ({
          ...prev,
          [activeQ.id]: (prev[activeQ.id] ?? 0) + 1,
        }))
      }
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          submitMock()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [submitMock, submitted, questions, currentIndex])

  const currentQ = questions[currentIndex]

  const goToQuestion = (idx: number) => {
    setCurrentIndex(idx)
    setVisited((prev) => ({ ...prev, [questions[idx].id]: true }))
  }

  const toggleMark = () => {
    setMarked((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
  }

  const clearResponse = () => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[currentQ.id]
      return next
    })
  }

  const resetMock = () => {
    try {
      window.localStorage.removeItem(MOCK_RESUME_KEY)
    } catch {
      // ignore
    }
    setCurrentIndex(0)
    setAnswers({})
    setMarked({})
    setVisited({ [questions[0].id]: true })
    setTimeLeft(totalSeconds)
    setQuestionTimes({})
    setSubmitted(false)
  }

  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length
  const wrongCount = questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex,
  ).length
  const score = correctCount * 4 - wrongCount

  if (submitted) {
    const maxScore = questions.length * 4
    const attempted = correctCount + wrongCount
    const skippedCount = questions.length - attempted
    const accuracyPct =
      attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0
    const scaled720 = maxScore > 0 ? Math.round((score / maxScore) * 720) : 0
    const rankEst = estimateNeetRank(scaled720)

    const subjectBreakdown = (['Biology', 'Physics', 'Chemistry'] as const)
      .map((subj) => {
        const subQs = questions.filter((q) => q.subject === subj)
        if (subQs.length === 0) return null
        let c = 0
        let w = 0
        for (const q of subQs) {
          const pick = answers[q.id]
          if (pick === undefined) continue
          if (pick === q.correctIndex) c += 1
          else w += 1
        }
        return {
          subject: subj,
          total: subQs.length,
          correct: c,
          wrong: w,
          skipped: subQs.length - c - w,
          score: c * 4 - w,
        }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)

    const filteredQuestions = questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        const pick = answers[q.id]
        if (reviewFilter === 'wrong') return pick !== undefined && pick !== q.correctIndex
        if (reviewFilter === 'correct') return pick !== undefined && pick === q.correctIndex
        if (reviewFilter === 'skipped') return pick === undefined
        return true
      })

    return (
      <div className="space-y-5 rounded-xl border border-[#E3E9E5] bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E9E5] pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-[#087F70]" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-semibold text-[#171B1A] sm:text-xl dark:text-white">
                {mockTitle} Completed
              </h3>
              <p className="text-xs text-[#626B67] dark:text-slate-400">
                Score: <strong className="text-[#171B1A] dark:text-white">{score}</strong> / {maxScore} ({accuracyPct}% acc) ·{' '}
                {correctCount} Correct · {wrongCount} Wrong · {skippedCount} Skipped
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadOrShareScoreCard({
                  title: mockTitle,
                  score,
                  maxScore,
                  accuracyPct,
                  correct: correctCount,
                  wrong: wrongCount,
                  streakDays: getStreakState().streakDays,
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-4 py-2 text-xs font-semibold text-[#087F70] hover:border-[#087F70] hover:bg-[#D9F0E8]/60 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-300"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share Score Card</span>
            </button>
            <button
              type="button"
              onClick={resetMock}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retake NTA Mock</span>
            </button>
          </div>
        </div>

        {/* Estimated Rank + Subject Breakdown */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-4 lg:col-span-5 dark:border-slate-700 dark:bg-[#19221E]/60">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#087F70] dark:text-emerald-400">
              Estimated NEET Rank (Projected {scaled720} / 720)
            </p>
            <p className="mt-1 text-base font-bold text-[#171B1A] dark:text-white">
              {rankEst.rankBand} · {rankEst.percentile}
            </p>
            <p className="mt-0.5 text-xs text-[#626B67] dark:text-slate-300">
              {rankEst.seatOutlook}
            </p>
            {(() => {
              const slow = questions
                .map((q, idx) => ({ idx, sec: questionTimes[q.id] ?? 0 }))
                .filter((item) => item.sec > 60)
              if (slow.length === 0) return null
              return (
                <p className="mt-2 text-[11px] font-medium text-[#F28C28]">
                  Overtime (&gt;60s):{' '}
                  {slow
                    .slice(0, 5)
                    .map((s) => `Q${s.idx + 1} (${s.sec}s)`)
                    .join(', ')}
                </p>
              )
            })()}
          </div>

          {subjectBreakdown.length > 0 && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-7">
              {subjectBreakdown.map((sub) => (
                <div
                  key={sub.subject}
                  className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3.5 dark:border-slate-800 dark:bg-[#19221E]/60"
                >
                  <p className="text-xs font-semibold text-[#171B1A] dark:text-white">
                    {sub.subject}
                  </p>
                  <p className="mt-1 text-base font-bold tabular-nums text-[#087F70] dark:text-emerald-400">
                    {sub.score} <span className="text-xs font-normal text-[#626B67]">/ {sub.total * 4}</span>
                  </p>
                  <p className="mt-1 text-[11px] tabular-nums text-[#626B67] dark:text-slate-400">
                    {sub.correct}✓ · {sub.wrong}✗ · {sub.skipped}–
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Question-by-Question Analysis */}
        <div className="space-y-3 border-t border-[#E3E9E5] pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-[#171B1A] dark:text-white">
              Question-by-Question Analysis
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${questions.length})` },
                  { id: 'wrong', label: `Wrong (${wrongCount})` },
                  { id: 'correct', label: `Correct (${correctCount})` },
                  { id: 'skipped', label: `Skipped (${skippedCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setReviewFilter(f.id)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    reviewFilter === f.id
                      ? 'bg-[#087F70] text-white'
                      : 'border border-[#E3E9E5] bg-[#F8FAF8] text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#E3E9E5] p-6 text-center text-xs text-[#626B67] dark:border-slate-800 dark:text-slate-400">
              No questions in this filter.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredQuestions.map(({ q, idx }) => {
                const pick = answers[q.id]
                const isCorrect = pick !== undefined && pick === q.correctIndex
                const isWrong = pick !== undefined && pick !== q.correctIndex
                const sec = questionTimes[q.id] ?? 0
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8]/60 p-4 dark:border-slate-800 dark:bg-[#19221E]/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#087F70] dark:text-emerald-400">
                        Q{idx + 1} · {q.subject} ({q.chapter})
                      </span>
                      <div className="flex items-center gap-2">
                        {sec > 0 && (
                          <span className="text-[11px] tabular-nums text-[#626B67] dark:text-slate-400">
                            {sec}s
                          </span>
                        )}
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            isCorrect
                              ? 'bg-[#D9F0E8] text-[#087F70]'
                              : isWrong
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-slate-200/80 text-[#626B67] dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {isCorrect ? 'Correct (+4)' : isWrong ? 'Wrong (-1)' : 'Skipped (0)'}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2 text-sm font-medium leading-relaxed text-[#171B1A] dark:text-slate-100">
                      {q.question}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const isAnswer = oIdx === q.correctIndex
                        const isPicked = oIdx === pick
                        return (
                          <div
                            key={oIdx}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              isAnswer
                                ? 'border-[#087F70] bg-[#D9F0E8]/70 font-semibold text-[#171B1A] dark:bg-emerald-950/50 dark:text-emerald-200'
                                : isPicked
                                  ? 'border-rose-300 bg-rose-50 font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                                  : 'border-[#E3E9E5] bg-white text-[#626B67] dark:border-slate-800 dark:bg-[#19221E] dark:text-slate-300'
                            }`}
                          >
                            <span className="mr-1.5 font-bold">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            {opt}
                          </div>
                        )
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E3E9E5] pt-2.5 text-xs dark:border-slate-800">
                      <p className="text-[#626B67] dark:text-slate-300">
                        {q.explanation ? (
                          <>
                            <strong className="text-[#171B1A] dark:text-white">Explanation: </strong>
                            {q.explanation}
                          </>
                        ) : (
                          <>
                            Correct Option:{' '}
                            <strong className="text-[#087F70]">
                              {q.correctIndex !== null ? String.fromCharCode(65 + q.correctIndex) : '—'}
                            </strong>
                          </>
                        )}
                      </p>
                      <Link
                        to={`/ai-tutor?q=${encodeURIComponent(`Explain this NEET ${q.subject} question: ${q.question}`)}`}
                        className="shrink-0 font-semibold text-[#087F70] hover:underline dark:text-emerald-400"
                      >
                        Ask AI Tutor →
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Question Area */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-8 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <span className="text-xs font-semibold text-teal-600 dark:text-teal-400">
            Question {currentIndex + 1} of {questions.length} ·{' '}
            {currentQ.subject} ({currentQ.chapter})
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRoughOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200"
            >
              <PenTool className="h-3 w-3" aria-hidden="true" />
              <span>Rough Pad</span>
            </button>
            {(['Physics', 'Chemistry', 'Biology'] as const).map((sec) => {
              const firstIdx = questions.findIndex((q) => q.subject === sec)
              if (firstIdx === -1) return null
              const isActive = currentQ?.subject === sec
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setCurrentIndex(firstIdx)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200'
                  }`}
                >
                  {sec}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Formulas</span>
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 font-mono text-xs font-bold text-violet-700 dark:text-violet-300">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:
                {String(timeLeft % 60).padStart(2, '0')}
              </span>
            </span>
          </div>
        </div>

        <p className="mt-4 text-base font-medium leading-relaxed">
          {currentQ.question}
        </p>

        <div className="mt-4 space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const selected = answers[currentQ.id] === idx
            return (
              <button
                key={opt}
                type="button"
                onClick={() =>
                  setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                }
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                  selected
                    ? 'border-violet-600 bg-violet-600/15 font-medium text-violet-900 dark:text-violet-200'
                    : 'border-slate-200 bg-slate-50 hover:border-violet-400 dark:border-slate-700 dark:bg-[#222D27]'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleMark}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium ${
                marked[currentQ.id]
                  ? 'bg-purple-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{marked[currentQ.id] ? 'Marked' : 'Mark for Review'}</span>
            </button>
            <button
              type="button"
              onClick={clearResponse}
              className="cursor-pointer rounded-full border border-slate-200 px-3.5 py-2 text-xs font-medium dark:border-slate-700"
            >
              Clear
            </button>
            <Link
              to={`/contact?report=${encodeURIComponent(currentQ.id)}`}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:border-amber-400 hover:text-amber-700 dark:border-slate-700 dark:text-slate-300"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report error</span>
            </Link>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => goToQuestion(currentIndex - 1)}
              className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
            >
              Prev
            </button>
            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => goToQuestion(currentIndex + 1)}
                className="cursor-pointer rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
              >
                Save &amp; Next
              </button>
            ) : (
              <button
                type="button"
                onClick={submitMock}
                className="cursor-pointer rounded-full bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-500"
              >
                Submit Mock
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right: NTA OMR Question Palette */}
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-[#19221E]">
        <h3 className="text-sm font-semibold">OMR Question Palette</h3>
        <div className="mt-3 grid grid-cols-6 gap-2">
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined
            const isMarked = Boolean(marked[q.id])
            const isVisited = Boolean(visited[q.id])

            let cls =
              'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' // Not visited
            if (isMarked && isAnswered) {
              cls = 'bg-purple-600 text-white ring-2 ring-teal-400'
            } else if (isMarked) {
              cls = 'bg-purple-600 text-white'
            } else if (isAnswered) {
              cls = 'bg-teal-600 text-white'
            } else if (isVisited) {
              cls = 'bg-red-500/20 text-red-700 dark:text-red-300'
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToQuestion(idx)}
                className={`flex h-9 w-full cursor-pointer items-center justify-center rounded-lg text-xs font-bold transition-transform ${cls} ${
                  idx === currentIndex ? 'ring-2 ring-amber-400' : ''
                }`}
              >
                {idx + 1}
              </button>
            )
          })}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-teal-600" /> Answered
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-purple-600" /> Marked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-500/30" /> Not Answered
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-300 dark:bg-slate-700" />{' '}
            Not Visited
          </span>
        </div>

        <button
          type="button"
          onClick={submitMock}
          className="mt-5 w-full cursor-pointer rounded-full bg-[#111111] py-2.5 text-xs font-semibold text-white hover:bg-[#27272a] dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          Submit NTA Mock Test
        </button>
      </aside>
    </div>
    <RoughPadDrawer open={roughOpen} onClose={() => setRoughOpen(false)} />
    <FormulaDrawer
      open={formulaOpen}
      onClose={() => setFormulaOpen(false)}
      defaultSubject={currentQ?.subject ?? 'All'}
    />
    </>
  )
}
