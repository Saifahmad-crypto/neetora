import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { recordDailyActivity } from '../services/dailyActivityLog'
import { syncStudyStatsToSupabase } from '../services/studySyncService'
import { showToast } from '../components/ui/Toast'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutGrid,
  List,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { AudioRevisionBar } from '../components/student/AudioRevisionBar'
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
  const { user } = useAuth()
  const [classFilter, setClassFilter] = useState<'All' | '11' | '12'>('All')
  const [typeFilter, setTypeFilter] = useState<FilterType>('All')
  const [viewMode, setViewMode] = useState<'focus' | 'list'>('focus')
  const [cardIndex, setCardIndex] = useState(0)
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [tfChoice, setTfChoice] = useState<Record<string, 'True' | 'False'>>(
    {},
  )
  const [fibInput, setFibInput] = useState<Record<string, string>>({})
  const [fibChecked, setFibChecked] = useState<
    Record<string, 'correct' | 'wrong'>
  >({})
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress())
  const [chapterSearch, setChapterSearch] = useState('')
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [shuffleSeed, setShuffleSeed] = useState(0)
  const touchStartX = useRef<number | null>(null)

  const chapters = useMemo(
    () =>
      BIOHACK_CHAPTERS.filter((c) => {
        if (classFilter !== 'All' && c.classLevel !== classFilter) return false
        const q = chapterSearch.trim().toLowerCase()
        if (!q) return true
        return c.title.toLowerCase().includes(q)
      }),
    [classFilter, chapterSearch],
  )

  const activeChapter = useMemo(
    () =>
      selectedSlug
        ? chapters.find((c) => c.slug === selectedSlug) ?? null
        : null,
    [chapters, selectedSlug],
  )

  const items = useMemo(() => {
    if (!activeChapter) return []
    const filtered = activeChapter.items.filter((item) => {
      if (typeFilter === 'All') return true
      if (typeFilter === 'review') return progress[item.id] === 'review'
      return item.type === typeFilter
    })
    if (shuffleSeed === 0) return filtered
    return [...filtered].sort(
      (a, b) =>
        ((a.id.charCodeAt(0) + shuffleSeed) % 17) -
        ((b.id.charCodeAt(0) + shuffleSeed) % 17),
    )
  }, [activeChapter, typeFilter, progress, shuffleSeed])

  const safeIndex = items.length > 0 ? Math.min(cardIndex, items.length - 1) : 0
  const currentItem: BioHackItem | undefined = items[safeIndex]

  const masteredCount = useMemo(
    () =>
      (activeChapter?.items ?? []).filter(
        (i) => progress[i.id] === 'mastered',
      ).length,
    [activeChapter, progress],
  )

  useEffect(() => {
    if (!user?.id) return
    const totalMastered = Object.values(progress).filter((v) => v === 'mastered').length
    syncStudyStatsToSupabase(user.id, { biohack_mastered: totalMastered })
  }, [user?.id, progress])

  const markProgress = useCallback(
    (id: string, status: 'mastered' | 'review') => {
      setProgress((prev) => {
        const next = { ...prev, [id]: status }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
          recordDailyActivity(1)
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
        recordDailyActivity(1)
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
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition dark:border-slate-800 dark:bg-[#19221E]"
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
                'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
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
          <div className="mt-4 space-y-3">
            {!isRevealed ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const typed = (fibInput[item.id] ?? '').trim().toLowerCase()
                  const expected = item.answer.trim().toLowerCase()
                  const isMatch =
                    typed.length > 0 &&
                    (typed === expected ||
                      expected
                        .split(/[,/]/)
                        .some((part) => part.trim() === typed))
                  setFibChecked((prev) => ({
                    ...prev,
                    [item.id]: isMatch ? 'correct' : 'wrong',
                  }))
                  setRevealed((prev) => ({ ...prev, [item.id]: true }))
                  if (typed.length > 0) {
                    markProgress(item.id, isMatch ? 'mastered' : 'review')
                  }
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={fibInput[item.id] ?? ''}
                  onChange={(e) =>
                    setFibInput((prev) => ({
                      ...prev,
                      [item.id]: e.target.value,
                    }))
                  }
                  placeholder="Type your answer..."
                  className="min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Check
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRevealed((prev) => ({ ...prev, [item.id]: true }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Reveal
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                {fibChecked[item.id] && (fibInput[item.id] ?? '').trim() && (
                  <div
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                      fibChecked[item.id] === 'correct'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                    }`}
                  >
                    {fibChecked[item.id] === 'correct'
                      ? 'Correct!'
                      : `Your answer: "${fibInput[item.id]}"`}
                  </div>
                )}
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
      <div className="mx-auto max-w-4xl space-y-4">
        {!activeChapter ? (
          <>
            {/* Chapter Directory Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
              <div className="flex flex-wrap items-center gap-2">
                {(['All', '11', '12'] as const).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassFilter(cls)}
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
              <input
                type="search"
                value={chapterSearch}
                onChange={(e) => {
                  const val = e.target.value
                  setChapterSearch(val)
                  const num = Number(val.trim())
                  if (Number.isInteger(num) && num >= 1 && num <= BIOHACK_CHAPTERS.length) {
                    setSelectedSlug(BIOHACK_CHAPTERS[num - 1].slug)
                    setCardIndex(0)
                  }
                }}
                placeholder="Search chapter or # (1-32)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-emerald-600 sm:w-56 dark:border-slate-700 dark:bg-slate-800"
              />
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {chapters.length} Chapters · Select a chapter to start
              </span>
            </div>

            {/* Chapter Cards Grid */}
            <div className="grid gap-3 sm:grid-cols-2">
              {chapters.map((ch) => {
                const chMastered = ch.items.filter(
                  (i) => progress[i.id] === 'mastered',
                ).length
                const pct = Math.round((chMastered / ch.items.length) * 100)
                return (
                  <button
                    key={ch.slug}
                    type="button"
                    onClick={() => {
                      setSelectedSlug(ch.slug)
                      setCardIndex(0)
                    }}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-[#19221E] dark:hover:border-emerald-700"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          Class {ch.classLevel}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {ch.items.length} Questions
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                        {ch.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">
                        {ch.unit}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {chMastered}/{ch.items.length}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <>
            {/* Compact Single-Bar Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSlug(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Chapters
                </button>

                <span className="text-xs font-bold text-slate-900 dark:text-white sm:text-sm">
                  {activeChapter.title}
                </span>

                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {masteredCount}/{activeChapter.items.length}
                </span>
              </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Filter question type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as FilterType)
                setCardIndex(0)
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">All Types</option>
              <option value="tf">True / False</option>
              <option value="fib">Fill in the Blanks</option>
              <option value="review">Needs Revision</option>
            </select>

            <div className="flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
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

            <button
              type="button"
              onClick={handleResetChapter}
              title="Reset chapter progress"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-400">
            No questions match this filter in {activeChapter?.title}.
          </div>
        ) : viewMode === 'focus' && currentItem ? (
          <div
            className={`space-y-4 ${fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg' : 'text-base'}`}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return
              const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current
              touchStartX.current = null
              if (dx < -50) setCardIndex((i: number) => Math.min(items.length - 1, i + 1))
              else if (dx > 50) setCardIndex((i: number) => Math.max(0, i - 1))
            }}
          >
            {/* Hands-Free Audio Revision Mode */}
            <AudioRevisionBar
              cards={items.map((it) => ({
                id: it.id,
                prompt: it.prompt,
                answer: it.answer,
              }))}
              currentIndex={safeIndex}
              onJumpToIndex={(idx) => setCardIndex(idx)}
            />

            {/* Progress bar + Font Size + Copy */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${Math.round(((safeIndex + 1) / items.length) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex items-center gap-1">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontSize(sz)}
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      fontSize === sz
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setShuffleSeed((s) => s + 1)
                    setCardIndex(0)
                    showToast('Questions shuffled!')
                  }}
                  className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  Shuffle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `Q: ${currentItem.prompt}\nAns: ${currentItem.answer}`,
                    )
                    showToast('Question copied!')
                  }}
                  className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  Copy
                </button>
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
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
          </>
        )}
      </div>
    </AppShell>
  )
}
