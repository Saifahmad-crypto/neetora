import { useState } from 'react'
import { CheckCircle2, ChevronLeft, RotateCcw, XCircle } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { PHYHACK_CHAPTERS } from '../data/phyhack/phyhackData'

export default function PhyHackPage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})

  const activeChapter = selectedSlug
    ? PHYHACK_CHAPTERS.find((c) => c.slug === selectedSlug) ?? null
    : null

  return (
    <AppShell
      title="Phy Hack — NCERT Physics"
      subtitle="Official NCERT Solved Examples & Exercises in interactive MCQ format"
    >
      <div className="mx-auto max-w-4xl space-y-4">
        {!activeChapter ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {PHYHACK_CHAPTERS.map((ch) => (
              <button
                key={ch.slug}
                type="button"
                onClick={() => setSelectedSlug(ch.slug)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                      Class {ch.classLevel}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {ch.items.length} Questions
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                    {ch.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {ch.unit}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSlug(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Chapters
                </button>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeChapter.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>

            <div className="space-y-4">
              {activeChapter.items.map((item, idx) => {
                const chosen = answers[item.id]
                const hasChosen = chosen !== undefined
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Q{idx + 1}
                      </span>
                      {item.tag && (
                        <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                      {item.question}
                    </p>
                    {item.diagramSvg && (
                      <div
                        className="my-3 flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60"
                        // Static trusted SVG authored in phyhackData.ts
                        dangerouslySetInnerHTML={{ __html: item.diagramSvg }}
                      />
                    )}
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {item.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx
                        const isCorrect =
                          item.answerIndex !== undefined &&
                          item.answerIndex === optIdx
                        let style =
                          'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        if (hasChosen) {
                          if (isCorrect) {
                            style =
                              'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                          } else if (isSelected) {
                            style =
                              'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [item.id]: optIdx,
                              }))
                            }
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${style}`}
                          >
                            <span>
                              ({optIdx + 1}) {opt}
                            </span>
                            {hasChosen && isCorrect && (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-emerald-600"
                                aria-hidden="true"
                              />
                            )}
                            {hasChosen && isSelected && !isCorrect && (
                              <XCircle
                                className="h-4 w-4 shrink-0 text-rose-600"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}
