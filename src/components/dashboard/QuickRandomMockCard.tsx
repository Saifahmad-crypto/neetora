import { useEffect, useState } from 'react'
import { CheckCircle2, Clock, Shuffle, XCircle } from 'lucide-react'
import { JEE_PRACTICE_CHAPTERS } from '../../data/jee/jeePracticeData'
import { PHYHACK_CHAPTERS } from '../../data/phyhack/phyhackData'
import { PRACTICE_SHEETS } from '../../data/sheets/practiceSheetsData'
import { ShareScorecardButton } from '../practice/ShareScorecardButton'

interface RandomMcq {
  id: string
  question: string
  options: readonly string[]
  answerIndex: number
  sourceLabel: string
}

function buildRandomMock(count = 30): RandomMcq[] {
  const pool: RandomMcq[] = [
    ...PHYHACK_CHAPTERS.flatMap((c) =>
      c.items.map((i) => ({
        id: `ph-${i.id}`,
        question: i.question,
        options: i.options,
        answerIndex: i.answerIndex,
        sourceLabel: `Phy Hack · ${c.title}`,
      })),
    ),
    ...JEE_PRACTICE_CHAPTERS.flatMap((c) =>
      c.items.map((i) => ({
        id: `jee-${i.id}`,
        question: i.question,
        options: i.options,
        answerIndex: i.answerIndex,
        sourceLabel: `JEE Main · ${c.title}`,
      })),
    ),
    ...PRACTICE_SHEETS.flatMap((s) =>
      s.items
        .filter((i): i is typeof i & { answerIndex: number } => i.answerIndex !== undefined)
        .map((i) => ({
          id: `sh-${i.id}`,
          question: i.question,
          options: i.options,
          answerIndex: i.answerIndex,
          sourceLabel: s.title,
        })),
    ),
  ]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

export function QuickRandomMockCard() {
  const [questions, setQuestions] = useState<RandomMcq[] | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(30 * 60)

  useEffect(() => {
    if (!questions || submitted) return
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setSubmitted(true)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [questions, submitted])

  const startMock = () => {
    setQuestions(buildRandomMock(30))
    setAnswers({})
    setSubmitted(false)
    setSecondsLeft(30 * 60)
  }

  if (!questions) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Quick Random Mock (30 Questions · 30 Mins)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Instant NTA-pattern (+4 / -1) mixed test generated from Phy Hack, JEE Main & Practice Sheets.
          </p>
        </div>
        <button
          type="button"
          onClick={startMock}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
        >
          <Shuffle className="h-3.5 w-3.5" /> Start Random Mock
        </button>
      </div>
    )
  }

  const correct = questions.filter((q) => answers[q.id] === q.answerIndex).length
  const wrong = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.answerIndex).length
  const attempted = correct + wrong
  const neetMarks = correct * 4 - wrong
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            Random Mock ({attempted}/{questions.length} answered)
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Clock className="h-3.5 w-3.5" /> {mins}:{secs}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {submitted ? (
            <>
              <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                Score: {neetMarks}/{questions.length * 4}
              </span>
              <ShareScorecardButton
                title="Neetoraa Random Mock (30 Qs)"
                correct={correct}
                attempted={attempted}
                total={questions.length}
              />
              <button
                type="button"
                onClick={startMock}
                className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                New Mock
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Submit Mock
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuestions(null)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            Close
          </button>
        </div>
      </div>

      <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
        {questions.map((q, idx) => {
          const chosen = answers[q.id]
          return (
            <div key={q.id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-bold">Q{idx + 1}</span>
                <span>{q.sourceLabel}</span>
              </div>
              <p className="mb-2.5 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">{q.question}</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = chosen === optIdx
                  const isCorrect = q.answerIndex === optIdx
                  let cls = 'border-slate-200 hover:border-indigo-400 dark:border-slate-700'
                  if (submitted) {
                    if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                    else if (isSelected) cls = 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                  } else if (isSelected) {
                    cls = 'border-[#087F70] bg-[#D9F0E8]/70 text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#F1F5F2]'
                  }
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-left text-sm font-medium ${cls}`}
                    >
                      <span>({optIdx + 1}) {opt}</span>
                      {submitted && isCorrect && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      {submitted && isSelected && !isCorrect && <XCircle className="h-3.5 w-3.5 text-rose-600" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
