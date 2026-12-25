import { useMemo, useState } from 'react'
import { CheckCircle2, Flame, Trophy, XCircle } from 'lucide-react'
import { ShareScorecardButton } from '../practice/ShareScorecardButton'
import { PHYHACK_CHAPTERS } from '../../data/phyhack/phyhackData'
import { JEE_PRACTICE_CHAPTERS } from '../../data/jee/jeePracticeData'

export function DailyChallengeCard() {
  const questions = useMemo(() => {
    const pool = [
      ...PHYHACK_CHAPTERS.flatMap((c) => c.items.map((i) => ({ ...i, tag: `Phy Hack · ${c.title}` }))),
      ...JEE_PRACTICE_CHAPTERS.flatMap((c) => c.items.map((i) => ({ ...i, tag: `JEE Main · ${c.title}` }))),
    ]
    const daySeed = Math.floor(Date.now() / 86400000)
    const picked: typeof pool = []
    for (let k = 0; k < 5 && pool.length > 0; k++) {
      const idx = (daySeed * 7 + k * 13) % pool.length
      picked.push(pool[idx])
    }
    return picked
  }, [])

  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [expanded, setExpanded] = useState(false)

  const correct = questions.filter((q) => answers[q.id] === q.answerIndex).length
  const attempted = Object.keys(answers).length

  return (
    <div className="rounded-[22px] border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-5 shadow-sm dark:border-amber-900/50 dark:from-amber-950/20 dark:via-[#0d152a] dark:to-orange-950/20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
            <Flame className="h-3.5 w-3.5" /> Daily 5-Question Challenge
          </div>
          <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100">
            Today’s Mixed Sprint ({attempted}/5 solved · {correct} correct)
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
        >
          {expanded ? 'Hide Challenge' : attempted > 0 ? 'Continue' : 'Start 3-Min Sprint'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3">
          {attempted === questions.length && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
              <span className="inline-flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Sprint Complete! You scored {correct}/{questions.length} ({Math.round((correct / questions.length) * 100)}%)
              </span>
              <ShareScorecardButton
                title="Neetoraa Daily 5-Q Challenge"
                correct={correct}
                attempted={attempted}
                total={questions.length}
              />
            </div>
          )}
          {questions.map((q, idx) => {
            const chosen = answers[q.id]
            const hasChosen = chosen !== undefined
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
                <p className="mb-2 text-xs font-semibold text-amber-700 dark:text-amber-300">{q.tag}</p>
                <p className="mb-3 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                  Q{idx + 1}. {q.question}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx
                    const isCorrect = q.answerIndex === optIdx
                    let cls = 'border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100'
                    if (hasChosen) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                      else if (isSelected) cls = 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm font-medium ${cls}`}
                      >
                        <span>({optIdx + 1}) {opt}</span>
                        {hasChosen && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        {hasChosen && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
