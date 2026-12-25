import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Bookmark,
  Check,
  Layers,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { MistakeNotebookCard } from '../components/student/MistakeNotebookCard'
import { WeakChapterQuizCard } from '../components/student/WeakChapterQuizCard'
import { AiStudyToolsWidget } from '../components/toolkit/AiStudyToolsWidget'
import { NeetRevisionHub } from '../components/toolkit/NeetRevisionHub'
import { PlannerHabitsWidget } from '../components/toolkit/PlannerHabitsWidget'
import { useAuth } from '../context/AuthContext'
import { NCERT_QUESTION_BANK, type NcertMcq } from '../data/ncertQuestions'
import { loadQuestionsByIds } from '../data/pyqs/lazyCatalog'
import { NEET_SYLLABUS } from '../data/neetSyllabus'
import {
  FLASHCARDS_DATA,
  FORMULA_MNEMONICS,
} from '../data/revisionMockData'
import {
  awardXp,
  getBookmarkedIds,
  getMistakeBank,
  removeMistake,
  toggleBookmarkId,
  type MistakeItem,
} from '../services/localStore'
import { playCorrectSound, playWrongSound } from '../services/soundFx'
import {
  createRevisionItem,
  deleteRevisionItem,
  fetchRevisionItems,
  markRevisionReviewed,
} from '../services/studyService'
import type { NeetSubject, RevisionItem } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function RevisionCentrePage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<
    'flashcards' | 'sheets' | 'mistakes' | 'bookmarks' | 'queue'
  >('flashcards')
  const [cardSubject, setCardSubject] = useState<'All' | NeetSubject>('All')
  const [cardClass, setCardClass] = useState<'All' | '11' | '12'>('All')
  const [cardChapter, setCardChapter] = useState<string>('All')
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [sheetFilter, setSheetFilter] = useState<'All' | NeetSubject>('All')
  const [bookmarkIds, setBookmarkIds] = useState<string[]>(() => getBookmarkedIds())
  const [lazyBookmarkedQuestions, setLazyBookmarkedQuestions] = useState<NcertMcq[]>([])
  const [loadingBookmarks, setLoadingBookmarks] = useState(false)
  const [mistakes, setMistakes] = useState<MistakeItem[]>(() => getMistakeBank())
  const [mistakeQuizMode, setMistakeQuizMode] = useState(false)
  const [mistakeQuizPick, setMistakeQuizPick] = useState<number | null>(null)

  const [items, setItems] = useState<RevisionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [subject, setSubject] = useState<NeetSubject>('Biology')
  const [topic, setTopic] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) {
      return
    }
    let active = true
    fetchRevisionItems(user.id)
      .then((rows) => {
        if (active) setItems(rows)
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load revisions.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || topic.trim().length < 2) return
    setError(null)
    setSaving(true)
    try {
      const created = await createRevisionItem(user.id, subject, topic)
      setItems((prev) => [created, ...prev])
      setTopic('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add topic.')
    } finally {
      setSaving(false)
    }
  }

  const handleReview = async (item: RevisionItem) => {
    try {
      const updated = await markRevisionReviewed(item)
      setItems((prev) => prev.map((r) => (r.id === item.id ? updated : r)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update review.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteRevisionItem(id)
      setItems((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete topic.')
    }
  }

  const flashcardChapterOptions = NEET_SYLLABUS.filter(
    (item) =>
      (cardSubject === 'All' || item.subject === cardSubject) &&
      (cardClass === 'All' || item.classLevel === cardClass),
  ).map((item) => ({
    ...item,
    hasData: FLASHCARDS_DATA.some(
      (fc) => fc.subject === item.subject && fc.chapter === item.chapter,
    ),
  }))

  const filteredCards = FLASHCARDS_DATA.filter(
    (fc) =>
      (cardSubject === 'All' || fc.subject === cardSubject) &&
      (cardChapter === 'All' || fc.chapter === cardChapter),
  )

  useEffect(() => {
    if (tab !== 'bookmarks' || bookmarkIds.length === 0) return
    let active = true
    void Promise.resolve().then(() => {
      if (active) setLoadingBookmarks(true)
    })
    loadQuestionsByIds(bookmarkIds)
      .then((rows) => {
        if (active) setLazyBookmarkedQuestions(rows)
      })
      .finally(() => {
        if (active) setLoadingBookmarks(false)
      })
    return () => {
      active = false
    }
  }, [tab, bookmarkIds])

  const safeCardIndex =
    filteredCards.length > 0 ? cardIndex % filteredCards.length : 0
  const activeCard = filteredCards[safeCardIndex]
  const bookmarkedQuestions = (() => {
    const base = NCERT_QUESTION_BANK.filter((q) => bookmarkIds.includes(q.id))
    const seen = new Set(base.map((q) => q.id))
    return [
      ...base,
      ...lazyBookmarkedQuestions.filter(
        (q) => bookmarkIds.includes(q.id) && !seen.has(q.id),
      ),
    ]
  })()
  const filteredSheets = FORMULA_MNEMONICS.filter(
    (s) => sheetFilter === 'All' || s.subject === sheetFilter,
  )
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  return (
    <AppShell
      title="Revision Tools"
      subtitle="Interactive NCERT flashcards, formula/mnemonic sheets, bookmarks & spaced repetition"
    >
      <WeakChapterQuizCard />
      <MistakeNotebookCard />
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { key: 'flashcards', label: 'Flashcards', icon: Layers },
            { key: 'sheets', label: 'Formulas & Mnemonics', icon: Sparkles },
            {
              key: 'mistakes',
              label: `Mistake Bank (${mistakes.length})`,
              icon: AlertTriangle,
            },
            {
              key: 'bookmarks',
              label: `Bookmarks (${bookmarkIds.length})`,
              icon: Bookmark,
            },
            { key: 'queue', label: 'Spaced Queue', icon: RotateCcw },
          ] as const
        ).map((item) => {
          const Icon = item.icon
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#087F70] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {tab === 'flashcards' && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', ...SUBJECTS] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => {
                  setCardSubject(subj)
                  setCardChapter('All')
                  setCardIndex(0)
                  setFlipped(false)
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium ${
                  cardSubject === subj
                    ? 'bg-[#087F70] text-white dark:bg-[#087F70]'
                    : 'bg-white text-slate-600 dark:bg-[#19221E] dark:text-slate-300'
                }`}
              >
                {subj}
              </button>
            ))}

            <select
              aria-label="Filter flashcards by class"
              value={cardClass}
              onChange={(e) => {
                setCardClass(e.target.value as 'All' | '11' | '12')
                setCardChapter('All')
                setCardIndex(0)
                setFlipped(false)
              }}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
            >
              <option value="All">All Classes</option>
              <option value="11">Class 11</option>
              <option value="12">Class 12</option>
            </select>

            <select
              aria-label="Filter flashcards by chapter"
              value={cardChapter}
              onChange={(e) => {
                setCardChapter(e.target.value)
                setCardIndex(0)
                setFlipped(false)
              }}
              className="max-w-[230px] rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
            >
              <option value="All">All Available Chapters</option>
              {flashcardChapterOptions.map((ch) => (
                <option
                  key={`${ch.subject}-${ch.chapter}`}
                  value={ch.chapter}
                  disabled={!ch.hasData}
                >
                  {ch.hasData
                    ? `${ch.chapter} (Class ${ch.classLevel})`
                    : `${ch.chapter} (Coming soon)`}
                </option>
              ))}
            </select>
          </div>

          {!activeCard ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white/95 p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-sm font-semibold">
                Flashcards for this chapter are coming soon
              </p>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="flex min-h-[240px] w-full cursor-pointer flex-col justify-between rounded-xl border border-slate-200/80 bg-white/95 p-7 text-left transition-colors hover:border-[#087F70]/40 dark:border-slate-800 dark:bg-[#19221E]"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
                    {activeCard.subject} · {activeCard.chapter}
                  </span>
                  <span className="text-xs text-slate-400">
                    {flipped ? 'Answer' : 'Tap to flip'}
                  </span>
                </div>

                <p className="my-6 text-lg font-medium leading-relaxed">
                  {flipped ? activeCard.back : activeCard.front}
                </p>

                <span className="text-xs text-slate-400">
                  Card {safeCardIndex + 1} of {filteredCards.length}
                </span>
              </button>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false)
                    setCardIndex(
                      (i) =>
                        (i - 1 + filteredCards.length) % filteredCards.length,
                    )
                  }}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#19221E]"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false)
                    setCardIndex((i) => (i + 1) % filteredCards.length)
                  }}
                  className="cursor-pointer rounded-full bg-[#087F70] px-5 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
                >
                  Next Card
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'sheets' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['All', ...SUBJECTS] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSheetFilter(subj)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium ${
                  sheetFilter === subj
                    ? 'bg-[#087F70] text-white dark:bg-[#087F70]'
                    : 'bg-white text-slate-600 dark:bg-[#19221E] dark:text-slate-300'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredSheets.map((sheet) => (
              <article
                key={sheet.id}
                className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#D9F0E8] px-2.5 py-0.5 text-xs font-semibold text-[#087F70] dark:text-violet-300">
                    {sheet.subject} · {sheet.type}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {sheet.ncertRef}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold">{sheet.title}</h3>
                <p className="mt-2 rounded-xl bg-slate-100 p-3 font-mono text-xs leading-relaxed text-slate-800 dark:bg-[#222D27] dark:text-teal-300">
                  {sheet.content}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'bookmarks' && (
        <div className="space-y-3">
          {loadingBookmarks ? (
            <div className="flex items-center justify-center py-10 text-sm text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Loading bookmarked PYQs...
            </div>
          ) : bookmarkedQuestions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E3E9E5] bg-white p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
              <Bookmark
                className="mx-auto h-7 w-7 text-amber-500"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold">
                No bookmarked PYQs yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Tap the bookmark icon on any question in NCERT Practice to save
                it here for quick revision.
              </p>
            </div>
          ) : (
            bookmarkedQuestions.map((q) => (
              <article
                key={q.id}
                className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                    {q.subject} · NEET {q.year} · {q.chapter}
                  </p>
                  <button
                    type="button"
                    onClick={() => setBookmarkIds(toggleBookmarkId(q.id))}
                    className="cursor-pointer rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
                  >
                    Remove Bookmark
                  </button>
                </div>
                <p className="mt-2 text-sm font-medium">{q.question}</p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Answer:{' '}
                  <strong>
                    {q.correctIndex !== null
                      ? q.options[q.correctIndex]
                      : 'Dropped / Multiple correct'}
                  </strong>{' '}
                  — {q.explanation}
                </p>
              </article>
            ))
          )}
        </div>
      )}

      {tab === 'mistakes' && (
        <div className="space-y-4">
          {mistakes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E3E9E5] bg-white p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No mistakes saved yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Any wrong PYQs from NCERT Practice are automatically added here for quick revision.
              </p>
              <Link
                to="/ncert-practice"
                className="mt-4 inline-flex rounded-full bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
              >
                Practice PYQs →
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E3E9E5] bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#19221E]">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>{mistakes.length}</strong> saved mistake{mistakes.length === 1 ? '' : 's'} — answer correctly in Quiz Mode to clear &amp; earn +10 XP!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMistakeQuizMode((v) => !v)
                    setMistakeQuizPick(null)
                  }}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    mistakeQuizMode
                      ? 'bg-[#087F70] text-white dark:bg-[#087F70]'
                      : 'bg-[#087F70] text-white hover:bg-[#06695C]'
                  }`}
                >
                  {mistakeQuizMode ? 'Show All Cards' : 'Quiz My Mistakes'}
                </button>
              </div>

              {mistakeQuizMode && mistakes[0] ? (
                <article className="mx-auto max-w-2xl rounded-xl border border-[#E3E9E5] bg-white p-6 dark:border-slate-800 dark:bg-[#19221E]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                      {mistakes[0].subject} · {mistakes[0].chapter} · NEET {mistakes[0].year}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {mistakes.length} remaining
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold leading-relaxed text-slate-900 dark:text-white">
                    {mistakes[0].question}
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {mistakes[0].options.map((opt, idx) => {
                      const picked = mistakeQuizPick === idx
                      const isCorrect = mistakes[0].correctIndex === idx
                      const revealed = mistakeQuizPick !== null
                      let style =
                        'border-slate-200 bg-slate-50 hover:border-teal-500 dark:border-slate-700 dark:bg-[#222D27]'
                      if (revealed) {
                        if (isCorrect) {
                          style =
                            'border-teal-500 bg-teal-500/15 text-teal-900 dark:text-teal-200'
                        } else if (picked && !isCorrect) {
                          style =
                            'border-red-500 bg-red-500/15 text-red-900 dark:text-red-200'
                        }
                      }
                      return (
                        <button
                          key={`${mistakes[0].id}-${idx}`}
                          type="button"
                          disabled={revealed}
                          onClick={() => {
                            setMistakeQuizPick(idx)
                            if (idx === mistakes[0].correctIndex) {
                              playCorrectSound()
                              awardXp(10)
                            } else {
                              playWrongSound()
                            }
                          }}
                          className={`cursor-pointer rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${style}`}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                  {mistakeQuizPick !== null && (
                    <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-[#222D27]">
                      <p className="font-semibold text-teal-600 dark:text-teal-400">
                        {mistakeQuizPick === mistakes[0].correctIndex
                          ? 'Correct! +10 XP earned · Ready to clear this mistake.'
                          : `Review NCERT (${mistakes[0].ncertRef}):`}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300">
                        {mistakes[0].explanation}
                      </p>
                      <div className="flex justify-end gap-2">
                        {mistakeQuizPick === mistakes[0].correctIndex ? (
                          <button
                            type="button"
                            onClick={() => {
                              setMistakes(removeMistake(mistakes[0].id))
                              setMistakeQuizPick(null)
                            }}
                            className="cursor-pointer rounded-full bg-[#087F70] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C]"
                          >
                            Clear &amp; Next →
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setMistakeQuizPick(null)}
                            className="cursor-pointer rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950"
                          >
                            Try Again
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {mistakes.map((m) => (
                <article
                  key={m.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 font-semibold text-red-700 dark:text-red-300">
                        {m.subject} · {m.chapter} · NEET {m.year}
                      </span>
                      <button
                        type="button"
                        onClick={() => setMistakes(removeMistake(m.id))}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#087F70]/10 px-2.5 py-1 font-semibold text-teal-700 hover:bg-[#087F70]/20 dark:text-teal-300"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Revised</span>
                      </button>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                      {m.question}
                    </h3>
                    <div className="mt-3 space-y-1.5 text-xs">
                      <p className="rounded-lg bg-red-500/10 px-3 py-2 text-red-800 dark:text-red-200">
                        <strong>Your pick:</strong> {m.options[m.selectedIndex] ?? '—'}
                      </p>
                      <p className="rounded-lg bg-teal-500/10 px-3 py-2 text-teal-800 dark:text-teal-200">
                        <strong>Correct:</strong> {m.options[m.correctIndex]}
                      </p>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <strong className="text-teal-600 dark:text-teal-400">
                        {m.ncertRef}:
                      </strong>{' '}
                      {m.explanation}
                    </p>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Link
                      to={`/ncert-practice?subject=${encodeURIComponent(m.subject)}&chapter=${encodeURIComponent(m.chapter)}`}
                      className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
                    >
                      Re-practice Chapter →
                    </Link>
                  </div>
                </article>
              ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'queue' && (
        <div>
          <form
            onSubmit={handleAdd}
            className="flex flex-col gap-3 rounded-xl border border-[#E3E9E5] bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#19221E]"
          >
            <select
              aria-label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as NeetSubject)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-[#222D27]"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Add topic for spaced revision"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-[#222D27]"
            />
            <button
              type="submit"
              disabled={saving || topic.trim().length < 2 || !user}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#087F70] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#06695C] disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Add Topic</span>
            </button>
          </form>

          <div className="mt-5">
            {loading ? (
              <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Loading revision queue...
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E3E9E5] bg-white p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
                <p className="text-sm font-semibold">
                  {user
                    ? 'Your spaced-repetition queue is empty'
                    : 'Log in to sync your personal spaced-repetition queue'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => {
                  const due = item.next_review_date <= today
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#D9F0E8] px-2.5 py-0.5 text-xs font-medium text-[#087F70] dark:text-violet-300">
                            {item.subject}
                          </span>
                          <span className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">
                            {due ? 'Due now' : item.next_review_date}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-semibold">
                          {item.topic}
                        </h3>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleReview(item)}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#087F70] px-3 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reviewed</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="cursor-pointer rounded-xl border border-slate-200 p-2 text-slate-400 hover:text-red-500 dark:border-slate-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Relocated Revision Vault, Quick Flashcard Generator, Audio & Warmup */}
      <section className="mt-8 space-y-5 border-t border-[#E3E9E5] pt-6 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-[#171B1A] dark:text-white">
          Mnemonic Vault, Flashcard Generator, Audio Summary &amp; Warmup
        </h2>
        <NeetRevisionHub />
        <AiStudyToolsWidget />
        <PlannerHabitsWidget />
      </section>
    </AppShell>
  )
}
