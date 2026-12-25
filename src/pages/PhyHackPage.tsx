import { useCallback, useState } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, Maximize2, Minimize2, Printer, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { QuestionPalette } from '../components/practice/QuestionPalette'
import { FormulaHintButton } from '../components/practice/FormulaHintButton'
import { ScratchpadDrawer } from '../components/practice/ScratchpadDrawer'
import { ShareScorecardButton } from '../components/practice/ShareScorecardButton'
import { useMcqFocusMode, usePersistedAnswers } from '../components/practice/useMcqFocusMode'
import { PHYHACK_CHAPTERS } from '../data/phyhack/phyhackData'

export default function PhyHackPage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [zenMode, setZenMode] = useState(false)
  const [qFilter, setQFilter] = useState<'all' | 'unattempted' | 'wrong'>('all')
  const [answers, setAnswers] = usePersistedAnswers('neetora_phyhack_answers')

  const activeIndex = selectedSlug
    ? PHYHACK_CHAPTERS.findIndex((c) => c.slug === selectedSlug)
    : -1
  const activeChapter = activeIndex >= 0 ? PHYHACK_CHAPTERS[activeIndex] : null
  const nextChapter =
    activeIndex >= 0 && activeIndex < PHYHACK_CHAPTERS.length - 1
      ? PHYHACK_CHAPTERS[activeIndex + 1]
      : null

  const filteredItems = activeChapter
    ? activeChapter.items.filter((i) => {
        if (qFilter === 'unattempted') return answers[i.id] === undefined
        if (qFilter === 'wrong') return answers[i.id] !== undefined && answers[i.id] !== i.answerIndex
        return true
      })
    : []

  const handleSelect = useCallback((id: string, idx: number) => {
    setAnswers((prev) => ({ ...prev, [id]: idx }))
  }, [])

  const { viewMode, setViewMode, cardIndex, setCardIndex } = useMcqFocusMode(
    filteredItems,
    handleSelect,
  )

  return (
    <AppShell
      title="Phy Hack — NCERT Physics"
      subtitle="Official NCERT Solved Examples & Exercises in interactive MCQ format"
      hideMobileBottomNav={zenMode}
    >
      <div className="mx-auto max-w-4xl space-y-4">
        {!activeChapter ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {PHYHACK_CHAPTERS.map((ch) => {
              const solved = ch.items.filter((i) => answers[i.id] !== undefined).length
              const pct = ch.items.length > 0 ? Math.round((solved / ch.items.length) * 100) : 0
              return (
              <button
                key={ch.slug}
                type="button"
                onClick={() => {
                  setSelectedSlug(ch.slug)
                  setQFilter('all')
                }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-[#19221E]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-[#20A889]">
                      Class {ch.classLevel}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {solved}/{ch.items.length} solved
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                    {ch.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {ch.unit}
                  </p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </button>
              )
            })}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSlug(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Chapters
                </button>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeChapter.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setViewMode('focus')}
                    className={`rounded-lg px-2.5 py-1 text-sm font-medium transition ${viewMode === 'focus' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
                  >
                    Focus
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`rounded-lg px-2.5 py-1 text-sm font-medium transition ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
                  >
                    List
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
                  title="Print / Save PDF"
                >
                  <Printer className="h-3.5 w-3.5" /> Print
                </button>
                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlug(nextChapter.slug)
                      setQFilter('all')
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Next Ch <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setZenMode((z) => !z)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
                  title={zenMode ? 'Exit Zen Mode' : 'Zen Mode'}
                >
                  {zenMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  {zenMode ? 'Exit Zen' : 'Zen'}
                </button>
                <FormulaHintButton />
                <ScratchpadDrawer />
                <ShareScorecardButton
                  title={`Phy Hack: ${activeChapter.title}`}
                  correct={activeChapter.items.filter((i) => answers[i.id] === i.answerIndex).length}
                  attempted={activeChapter.items.filter((i) => answers[i.id] !== undefined).length}
                  total={activeChapter.items.length}
                />
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'unattempted', 'wrong'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setQFilter(f)
                    setCardIndex(0)
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${qFilter === f ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}
                >
                  {f}
                </button>
              ))}
            </div>

            {viewMode === 'focus' && filteredItems.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Question {cardIndex + 1} of {filteredItems.length} · Keys: 1–4 select, ←/→ navigate
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={cardIndex === 0}
                      onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Prev
                    </button>
                    <button
                      type="button"
                      disabled={cardIndex >= filteredItems.length - 1}
                      onClick={() => setCardIndex((i) => Math.min(filteredItems.length - 1, i + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <QuestionPalette
                  items={filteredItems}
                  answers={answers}
                  currentIndex={cardIndex}
                  onSelectIndex={setCardIndex}
                />
              </div>
            )}

            <div className="space-y-4">
              {filteredItems.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#19221E] dark:text-slate-200">
                  {qFilter === 'wrong'
                    ? '0 mistakes in this chapter! Great job 🎉'
                    : 'All questions attempted in this chapter!'}
                </div>
              ) : (
              (viewMode === 'focus'
                ? filteredItems.slice(cardIndex, cardIndex + 1)
                : filteredItems
              ).map((item, idx) => {
                const displayNum = viewMode === 'focus' ? cardIndex + 1 : idx + 1
                const chosen = answers[item.id]
                const hasChosen = chosen !== undefined
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#19221E]"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Q{displayNum}
                      </span>
                      {item.tag && (
                        <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-[#20A889]">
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
                          'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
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
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-left text-sm font-medium transition ${style}`}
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
                    {hasChosen && chosen !== item.answerIndex && (
                      <div className="mt-3 flex justify-end">
                        <Link
                          to={`/ai-tutor?subject=Physics&q=${encodeURIComponent(`Explain this NEET Physics question step-by-step:\n${item.question}\nCorrect answer: ${item.options[item.answerIndex]}`)}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#D9F0E8]/70 px-2.5 py-1 text-xs font-semibold text-[#087F70] hover:bg-[#D9F0E8] dark:bg-[#173D33] dark:text-[#20A889]"
                        >
                          <Sparkles className="h-3.5 w-3.5" /> Explain with AI
                        </Link>
                      </div>
                    )}
                  </div>
                )
              })
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}
