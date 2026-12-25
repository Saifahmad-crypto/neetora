import { useCallback, useState } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { QuestionPalette } from '../components/practice/QuestionPalette'
import { ShareScorecardButton } from '../components/practice/ShareScorecardButton'
import { useMcqFocusMode, usePersistedAnswers } from '../components/practice/useMcqFocusMode'
import { CHEMHACK_CHAPTERS } from '../data/chemhack/chemhackData'

export default function ChemHackPage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [answers, setAnswers] = usePersistedAnswers('neetora_chemhack_answers')

  const activeChapter = selectedSlug
    ? CHEMHACK_CHAPTERS.find((c) => c.slug === selectedSlug) ?? null
    : null

  const handleSelect = useCallback((id: string, idx: number) => {
    setAnswers((prev) => ({ ...prev, [id]: idx }))
  }, [setAnswers])

  const { viewMode, setViewMode, cardIndex, setCardIndex } = useMcqFocusMode(
    activeChapter?.items ?? [],
    handleSelect,
  )

  return (
    <AppShell
      title="Chem Hack — NCERT Chemistry"
      subtitle="High-yield NCERT Physical, Organic & Inorganic Chemistry in interactive MCQ format"
    >
      <div className="mx-auto max-w-4xl space-y-4">
        {!activeChapter ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {CHEMHACK_CHAPTERS.map((ch) => {
              const solved = ch.items.filter((i) => answers[i.id] !== undefined).length
              const pct = ch.items.length > 0 ? Math.round((solved / ch.items.length) * 100) : 0
              return (
                <button
                  key={ch.slug}
                  type="button"
                  onClick={() => setSelectedSlug(ch.slug)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-amber-400 hover:shadow-md dark:border-slate-800 dark:bg-[#19221E]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        Class {ch.classLevel}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {solved}/{ch.items.length} solved
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                      {ch.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{ch.unit}</p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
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
                  <ChevronLeft className="h-3.5 w-3.5" /> Chapters
                </button>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{activeChapter.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                  <button type="button" onClick={() => setViewMode('focus')} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${viewMode === 'focus' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>Focus</button>
                  <button type="button" onClick={() => setViewMode('list')} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${viewMode === 'list' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>List</button>
                </div>
                <ShareScorecardButton
                  title={`Chem Hack: ${activeChapter.title}`}
                  correct={activeChapter.items.filter((i) => answers[i.id] === i.answerIndex).length}
                  attempted={activeChapter.items.filter((i) => answers[i.id] !== undefined).length}
                  total={activeChapter.items.length}
                />
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
            </div>

            {viewMode === 'focus' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Question {cardIndex + 1} of {activeChapter.items.length} · Keys: 1–4 select, ←/→ navigate</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" disabled={cardIndex === 0} onClick={() => setCardIndex((i) => Math.max(0, i - 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"><ChevronLeft className="h-3.5 w-3.5" /> Prev</button>
                    <button type="button" disabled={cardIndex >= activeChapter.items.length - 1} onClick={() => setCardIndex((i) => Math.min(activeChapter.items.length - 1, i + 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200">Next <ChevronRight className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <QuestionPalette items={activeChapter.items} answers={answers} currentIndex={cardIndex} onSelectIndex={setCardIndex} />
              </div>
            )}

            <div className="space-y-4">
              {(viewMode === 'focus' ? activeChapter.items.slice(cardIndex, cardIndex + 1) : activeChapter.items).map((item, idx) => {
                const displayNum = viewMode === 'focus' ? cardIndex + 1 : idx + 1
                const chosen = answers[item.id]
                const hasChosen = chosen !== undefined
                return (
                  <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">Q{displayNum}</span>
                      <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">{item.tag}</span>
                    </div>
                    <p className="mb-3 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">{item.question}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {item.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx
                        const isCorrect = item.answerIndex === optIdx
                        let style = 'border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100'
                        if (hasChosen) {
                          if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                          else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelect(item.id, optIdx)}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-left text-sm font-medium transition ${style}`}
                          >
                            <span>({optIdx + 1}) {opt}</span>
                            {hasChosen && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                            {hasChosen && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                          </button>
                        )
                      })}
                    </div>
                    {hasChosen && chosen !== item.answerIndex && (
                      <div className="mt-3 flex justify-end">
                        <Link
                          to={`/ai-tutor?subject=Chemistry&q=${encodeURIComponent(`Explain this NEET Chemistry question:\n${item.question}\nCorrect answer: ${item.options[item.answerIndex]}`)}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-300"
                        >
                          <Sparkles className="h-3.5 w-3.5" /> Explain with AI
                        </Link>
                      </div>
                    )}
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
