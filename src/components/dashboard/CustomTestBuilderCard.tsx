import { useState } from 'react'
import { CheckCircle2, Eye, FileText, Sliders, XCircle } from 'lucide-react'
import { PHYHACK_CHAPTERS } from '../../data/phyhack/phyhackData'
import { JEE_PRACTICE_CHAPTERS } from '../../data/jee/jeePracticeData'
import { PRACTICE_SHEETS } from '../../data/sheets/practiceSheetsData'
import { ShareScorecardButton } from '../practice/ShareScorecardButton'

interface CustomQ {
  id: string
  question: string
  options: readonly string[]
  answerIndex: number
  diagramSvg?: string
  source: string
}

function gatherPool(mode: 'all' | 'diagram' | 'statement'): CustomQ[] {
  const all: CustomQ[] = [
    ...PHYHACK_CHAPTERS.flatMap((c) =>
      c.items.map((i) => ({ ...i, id: `c-ph-${i.id}`, source: `Phy Hack Â· ${c.title}` })),
    ),
    ...JEE_PRACTICE_CHAPTERS.flatMap((c) =>
      c.items.map((i) => ({ ...i, id: `c-jee-${i.id}`, source: `JEE Â· ${c.title}` })),
    ),
    ...PRACTICE_SHEETS.flatMap((s) =>
      s.items
        .filter((i): i is typeof i & { answerIndex: number } => i.answerIndex !== undefined)
        .map((i) => ({ ...i, id: `c-sh-${i.id}`, source: s.title })),
    ),
  ]
  if (mode === 'diagram') return all.filter((q) => Boolean(q.diagramSvg))
  if (mode === 'statement') {
    return all.filter((q) => /statement|assertion|reason|true|false/i.test(q.question))
  }
  return all
}

export function CustomTestBuilderCard() {
  const [mode, setMode] = useState<'all' | 'diagram' | 'statement'>('all')
  const [count, setCount] = useState(15)
  const [questions, setQuestions] = useState<CustomQ[] | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  const startCustom = (selectedMode = mode) => {
    const pool = gatherPool(selectedMode)
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
    }
    setQuestions(pool.slice(0, count))
    setAnswers({})
    setSubmitted(false)
  }

  if (!questions) {
    return (
      <div className="mb-6 rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm dark:border-indigo-900/50 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <Sliders className="h-4 w-4 text-indigo-600" /> Custom Test & Special Modes
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Build your own test or practice Visual Diagram & Statement/Assertion-Reason questions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as 'all' | 'diagram' | 'statement')}
              aria-label="Question Mode"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">Mixed All Topics</option>
              <option value="diagram">Diagram / Graph Only</option>
              <option value="statement">Assertion-Reason & Statement</option>
            </select>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Question Count"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value={10}>10 Qs</option>
              <option value={15}>15 Qs</option>
              <option value={30}>30 Qs</option>
            </select>
            <button
              type="button"
              onClick={() => startCustom()}
              className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Start Custom Test
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('diagram')
              startCustom('diagram')
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/40 dark:text-teal-300"
          >
            <Eye className="h-3.5 w-3.5" /> Quick Diagram Quiz
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('statement')
              startCustom('statement')
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
          >
            <FileText className="h-3.5 w-3.5" /> Assertion-Reason Quiz
          </button>
        </div>
      </div>
    )
  }

  const correct = questions.filter((q) => answers[q.id] === q.answerIndex).length
  const attempted = Object.keys(answers).length

  return (
    <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          Custom Test ({attempted}/{questions.length} answered)
        </span>
        <div className="flex items-center gap-2">
          {submitted ? (
            <>
              <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {correct}/{questions.length} Correct
              </span>
              <ShareScorecardButton title="Neetoraa Custom Test" correct={correct} attempted={attempted} total={questions.length} />
            </>
          ) : (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Submit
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
      <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
        {questions.map((q, idx) => {
          const chosen = answers[q.id]
          return (
            <div key={q.id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="mb-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Q{idx + 1} Â· {q.source}
              </p>
              <p className="mb-2 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">{q.question}</p>
              {q.diagramSvg && (
                <div
                  className="my-2 flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-[#111815]/60"
                  dangerouslySetInnerHTML={{ __html: q.diagramSvg }}
                />
              )}
              <div className="grid gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = chosen === optIdx
                  const isCorrect = q.answerIndex === optIdx
                  let cls = 'border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100'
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
                      {submitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                      {submitted && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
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
