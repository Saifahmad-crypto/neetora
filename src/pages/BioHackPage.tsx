import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutGrid,
  List,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import {
  BIOHACK_CHAPTERS,
  type BioHackItem,
  type BioHackQuestionType,
} from '../data/biohack/biohackData'

const STORAGE_KEY = 'neetora_biohack_progress_v1'

type ProgressMap = Record<string, 'mastered' | 'review'>
type FilterType = 'All' | BioHackQuestionType | 'review'

function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as ProgressMap) : {}
  } catch {
    return {}
  }
}

function renderPromptWithBlanks(
  prompt: string,
  answer: string,
  isRevealed: boolean,
) {
  const parts = prompt.split('___')
  if (parts.length === 1) return <span>{prompt}</span>

  return (
    <span>
      {parts.map((part, idx) => (
        <span key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <span
              className={`mx-1 inline-block rounded-md border px-2 py-0.5 text-xs font-bold align-baseline ${
                isRevealed
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'border-dashed border-amber-400 bg-amber-50/70 text-amber-700 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
              }`}
            >
              {isRevealed && idx === 0 && parts.length === 2
                ? answer
                : '______'}
            </span>
          )}
        </span>
      ))}
    </span>
  )
}

export default function BioHackPage() {
  const [classFilter, setClassFilter] = useState<'All' | '11' | '12'>('All')
  const [typeFilter, setTypeFilter] = useState<FilterType>('All')
  const [viewMode, setViewMode] = useState<'focus' | 'list'>('focus')
  const [cardIndex, setCardIndex] = useState(0)
  const [selectedSlug, setSelectedSlug] = useState<string>(
    BIOHACK_CHAPTERS[0].slug,
  )
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [tfChoice, setTfChoice] = useState<Record<string, 'True' | 'False'>>(
    {},
  )
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress())

  const chapters = useMemo(
    () =>
      BIOHACK_CHAPTERS.filter(
        (c) => classFilter === 'All' || c.classLevel === classFilter,
      ),
    [classFilter],
  )

  const activeChapter = useMemo(
    () => chapters.find((c) => c.slug === selectedSlug) ?? chapters[0],
    [chapters, selectedSlug],
  )

  const items = useMemo(() => {
    if (!activeChapter) return []
    return activeChapter.items.filter((item) => {
      if (typeFilter === 'All') return true
      if (typeFilter === 'review') return progress[item.id] === 'review'
      return item.type === typeFilter
    })
  }, [activeChapter, typeFilter, progress])

  const safeIndex = items.length > 0 ? Math.min(cardIndex, items.length - 1) : 0
  const currentItem: BioHackItem | undefined = items[safeIndex]

  const masteredCount = useMemo(
    () =>
      (activeChapter?.items ?? []).filter(
        (i) => progress[i.id] === 'mastered',
      ).length,
    [activeChapter, progress],
  )

  const markProgress = useCallback(
    (id: string, status: 'mastered' | 'review') => {
      setProgress((prev) => {
        const next = { ...prev, [id]: status }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {
          // ignore storage quota errors
        }
        return next
      })
    },
    [],
  )

  useEffect(() => {
    if (viewMode !== 'focus' || !currentItem) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        setCardIndex((i) => Math.min(items.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        setCardIndex((i) => Math.max(0, i - 1))
      } else if (e.key === ' ' && currentItem.type === 'fib') {
        e.preventDefault()
        setRevealed((prev) => ({ ...prev, [currentItem.id]: true }))
      } else if (
        currentItem.type === 'tf' &&
        (e.key.toLowerCase() === 't' || e.key.toLowerCase() === 'f')
      ) {
        const opt = e.key.toLowerCase() === 't' ? 'True' : 'False'
        setTfChoice((prev) => ({ ...prev, [currentItem.id]: opt }))
        setRevealed((prev) => ({ ...prev, [currentItem.id]: true }))
        markProgress(
          currentItem.id,
          opt === currentItem.answer ? 'mastered' : 'review',
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [viewMode, currentItem, items.length, markProgress])

  const handleResetChapter = () => {
    if (!activeChapter) return
    const ids = new Set(activeChapter.items.map((i) => i.id))
    setRevealed((prev) => {
      const next = { ...prev }
      for (const id of ids) delete next[id]
      return next
    })
    setTfChoice((prev) => {
      const next = { ...prev }
      for (const id of ids) delete next[id]
      return next
    })
    setProgress((prev) => {
      const next = { ...prev }
      for (const id of ids) delete next[id]
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
    setCardIndex(0)
  }

  const renderCard = (item: BioHackItem, idx: number) => {
    const isRevealed = Boolean(revealed[item.id])
    const chosen = tfChoice[item.id]
    const status = progress[item.id]

    return (
      <div
        key={item.id}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Q{idx + 1}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                item.type === 'tf'
                  ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300'
                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
              }`}
            >
              {item.type === 'tf' ? 'True / False' : 'Fill in the Blanks'}
            </span>
          </div>

          {status === 'mastered' ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Mastered
            </span>
          ) : status === 'review' ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Needs Revision
            </span>
          ) : null}
        </div>

        <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100 sm:text-base">
          {item.type === 'fib'
            ? renderPromptWithBlanks(item.prompt, item.answer, isRevealed)
            : item.prompt}
        </p>

        {item.type === 'tf' ? (
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {(['True', 'False'] as const).map((opt) => {
              const isSelected = chosen === opt
              const isCorrect = item.answer === opt
              let btnStyle =
                'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              if (chosen) {
                if (isCorrect) {
                  btnStyle =
                    'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                } else if (isSelected) {
                  btnStyle =
                    'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setTfChoice((prev) => ({ ...prev, [item.id]: opt }))
                    setRevealed((prev) => ({ ...prev, [item.id]: true }))
                    markProgress(
                      item.id,
                      opt === item.answer ? 'mastered' : 'review',
                    )
                  }}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${btnStyle}`}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="mt-4">
            {!isRevealed ? (
              <button
                type="button"
                onClick={() =>
                  setRevealed((prev) => ({ ...prev, [item.id]: true }))
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Reveal Answer
              </button>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
                  Answer: {item.answer}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => markProgress(item.id, 'mastered')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Got it
                  </button>
                  <button
                    type="button"
                    onClick={() => markProgress(item.id, 'review')}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-200 dark:bg-rose-950/50 dark:text-rose-300"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Revise Again
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {isRevealed && item.explanation && (
          <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
            <span className="font-semibold">NCERT Note:</span>{' '}
            {item.explanation}
          </p>
        )}
      </div>
    )
  }

  return (
    <AppShell
      title="Bio Hack — NCERT Active Recall"
      subtitle="Line-by-line NCERT True/False & Fill-in-the-Blanks for 340+ Biology"
    >
      <div className="mx-auto max-w-5xl space-y-5">
        {/* Top Filters + View Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', '11', '12'] as const).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => {
                  setClassFilter(cls)
                  setCardIndex(0)
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  classFilter === cls
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {cls === 'All' ? 'All Classes' : `Class ${cls}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'All', label: 'All Types' },
                { id: 'tf', label: 'True / False' },
                { id: 'fib', label: 'Fill in the Blanks' },
                { id: 'review', label: 'Needs Revision' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTypeFilter(t.id)
                  setCardIndex(0)
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  typeFilter === t.id
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}

            <div className="ml-1 flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  viewMode === 'focus'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
                title="Focus Card Mode"
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Focus
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  viewMode === 'list'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
                title="List Mode"
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                List
              </button>
            </div>
          </div>
        </div>

        {/* Chapter Pills with Progress */}
        <div className="flex flex-wrap gap-2">
          {chapters.map((ch) => {
            const isActive = activeChapter?.slug === ch.slug
            const chMastered = ch.items.filter(
              (i) => progress[i.id] === 'mastered',
            ).length
            return (
              <button
                key={ch.slug}
                type="button"
                onClick={() => {
                  setSelectedSlug(ch.slug)
                  setCardIndex(0)
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                  isActive
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {ch.classLevel}th
                </span>
                <span>{ch.title}</span>
                <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {chMastered}/{ch.items.length}
                </span>
              </button>
            )
          })}
        </div>

        {/* Active Chapter Header */}
        {activeChapter && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Class {activeChapter.classLevel} · {activeChapter.unit}
                </span>
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                {activeChapter.title}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {masteredCount} / {activeChapter.items.length} Mastered
              </span>
              <button
                type="button"
                onClick={handleResetChapter}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Content Area */}
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No questions match this filter in {activeChapter?.title}.
          </div>
        ) : viewMode === 'focus' && currentItem ? (
          <div className="space-y-4">
            {/* Progress bar */}
            <div className="flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${Math.round(((safeIndex + 1) / items.length) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {safeIndex + 1} / {items.length}
              </span>
            </div>

            {renderCard(currentItem, safeIndex)}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <span className="hidden text-[11px] text-slate-400 sm:inline">
                Shortcuts: T / F · Space (Reveal) · ← / → (Navigate)
              </span>
              <button
                type="button"
                disabled={safeIndex >= items.length - 1}
                onClick={() =>
                  setCardIndex((i) => Math.min(items.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, idx) => renderCard(item, idx))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
