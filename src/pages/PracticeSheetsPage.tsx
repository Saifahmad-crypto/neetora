import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Flag, Maximize2, Minimize2, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { QuestionPalette } from '../components/practice/QuestionPalette'
import { ShareScorecardButton } from '../components/practice/ShareScorecardButton'
import { useMcqFocusMode, usePersistedAnswers } from '../components/practice/useMcqFocusMode'
import { PRACTICE_SHEETS } from '../data/sheets/practiceSheetsData'

export default function PracticeSheetsPage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [subjectFilter, setSubjectFilter] = useState<'All' | 'Biology' | 'Physics' | 'Chemistry'>('All')
  const [zenMode, setZenMode] = useState(false)
  const [listLimit, setListLimit] = useState(20)
  const [answers, setAnswers] = usePersistedAnswers('neetora_sheets_answers')
  const [confirmReset, setConfirmReset] = useState(false)
  const [onlyMistakes, setOnlyMistakes] = useState(false)
  const [reportedIds, setReportedIds] = useState<string[]>([])
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('neetora_question_bookmarks')
      return raw ? (JSON.parse(raw) as string[]) : []
    } catch {
      return []
    }
  })

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      try {
        window.localStorage.setItem('neetora_question_bookmarks', JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }

  const activeSheet = selectedSlug
    ? PRACTICE_SHEETS.find((s) => s.slug === selectedSlug) ?? null
    : null

  const handleSelect = useCallback((id: string, idx: number) => {
    setAnswers((prev) => ({ ...prev, [id]: idx }))
  }, [])

  const { viewMode, setViewMode, cardIndex, setCardIndex } = useMcqFocusMode(
    activeSheet?.items ?? [],
    handleSelect,
  )

  return (
    <AppShell
      title="Practice Sheets"
      subtitle="Topic-wise coaching test papers & DPP practice sheets"
      hideMobileBottomNav={zenMode}
    >
      <div className="mx-auto max-w-4xl space-y-4">
        {!activeSheet ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['All', 'Biology', 'Physics', 'Chemistry'] as const).map((subj) => {
                const count =
                  subj === 'All'
                    ? PRACTICE_SHEETS.length
                    : PRACTICE_SHEETS.filter((s) => s.subject === subj).length
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSubjectFilter(subj)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      subjectFilter === subj
                        ? 'bg-[#087F70] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#344139] dark:bg-[#19221E] dark:text-[#E2EAE4] dark:hover:bg-[#222D27]'
                    }`}
                  >
                    {subj} ({count})
                  </button>
                )
              })}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
            {PRACTICE_SHEETS.filter(
              (s) => subjectFilter === 'All' || s.subject === subjectFilter,
            ).map((sheet) => {
              const solved = sheet.items.filter((i) => answers[i.id] !== undefined).length
              const pct = sheet.items.length > 0 ? Math.round((solved / sheet.items.length) * 100) : 0
              return (
              <button
                key={sheet.slug}
                type="button"
                onClick={() => {
                  setSelectedSlug(sheet.slug)
                  setListLimit(20)
                }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-400 hover:shadow-md dark:border-slate-800 dark:bg-[#19221E]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-teal-500/10 px-2 py-0.5 text-[11px] font-bold text-teal-700 dark:text-teal-300">
                      {sheet.subject} · {sheet.source}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {solved}/{sheet.items.length} solved
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                    {sheet.title}
                  </h3>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-[#087F70] transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </button>
              )
            })}
            </div>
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
                  Sheets
                </button>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeSheet.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setViewMode('focus')}
                    className={`rounded-lg px-2.5 py-1 text-sm font-medium transition ${viewMode === 'focus' ? 'bg-[#087F70] text-white' : 'text-slate-600 dark:text-slate-300'}`}
                  >
                    Focus
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`rounded-lg px-2.5 py-1 text-sm font-medium transition ${viewMode === 'list' ? 'bg-[#087F70] text-white' : 'text-slate-600 dark:text-slate-300'}`}
                  >
                    List
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setZenMode((z) => !z)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
                  title={zenMode ? 'Exit Zen Mode' : 'Zen Mode'}
                >
                  {zenMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  {zenMode ? 'Exit Zen' : 'Zen'}
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyMistakes((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                    onlyMistakes
                      ? 'border-rose-500 bg-rose-50 text-rose-700 dark:border-rose-500/50 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222D27]'
                  }`}
                >
                  Mistakes Only
                </button>
                <ShareScorecardButton
                  title={activeSheet.title}
                  correct={activeSheet.items.filter((i) => i.answerIndex !== undefined && answers[i.id] === i.answerIndex).length}
                  attempted={activeSheet.items.filter((i) => answers[i.id] !== undefined).length}
                  total={activeSheet.items.length}
                />
                {confirmReset ? (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAnswers({})
                        setConfirmReset(false)
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Confirm Reset?
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-xl border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#222D27]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {viewMode === 'focus' && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Question {cardIndex + 1} of {activeSheet.items.length} · Keys: 1–4 select, ←/→ navigate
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
                      disabled={cardIndex >= activeSheet.items.length - 1}
                      onClick={() => setCardIndex((i) => Math.min(activeSheet.items.length - 1, i + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <QuestionPalette
                  items={activeSheet.items}
                  answers={answers}
                  currentIndex={cardIndex}
                  onSelectIndex={setCardIndex}
                />
              </div>
            )}

            <div className="space-y-4">
              {(viewMode === 'focus'
                ? activeSheet.items.slice(cardIndex, cardIndex + 1)
                : activeSheet.items.slice(0, listLimit)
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
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (!reportedIds.includes(item.id)) {
                              setReportedIds((prev) => [...prev, item.id])
                            }
                          }}
                          aria-label={reportedIds.includes(item.id) ? 'Reported' : 'Report question'}
                          title={reportedIds.includes(item.id) ? 'Reported for review' : 'Report typo or wrong answer'}
                          className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition ${
                            reportedIds.includes(item.id)
                              ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-600/50 dark:bg-amber-950/40 dark:text-amber-300'
                              : 'border-slate-200 text-slate-500 hover:border-amber-400 hover:text-amber-600 dark:border-slate-700 dark:text-slate-400'
                          }`}
                        >
                          <Flag className="h-3 w-3" />
                          {reportedIds.includes(item.id) && <span>Reported</span>}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(item.id)}
                        aria-label={bookmarks.includes(item.id) ? 'Remove bookmark' : 'Save for revision'}
                        title={bookmarks.includes(item.id) ? 'Saved for revision' : 'Save for revision'}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-[#087F70] hover:text-[#087F70] dark:border-slate-700 dark:text-slate-400"
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${bookmarks.includes(item.id) ? 'fill-[#087F70] text-[#087F70]' : ''}`}
                        />
                      </button>
                      </div>
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                      {item.question}
                    </p>
                    {item.diagramSvg && (
                      <div
                        className="my-3 flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60"
                        // Static trusted SVG authored in practiceSheetsData.ts
                        dangerouslySetInnerHTML={{ __html: item.diagramSvg }}
                      />
                    )}
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {item.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx
                        const isCorrect = item.answerIndex === optIdx
                        let style =
                          'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#344139] dark:bg-[#111815] dark:text-[#E2EAE4] dark:hover:bg-[#222D27] dark:hover:border-[#20A889]/50'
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
                          <motion.button
                            key={optIdx}
                            type="button"
                            whileTap={{ scale: 0.985 }}
                            animate={
                              hasChosen && isSelected && !isCorrect
                                ? { x: [0, -4, 4, -2, 2, 0] }
                                : hasChosen && isSelected && isCorrect
                                  ? { scale: [1, 1.015, 1] }
                                  : undefined
                            }
                            transition={{ duration: 0.28 }}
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
                          </motion.button>
                        )
                      })}
                    </div>
                    {hasChosen && item.answerIndex !== undefined && chosen !== item.answerIndex && (
                      <div className="mt-3 flex justify-end">
                        <Link
                          to={`/ai-tutor?subject=${encodeURIComponent(activeSheet.subject)}&q=${encodeURIComponent(`Explain this ${activeSheet.subject} question step-by-step:\n${item.question}\nCorrect answer: ${item.options[item.answerIndex]}`)}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/50 dark:text-teal-300"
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
