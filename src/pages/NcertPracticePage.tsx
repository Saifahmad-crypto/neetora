import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { type NcertMcq } from '../data/ncertQuestions'
import { NEET_SYLLABUS } from '../data/neetSyllabus'
import { BIOLOGY_CHAPTER_CATALOG } from '../data/pyqs/biology'
import { CHEMISTRY_CHAPTER_CATALOG } from '../data/pyqs/chemistry'
import { PHYSICS_CHAPTER_CATALOG } from '../data/pyqs/physics'
import {
  checkInDailyStreak,
  getBookmarkedIds,
  saveLocalAttempt,
  toggleBookmarkId,
} from '../services/localStore'
import { logStudySession, savePracticeAttempt } from '../services/studyService'
import type { NeetSubject } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Biology', 'Physics', 'Chemistry']
const YEARS = ['All', '2025', '2024', '2023', '2022', '2021', '2020', '2019'] as const

export function NcertPracticePage() {
  const { user } = useAuth()
  const [selectedSubject, setSelectedSubject] = useState<NeetSubject>('Biology')
  const [selectedClass, setSelectedClass] = useState<'All' | '11' | '12'>('All')
  const [selectedChapter, setSelectedChapter] = useState<string>('All')
  const [selectedYear, setSelectedYear] = useState<string>('All')
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false)
  const [bookmarks, setBookmarks] = useState<string[]>(() => getBookmarkedIds())

  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [secondsSpent, setSecondsSpent] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedBanner, setSavedBanner] = useState(false)

  const showChapterDirectory =
    selectedChapter === 'All' && selectedYear === 'All' && !bookmarkedOnly

  useEffect(() => {
    if (submitted || showChapterDirectory) return
    const timer = window.setInterval(() => {
      setSecondsSpent((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [submitted, showChapterDirectory])

  const biologyQuestions = useMemo<NcertMcq[]>(
    () =>
      BIOLOGY_CHAPTER_CATALOG.flatMap((entry) =>
        entry.items.map((item) => ({
          id: item.id,
          subject: 'Biology' as const,
          classLevel: item.class,
          chapter: item.chapter,
          year: item.year,
          ncertRef: item.ncertRef,
          question: item.question,
          options: item.options,
          correctIndex: item.correctIndex,
          explanation: item.ncertExplanation,
        })),
      ),
    [],
  )

  const physicsQuestions = useMemo<NcertMcq[]>(
    () =>
      PHYSICS_CHAPTER_CATALOG.flatMap((entry) =>
        entry.items.map((item) => ({
          id: item.id,
          subject: 'Physics' as const,
          classLevel: item.class,
          chapter: item.chapter,
          year: item.year,
          ncertRef: item.ncertRef,
          question: item.question,
          options: item.options,
          correctIndex: item.correctIndex,
          explanation: item.ncertExplanation,
        })),
      ),
    [],
  )

  const chemistryQuestions = useMemo<NcertMcq[]>(
    () =>
      CHEMISTRY_CHAPTER_CATALOG.flatMap((entry) =>
        entry.items.map((item) => ({
          id: item.id,
          subject: 'Chemistry' as const,
          classLevel: item.class,
          chapter: item.chapter,
          year: item.year,
          ncertRef: item.ncertRef,
          question: item.question,
          options: item.options,
          correctIndex: item.correctIndex,
          explanation: item.ncertExplanation,
        })),
      ),
    [],
  )

  const chapters = useMemo(() => {
    const pool =
      selectedSubject === 'Biology'
        ? biologyQuestions
        : selectedSubject === 'Physics'
          ? physicsQuestions
          : chemistryQuestions

    const countByChapter = new Map<string, number>()
    for (const q of pool) {
      countByChapter.set(q.chapter, (countByChapter.get(q.chapter) ?? 0) + 1)
    }

    return NEET_SYLLABUS.filter(
      (item) =>
        item.subject === selectedSubject &&
        (selectedClass === 'All' || item.classLevel === selectedClass),
    ).map((item) => {
      const count = countByChapter.get(item.chapter) ?? 0
      return {
        name: item.chapter,
        classLevel: item.classLevel,
        hasData: count > 0,
        count,
      }
    })
  }, [biologyQuestions, physicsQuestions, chemistryQuestions, selectedSubject, selectedClass])

  const questions = useMemo(() => {
    const pool =
      selectedSubject === 'Biology'
        ? biologyQuestions
        : selectedSubject === 'Physics'
          ? physicsQuestions
          : chemistryQuestions

    return pool.filter(
      (q) =>
        (selectedClass === 'All' || q.classLevel === selectedClass) &&
        (selectedChapter === 'All' || q.chapter === selectedChapter) &&
        (selectedYear === 'All' || String(q.year) === selectedYear) &&
        (!bookmarkedOnly || bookmarks.includes(q.id)),
    )
  }, [
    biologyQuestions,
    physicsQuestions,
    chemistryQuestions,
    selectedSubject,
    selectedClass,
    selectedChapter,
    selectedYear,
    bookmarkedOnly,
    bookmarks,
  ])

  const handleToggleBookmark = (id: string) => {
    setBookmarks(toggleBookmarkId(id))
  }

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  const handleSubmit = async () => {
    if (questions.length === 0) return
    setError(null)

    let correct = 0
    let wrong = 0
    for (const q of questions) {
      const pick = answers[q.id]
      if (pick === undefined) continue
      if (pick === q.correctIndex) correct += 1
      else wrong += 1
    }
    const score = correct * 4 - wrong
    const chapterLabel =
      selectedChapter === 'All' ? `${selectedSubject} PYQs` : selectedChapter

    // Always persist locally for offline analytics & daily streak
    saveLocalAttempt({
      id: `loc-${Date.now()}`,
      subject: selectedSubject,
      chapter: chapterLabel,
      totalQuestions: questions.length,
      correct,
      wrong,
      score,
      secondsSpent: Math.max(1, secondsSpent),
      createdAt: new Date().toISOString(),
    })
    checkInDailyStreak()

    if (!user) {
      setSubmitted(true)
      return
    }

    setSaving(true)
    try {
      await Promise.all([
        savePracticeAttempt(user.id, {
          subject: selectedSubject,
          chapter: chapterLabel,
          total_questions: questions.length,
          correct_count: correct,
          wrong_count: wrong,
          score,
        }),
        logStudySession(user.id, {
          subject: selectedSubject,
          topic: chapterLabel,
          duration_minutes: Math.max(1, Math.round(secondsSpent / 60)),
          questions_solved: correct + wrong,
          session_date: new Date().toISOString().slice(0, 10),
        }),
      ])
      setSubmitted(true)
      setSavedBanner(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save practice attempt.',
      )
      setSubmitted(true)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = (
    nextSubject?: NeetSubject,
    nextClass?: 'All' | '11' | '12',
    nextChapter?: string,
    nextYear?: string,
  ) => {
    if (nextSubject) {
      setSelectedSubject(nextSubject)
      setSelectedChapter('All')
    }
    if (nextClass) {
      setSelectedClass(nextClass)
      setSelectedChapter('All')
    }
    if (nextChapter) setSelectedChapter(nextChapter)
    if (nextYear) setSelectedYear(nextYear)
    setAnswers({})
    setSubmitted(false)
    setSecondsSpent(0)
    setSavedBanner(false)
    setError(null)
  }

  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length
  const wrongCount = questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex,
  ).length
  const score = correctCount * 4 - wrongCount

  return (
    <AppShell
      title="Chapter-wise PYQs & NCERT Practice"
      subtitle="Filter by subject, class, chapter & NEET year · +4 / -1 marking"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => handleReset(subj)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                selectedSubject === subj
                  ? 'bg-[#111111] text-white dark:bg-violet-600'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-300'
              }`}
            >
              {subj}
            </button>
          ))}

          <select
            aria-label="Filter by class"
            value={selectedClass}
            onChange={(e) =>
              handleReset(undefined, e.target.value as 'All' | '11' | '12')
            }
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-200"
          >
            <option value="All">All Classes</option>
            <option value="11">Class 11</option>
            <option value="12">Class 12</option>
          </select>

          <select
            aria-label="Filter by chapter"
            value={selectedChapter}
            onChange={(e) => handleReset(undefined, undefined, e.target.value)}
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-200"
          >
            <option value="All">All Chapters (Select to Practice)</option>
            {chapters.map((ch) => (
              <option key={ch.name} value={ch.name} disabled={!ch.hasData}>
                {ch.hasData ? `${ch.name} (${ch.count})` : `${ch.name} (Coming soon)`}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by NEET year"
            value={selectedYear}
            onChange={(e) =>
              handleReset(undefined, undefined, undefined, e.target.value)
            }
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-200"
          >
            {YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr === 'All' ? 'All Years' : `NEET ${yr}`}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((b) => !b)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium ${
              bookmarkedOnly
                ? 'bg-amber-500 text-slate-950'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-300'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Saved ({bookmarks.length})</span>
          </button>
        </div>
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

      {submitted && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/30 bg-teal-500/10 p-4 text-sm">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <span>
              Score: <strong>{score}</strong> / {questions.length * 4} (
              {correctCount} correct, {wrongCount} wrong ·{' '}
              {questions.length > 0
                ? `${Math.round(secondsSpent / Math.max(1, correctCount + wrongCount))}s/Q`
                : '0s'}
              ){savedBanner ? ' · Synced to cloud' : ' · Saved offline'}
            </span>
          </div>
        </div>
      )}

      {showChapterDirectory ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {selectedSubject} · Chapter-wise PYQs
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any chapter below to practice its NEET PYQs one chapter at a time.
              </p>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-300">
              {chapters.length} Chapters · {questions.length} PYQs
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {chapters.map((ch, idx) => (
              <button
                key={ch.name}
                type="button"
                disabled={!ch.hasData}
                onClick={() => handleReset(undefined, undefined, ch.name)}
                className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  ch.hasData
                    ? 'cursor-pointer border-slate-200 bg-white hover:border-teal-500/60 hover:shadow-sm dark:border-slate-800 dark:bg-[#0d152a] dark:hover:border-teal-500/50'
                    : 'cursor-not-allowed border-dashed border-slate-200 bg-slate-50/70 opacity-60 dark:border-slate-800 dark:bg-[#0d152a]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Class {ch.classLevel} · Ch {idx + 1}
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      ch.hasData
                        ? 'text-teal-600 dark:text-teal-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {ch.hasData ? `${ch.count} PYQs` : 'Coming soon'}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                  {ch.name}
                </p>
                {ch.hasData && (
                  <span className="mt-3 text-xs font-medium text-slate-500 group-hover:text-teal-600 dark:text-slate-400 dark:group-hover:text-teal-400">
                    Practice Chapter →
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : questions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0d152a]">
          <p className="text-sm font-semibold">
            {selectedSubject === 'Biology' && biologyQuestions.length === 0
              ? 'Biology chapter PYQs are coming soon'
              : 'No PYQs match the selected filters'}
          </p>
          {selectedSubject === 'Biology' && (
            <div className="mx-auto mt-4 grid max-w-2xl grid-cols-1 gap-2 text-left sm:grid-cols-2">
              {BIOLOGY_CHAPTER_CATALOG.map((ch) => (
                <div
                  key={ch.slug}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-[#131d38]"
                >
                  <span className="font-medium">
                    Class {ch.class} · {ch.chapter}
                  </span>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    {ch.items.length > 0 ? `${ch.items.length} Qs` : 'Coming soon'}
                  </span>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setSelectedClass('All')
              setSelectedChapter('All')
              setSelectedYear('All')
              setBookmarkedOnly(false)
            }}
            className="mt-4 cursor-pointer rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0d152a]">
            <button
              type="button"
              onClick={() => {
                setBookmarkedOnly(false)
                handleReset(undefined, undefined, 'All', 'All')
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All {selectedSubject} Chapters</span>
            </button>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {selectedChapter !== 'All' ? selectedChapter : 'Filtered PYQs'} ·{' '}
                <strong>{questions.length}</strong> Qs
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {Math.floor(secondsSpent / 60)}:
                  {String(secondsSpent % 60).padStart(2, '0')}
                </span>
              </span>
              {submitted && (
                <button
                  type="button"
                  onClick={() => handleReset()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          </div>
          {questions.map((q, index) => {
            const picked = answers[q.id]
            const isBookmarked = bookmarks.includes(q.id)
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0d152a]"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Q{index + 1} · NEET {q.year} · Class {q.classLevel} ·{' '}
                    {q.chapter}
                  </span>
                  <div className="flex items-center gap-2">
                    <span>+4 / -1</span>
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(q.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark PYQ'}
                      className={`cursor-pointer rounded-lg p-1 ${
                        isBookmarked
                          ? 'text-amber-500'
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
                <h2 className="mt-2 text-base font-medium leading-relaxed">
                  {q.question}
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, idx) => {
                    const isSelected = picked === idx
                    const isCorrect = q.correctIndex === idx

                    let style =
                      'border-slate-200 bg-slate-50 hover:border-violet-400 dark:border-slate-700 dark:bg-[#131d38]'
                    if (submitted) {
                      if (isCorrect) {
                        style =
                          'border-teal-500 bg-teal-500/15 text-teal-800 dark:text-teal-200'
                      } else if (isSelected && !isCorrect) {
                        style =
                          'border-red-500 bg-red-500/15 text-red-800 dark:text-red-200'
                      }
                    } else if (isSelected) {
                      style =
                        'border-violet-600 bg-violet-600/15 text-violet-900 dark:text-violet-200'
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelectOption(q.id, idx)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${style}`}
                      >
                        <span>{opt}</span>
                        {submitted && isCorrect && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-teal-500"
                            aria-hidden="true"
                          />
                        )}
                        {submitted && isSelected && !isCorrect && (
                          <XCircle
                            className="h-4 w-4 shrink-0 text-red-500"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                {submitted && (
                  <div className="mt-4 space-y-1 rounded-xl bg-slate-100 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-[#131d38] dark:text-slate-300">
                    <p className="font-semibold text-teal-600 dark:text-teal-400">
                      {q.ncertRef}
                    </p>
                    <p>
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {!submitted && questions.length > 0 && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={saving || Object.keys(answers).length === 0}
            onClick={handleSubmit}
            className="cursor-pointer rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white hover:bg-[#27272a] disabled:opacity-50 dark:bg-violet-600 dark:hover:bg-violet-500"
          >
            {saving ? 'Saving...' : 'Submit Practice Set'}
          </button>
        </div>
      )}
    </AppShell>
  )
}
