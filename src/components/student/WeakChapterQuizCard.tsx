import { useEffect, useState } from 'react'
import { Bell, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'
import { NCERT_QUESTION_BANK } from '../../data/ncertQuestions'
import { recordDailyActivity } from '../../services/dailyActivityLog'
import { getMistakes, type MistakeEntry } from '../../services/mistakeNotebook'

interface QuizQuestion {
  id: string
  subject: string
  chapter: string
  question: string
  options: string[]
  correctIndex: number
  explanation?: string
}

export function WeakChapterQuizCard() {
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(getMistakes)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    const sync = () => setMistakes(getMistakes())
    window.addEventListener('neetora-mistakes-updated', sync)
    return () => window.removeEventListener('neetora-mistakes-updated', sync)
  }, [])

  const startQuiz = () => {
    const weakChapters = new Set(mistakes.map((m) => m.chapter.toLowerCase()))
    const weakSubjects = new Set(mistakes.map((m) => m.subject))

    const pool = NCERT_QUESTION_BANK.filter(
      (q) =>
        q.options.length >= 4 &&
        q.correctIndex !== null &&
        (weakChapters.has(q.chapter.toLowerCase()) || weakSubjects.has(q.subject)),
    )
    const source = pool.length > 0 ? pool : NCERT_QUESTION_BANK.filter((q) => q.options.length >= 4 && q.correctIndex !== null)
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, 10)
    setQuestions(
      shuffled.map((q) => ({
        id: q.id,
        subject: q.subject,
        chapter: q.chapter,
        question: q.question,
        options: q.options.slice(0, 4),
        correctIndex: q.correctIndex ?? 0,
        explanation: q.explanation || undefined,
      })),
    )
    setCurrentIdx(0)
    setPicked(null)
    setScore(0)
    setFinished(false)
  }

  const current = questions[currentIdx]

  const handlePick = (idx: number) => {
    if (picked !== null || !current) return
    setPicked(idx)
    if (idx === current.correctIndex) setScore((s) => s + 1)
    recordDailyActivity(1)
  }

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true)
    } else {
      setCurrentIdx((i) => i + 1)
      setPicked(null)
    }
  }

  return (
    <section className="mb-6 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              Smart Weak-Chapter Quiz Generator
            </h2>
            <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
              {mistakes.length > 0
                ? `Targets your ${new Set(mistakes.map((m) => m.chapter)).size} weak chapter(s) from Mistake Notebook.`
                : 'Practice a quick 10-question revision set from NCERT PYQs.'}
            </p>
          </div>
        </div>
        {questions.length === 0 && (
          <button
            type="button"
            onClick={startQuiz}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            <Bell className="h-3.5 w-3.5" />
            <span>Start 10-Q Weak Quiz</span>
          </button>
        )}
      </div>

      {questions.length > 0 && finished && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#D9F0E8]/60 p-4 text-xs dark:bg-[#173D33]/60">
          <div className="flex items-center gap-2 font-bold text-[#087F70] dark:text-[#20A889]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Quiz Complete! Score: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-3 py-1.5 font-semibold text-white dark:bg-[#20A889] dark:text-[#111815]"
            >
              <RotateCcw className="h-3 w-3" /> New Set
            </button>
            <button
              type="button"
              onClick={() => setQuestions([])}
              className="cursor-pointer rounded-lg px-2.5 py-1.5 font-semibold text-[#434D48] dark:text-[#AAB7AE]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {questions.length > 0 && !finished && current && (
        <div className="mt-4 space-y-3 text-xs">
          <div className="flex items-center justify-between text-[11px] text-[#626B67] dark:text-[#849188]">
            <span>Question {currentIdx + 1} of {questions.length} · {current.subject} · {current.chapter}</span>
            <span className="font-bold text-[#087F70] dark:text-[#20A889]">Score: {score}</span>
          </div>
          <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{current.question}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.options.map((opt, idx) => {
              const isPicked = picked === idx
              const isCorrect = idx === current.correctIndex
              let cls = 'border-[#D5DFD9] bg-[#F8FAF8] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815]'
              if (picked !== null) {
                if (isCorrect) cls = 'border-[#087F70] bg-[#D9F0E8] font-semibold text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                else if (isPicked) cls = 'border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePick(idx)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition ${cls}`}
                >
                  {String.fromCharCode(65 + idx)}. {opt}
                </button>
              )
            })}
          </div>
          {picked !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAF8] p-3 dark:bg-[#111815]">
              <p className="flex-1 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                {current.explanation || (picked === current.correctIndex ? 'Correct answer!' : 'Review this concept in NCERT.')}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="cursor-pointer rounded-lg bg-[#087F70] px-3 py-1.5 font-semibold text-white dark:bg-[#20A889] dark:text-[#111815]"
              >
                {currentIdx + 1 >= questions.length ? 'Finish' : 'Next →'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
