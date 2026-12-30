import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  Bot,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Flame,
  Layers,
  LayoutList,
  PenTool,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { HYBRIDISATION_MOLECULES } from '../data/chemistry/hybridisationData'
import { VSEPR_ENTRIES } from '../data/chemistry/vseprData'
import { AppShell } from '../components/layout/AppShell'
import { FormulaDrawer } from '../components/practice/FormulaDrawer'
import { RoughPadDrawer } from '../components/practice/RoughPadDrawer'
import { recordMistake } from '../services/mistakeNotebook'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
import { type NcertMcq } from '../data/ncertQuestions'
import { NEET_SYLLABUS } from '../data/neetSyllabus'
import {
  fetchPublishedCustomPyqs,
  submitContentReport,
} from '../services/adminService'
import {
  CHAPTER_META_INDEX,
  generateDailySprintSet,
  loadChapterQuestions,
  loadSubjectQuestions,
} from '../data/pyqs/lazyCatalog'
import {
  addMistakes,
  awardXp,
  checkInDailyStreak,
  getBookmarkedIds,
  getChapterProgressMap,
  getStreakState,
  saveLocalAttempt,
  toggleBookmarkId,
  updateChapterProgress,
  type ChapterProgress,
  type MistakeItem,
} from '../services/localStore'
import {
  isSoundEnabled,
  playComboSound,
  playCompleteSound,
  playCorrectSound,
  playWrongSound,
  setSoundEnabled,
} from '../services/soundFx'
import { downloadOrShareScoreCard } from '../services/shareCard'
import {
  notifyForestUpdated,
  recordGuestForestSolves,
} from '../services/forestService'
import { launchConfettiBurst } from '../services/confetti'
import { logStudySession, savePracticeAttempt } from '../services/studyService'
import type { NeetSubject } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Biology', 'Physics', 'Chemistry']
const YEARS = ['All', '2025', '2024', '2023', '2022', '2021', '2020', '2019'] as const

type PracticeMode = 'focus' | 'list'
type QuestionFilter = 'all' | 'unattempted' | 'wrong' | 'bookmarked'
type QuestionTypeFilter = 'all' | 'statement' | 'ar' | 'numerical'

function classifyQuestionType(q: NcertMcq): 'statement' | 'ar' | 'numerical' | 'standard' {
  if (/assertion/i.test(q.question) && /reason/i.test(q.question)) return 'ar'
  if (/statement/i.test(q.question)) return 'statement'
  if (
    (q.subject === 'Physics' || q.subject === 'Chemistry') &&
    /\d/.test(q.question) &&
    /(calculate|find|value|ratio|m\/s|mol|kg|cm|mm|nm|ev|joule|volt|ampere|ohm|atm|kelvin|hz|%)/i.test(
      q.question,
    )
  ) {
    return 'numerical'
  }
  return 'standard'
}

function QuestionSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-14 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/60" />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-6 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-6 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-12 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/80"
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function NcertPracticePage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialSubject = ((): NeetSubject => {
    const s = searchParams.get('subject')
    return s === 'Biology' || s === 'Physics' || s === 'Chemistry' ? s : 'Biology'
  })()
  const initialChapter = searchParams.get('chapter') || 'All'

  const [selectedSubject, setSelectedSubject] = useState<NeetSubject>(initialSubject)
  const [selectedClass, setSelectedClass] = useState<'All' | '11' | '12'>('All')
  const [selectedChapter, setSelectedChapter] = useState<string>(initialChapter)
  const [selectedYear, setSelectedYear] = useState<string>('All')
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false)
  const [sprintMode, setSprintMode] = useState(
    () => searchParams.get('mode') === 'sprint',
  )
  const [chapterSearch, setChapterSearch] = useState('')

  const [bookmarks, setBookmarks] = useState<string[]>(() => getBookmarkedIds())
  const [progressMap, setProgressMap] = useState<Record<string, ChapterProgress>>(() =>
    getChapterProgressMap(),
  )
  const [comboCount, setComboCount] = useState(0)
  const [sessionXp, setSessionXp] = useState(0)
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled())
  const [roughOpen, setRoughOpen] = useState(false)
  const [formulaOpen, setFormulaOpen] = useState(false)
  const [reportingQId, setReportingQId] = useState<string | null>(null)
  const [reportText, setReportText] = useState('')
  const [reportSending, setReportSending] = useState(false)
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({})

  const [loadedPool, setLoadedPool] = useState<NcertMcq[]>([])
  const [loadingQuestions, setLoadingQuestions] = useState(false)

  const [practiceMode, setPracticeMode] = useState<PracticeMode>('focus')
  const [instantCheck, setInstantCheck] = useState(true)
  const [questionFilter, setQuestionFilter] = useState<QuestionFilter>('all')
  const [questionTypeFilter, setQuestionTypeFilter] =
    useState<QuestionTypeFilter>('all')
  const [activeIndex, setActiveIndex] = useState(0)
  const [showPalette, setShowPalette] = useState(false)

  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    if (typeof window === 'undefined' || selectedChapter === 'All') return {}
    try {
      const raw = window.localStorage.getItem(`neetora_ncert_answers_${selectedSubject}_${selectedChapter}`)
      return raw ? (JSON.parse(raw) as Record<string, number>) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    if (sprintMode || selectedChapter === 'All') return
    try {
      window.localStorage.setItem(
        `neetora_ncert_answers_${selectedSubject}_${selectedChapter}`,
        JSON.stringify(answers),
      )
    } catch {
      /* ignore */
    }
  }, [answers, selectedSubject, selectedChapter, sprintMode])
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [secondsSpent, setSecondsSpent] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedBanner, setSavedBanner] = useState(false)
  const [mistakesSavedCount, setMistakesSavedCount] = useState(0)

  const showChapterDirectory =
    !sprintMode &&
    selectedChapter === 'All' &&
    selectedYear === 'All' &&
    !bookmarkedOnly

  // Lazy-load only the selected chapter (or subject / daily sprint)
  useEffect(() => {
    if (showChapterDirectory) {
      void Promise.resolve().then(() => {
        setLoadedPool([])
        setLoadingQuestions(false)
      })
      return
    }
    let active = true
    void Promise.resolve().then(() => {
      if (active) setLoadingQuestions(true)
    })
    const loader = sprintMode
      ? generateDailySprintSet()
      : selectedChapter !== 'All'
        ? loadChapterQuestions(selectedSubject, selectedChapter)
        : loadSubjectQuestions(selectedSubject)

    Promise.all([
      loader,
      !sprintMode && isSupabaseConfigured && user
        ? fetchPublishedCustomPyqs(selectedSubject, selectedChapter).catch(() => [])
        : Promise.resolve([]),
    ])
      .then(([items, customItems]) => {
        if (active) {
          const mappedCustom: NcertMcq[] = customItems.map((c) => ({
            id: `cms-${c.id}`,
            subject: c.subject,
            chapter: c.chapter,
            year: c.year,
            classLevel: '11',
            question: c.question_text,
            options: c.options as [string, string, string, string],
            correctIndex: c.correct_option,
            explanation: c.explanation || 'Added by NEETORA Academic Admin.',
            ncertExplanation:
              c.explanation || 'Added by NEETORA Academic Admin.',
            ncertRef: `${c.subject} · ${c.chapter} (CMS)`,
          }))
          setLoadedPool([...mappedCustom, ...items])
          setActiveIndex(0)
        }
      })
      .catch(() => {
        if (active) setError('Failed to load chapter PYQs. Please retry.')
      })
      .finally(() => {
        if (active) setLoadingQuestions(false)
      })

    return () => {
      active = false
    }
  }, [selectedSubject, selectedChapter, showChapterDirectory, sprintMode, user])

  // Practice timer runs only inside active chapter/question practice
  useEffect(() => {
    if (submitted || showChapterDirectory || loadingQuestions) return
    const timer = window.setInterval(() => {
      setSecondsSpent((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [submitted, showChapterDirectory, loadingQuestions])

  const chapters = useMemo(() => {
    const metaMap = new Map<string, number>()
    for (const m of CHAPTER_META_INDEX) {
      if (m.subject === selectedSubject) {
        metaMap.set(m.chapter, m.count)
      }
    }
    const q = chapterSearch.trim().toLowerCase()

    return NEET_SYLLABUS.filter(
      (item) =>
        item.subject === selectedSubject &&
        (selectedClass === 'All' || item.classLevel === selectedClass) &&
        (!q || item.chapter.toLowerCase().includes(q)),
    ).map((item) => {
      const count = metaMap.get(item.chapter) ?? 0
      const progress = progressMap[`${selectedSubject}:${item.chapter}`]
      return {
        name: item.chapter,
        classLevel: item.classLevel,
        hasData: count > 0,
        count,
        progress,
      }
    })
  }, [selectedSubject, selectedClass, chapterSearch, progressMap])

  const totalSubjectPyqs = useMemo(
    () =>
      CHAPTER_META_INDEX.filter(
        (m) =>
          m.subject === selectedSubject &&
          (selectedClass === 'All' || m.classLevel === selectedClass),
      ).reduce((sum, m) => sum + m.count, 0),
    [selectedSubject, selectedClass],
  )

  const baseQuestions = useMemo(() => {
    return loadedPool.filter(
      (q) =>
        (selectedClass === 'All' || q.classLevel === selectedClass) &&
        (selectedChapter === 'All' || q.chapter === selectedChapter) &&
        (selectedYear === 'All' || String(q.year) === selectedYear) &&
        (!bookmarkedOnly || bookmarks.includes(q.id)),
    )
  }, [
    loadedPool,
    selectedClass,
    selectedChapter,
    selectedYear,
    bookmarkedOnly,
    bookmarks,
  ])

  useEffect(() => {
    if (sprintMode || selectedChapter === 'All' || baseQuestions.length === 0) return
    const firstUnanswered = baseQuestions.findIndex((q) => answers[q.id] === undefined)
    if (firstUnanswered > 0) {
      setActiveIndex(firstUnanswered)
    }
    // Only jump when chapter or question list changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubject, selectedChapter, baseQuestions.length, sprintMode])

  const questions = useMemo(() => {
    let list = baseQuestions
    if (questionTypeFilter !== 'all') {
      list = list.filter((q) => classifyQuestionType(q) === questionTypeFilter)
    }
    if (questionFilter === 'all') return list
    if (questionFilter === 'unattempted') {
      return list.filter((q) => answers[q.id] === undefined)
    }
    if (questionFilter === 'wrong') {
      return list.filter(
        (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex,
      )
    }
    return list.filter((q) => bookmarks.includes(q.id))
  }, [baseQuestions, questionFilter, questionTypeFilter, answers, bookmarks])

  // Track per-question time in Focus Mode for Overtime (>60s) Alert
  useEffect(() => {
    if (
      submitted ||
      showChapterDirectory ||
      loadingQuestions ||
      practiceMode !== 'focus'
    ) {
      return
    }
    const activeQ = questions[activeIndex]
    if (!activeQ || answers[activeQ.id] !== undefined) return
    const id = window.setInterval(() => {
      setQuestionTimes((prev) => ({
        ...prev,
        [activeQ.id]: (prev[activeQ.id] ?? 0) + 1,
      }))
    }, 1000)
    return () => window.clearInterval(id)
  }, [
    submitted,
    showChapterDirectory,
    loadingQuestions,
    practiceMode,
    activeIndex,
    answers,
    questions,
  ])

  useEffect(() => {
    if (activeIndex >= questions.length && questions.length > 0) {
      void Promise.resolve().then(() => setActiveIndex(0))
    }
  }, [questions.length, activeIndex])

  const handleToggleBookmark = (id: string) => {
    setBookmarks(toggleBookmarkId(id))
  }

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return
    if (instantCheck && answers[questionId] !== undefined) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))

    if (instantCheck) {
      const targetQ = baseQuestions.find((q) => q.id === questionId)
      if (targetQ) {
        if (targetQ.correctIndex === null) return
        if (optionIndex === targetQ.correctIndex) {
          const nextCombo = comboCount + 1
          const gained = nextCombo >= 3 ? 15 : 10
          setComboCount(nextCombo)
          setSessionXp((x) => x + gained)
          awardXp(gained)
          if (nextCombo === 5 || nextCombo === 10) {
            launchConfettiBurst()
          }
          if (nextCombo >= 3) playComboSound()
          else playCorrectSound()
        } else {
          setComboCount(0)
          playWrongSound()
          recordMistake({
            id: targetQ.id,
            subject: targetQ.subject,
            chapter: targetQ.chapter,
            question: targetQ.question,
            pickedOption: targetQ.options[optionIndex] ?? `Option ${String.fromCharCode(65 + optionIndex)}`,
            correctOption: targetQ.options[targetQ.correctIndex] ?? `Option ${String.fromCharCode(65 + targetQ.correctIndex)}`,
            explanation: targetQ.explanation || undefined,
          })
        }
      }
    }
  }

  // Keyboard shortcuts in Focus Mode (1-4 / A-D, ArrowLeft, ArrowRight, B)
  useEffect(() => {
    if (
      showChapterDirectory ||
      loadingQuestions ||
      practiceMode !== 'focus' ||
      questions.length === 0
    ) {
      return
    }
    const currentQ = questions[activeIndex]
    if (!currentQ) return

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setActiveIndex((i) => Math.min(questions.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setActiveIndex((i) => Math.max(0, i - 1))
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault()
        handleToggleBookmark(currentQ.id)
      } else if (!submitted) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        }
        const idx = keyMap[e.key.toLowerCase()]
        if (idx !== undefined && currentQ.options[idx] !== undefined) {
          e.preventDefault()
          handleSelectOption(currentQ.id, idx)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const handleSubmit = async () => {
    if (baseQuestions.length === 0) return
    setError(null)

    let correct = 0
    let wrong = 0
    const mistakes: MistakeItem[] = []
    const nowIso = new Date().toISOString()

    for (const q of baseQuestions) {
      if (q.correctIndex === null) continue
      const pick = answers[q.id]
      if (pick === undefined) continue
      if (pick === q.correctIndex) {
        correct += 1
      } else {
        wrong += 1
        mistakes.push({
          id: q.id,
          subject: q.subject,
          chapter: q.chapter,
          year: q.year,
          ncertRef: q.ncertRef,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          selectedIndex: pick,
          explanation: q.explanation,
          addedAt: nowIso,
        })
      }
    }

    const score = correct * 4 - wrong
    const chapterLabel = sprintMode
      ? '5-Min Daily Sprint (10 PYQs)'
      : selectedChapter === 'All'
        ? `${selectedSubject} PYQs`
        : selectedChapter

    const completionBonus = 25 + (instantCheck ? 0 : correct * 10)
    setSessionXp((x) => x + completionBonus)
    awardXp(completionBonus)
    playCompleteSound()
    launchConfettiBurst()

    if (mistakes.length > 0) {
      addMistakes(mistakes)
    }
    setMistakesSavedCount(mistakes.length)

    if (selectedChapter !== 'All') {
      const nextMap = updateChapterProgress({
        subject: selectedSubject,
        chapter: selectedChapter,
        attempted: correct + wrong,
        correct,
        wrong,
        totalQuestions: baseQuestions.length,
        bestScore: score,
        lastPracticedAt: nowIso,
      })
      setProgressMap(nextMap)
    }

    saveLocalAttempt({
      id: `loc-${Date.now()}`,
      subject: selectedSubject,
      chapter: chapterLabel,
      totalQuestions: baseQuestions.length,
      correct,
      wrong,
      score,
      secondsSpent: Math.max(1, secondsSpent),
      createdAt: nowIso,
    })
    checkInDailyStreak()

    if (!user) {
      recordGuestForestSolves(correct + wrong)
      setSubmitted(true)
      return
    }

    setSaving(true)
    try {
      await Promise.all([
        savePracticeAttempt(user.id, {
          subject: selectedSubject,
          chapter: chapterLabel,
          total_questions: baseQuestions.length,
          correct_count: correct,
          wrong_count: wrong,
          score,
        }),
        logStudySession(user.id, {
          subject: selectedSubject,
          topic: chapterLabel,
          duration_minutes: Math.max(1, Math.round(secondsSpent / 60)),
          questions_solved: correct + wrong,
          session_date: nowIso.slice(0, 10),
        }),
      ])
      notifyForestUpdated()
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
    const resolvedSubject = nextSubject ?? selectedSubject
    const resolvedChapter =
      nextChapter ?? (nextSubject || nextClass ? 'All' : selectedChapter)

    if (nextSubject) {
      setSelectedSubject(nextSubject)
      setSelectedChapter('All')
      setChapterSearch('')
    }
    if (nextClass) {
      setSelectedClass(nextClass)
      setSelectedChapter('All')
    }
    if (nextChapter) setSelectedChapter(nextChapter)
    if (nextYear) setSelectedYear(nextYear)
    setSprintMode(false)

    if (resolvedChapter !== 'All') {
      setSearchParams({ subject: resolvedSubject, chapter: resolvedChapter }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }

    let restoredAnswers: Record<string, number> = {}
    if (resolvedChapter !== 'All') {
      try {
        const raw = window.localStorage.getItem(
          `neetora_ncert_answers_${resolvedSubject}_${resolvedChapter}`,
        )
        if (raw) restoredAnswers = JSON.parse(raw) as Record<string, number>
      } catch {
        restoredAnswers = {}
      }
    }
    setAnswers(restoredAnswers)
    setQuestionTimes({})
    setSubmitted(false)
    setSecondsSpent(0)
    setSavedBanner(false)
    setMistakesSavedCount(0)
    setComboCount(0)
    setSessionXp(0)
    setQuestionFilter('all')
    setQuestionTypeFilter('all')
    setActiveIndex(0)
    setError(null)
  }

  const startDailySprint = () => {
    setSprintMode(true)
    setBookmarkedOnly(false)
    setSelectedChapter('All')
    setSelectedYear('All')
    setAnswers({})
    setQuestionTimes({})
    setSubmitted(false)
    setSecondsSpent(0)
    setSavedBanner(false)
    setMistakesSavedCount(0)
    setComboCount(0)
    setSessionXp(0)
    setQuestionFilter('all')
    setQuestionTypeFilter('all')
    setActiveIndex(0)
    setError(null)
    setSearchParams({ mode: 'sprint' }, { replace: true })
  }

  const handleRetryWrongOnly = () => {
    const wrongIds = new Set(
      baseQuestions
        .filter(
          (q) =>
            q.correctIndex !== null &&
            answers[q.id] !== undefined &&
            answers[q.id] !== q.correctIndex,
        )
        .map((q) => q.id),
    )
    if (wrongIds.size === 0) return
    const nextAnswers = { ...answers }
    for (const id of wrongIds) {
      delete nextAnswers[id]
    }
    setAnswers(nextAnswers)
    setSubmitted(false)
    setQuestionFilter('unattempted')
    setActiveIndex(0)
  }

  const correctCount = baseQuestions.filter(
    (q) => q.correctIndex !== null && answers[q.id] === q.correctIndex,
  ).length
  const wrongCount = baseQuestions.filter(
    (q) =>
      q.correctIndex !== null &&
      answers[q.id] !== undefined &&
      answers[q.id] !== q.correctIndex,
  ).length
  const attemptedCount = correctCount + wrongCount
  const score = correctCount * 4 - wrongCount
  const accuracyPct =
    attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0

  const renderQuestionCard = (q: NcertMcq, index: number) => {
    const picked = answers[q.id]
    const isBookmarked = bookmarks.includes(q.id)
    const revealAnswer = submitted || (instantCheck && picked !== undefined)

    return (
      <article
        key={q.id}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#19221E]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium">
            Q{index + 1} · NEET {q.year} · Class {q.classLevel} · {q.chapter}
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              +4 / -1
            </span>
            <button
              type="button"
              onClick={() => handleToggleBookmark(q.id)}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark PYQ'}
              className={`cursor-pointer rounded-lg p-1.5 transition-colors ${
                isBookmarked
                  ? 'bg-amber-500/15 text-amber-500'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500' : ''}`}
                aria-hidden="true"
              />
            </button>
            <Link
              to={`/ai-tutor?subject=${encodeURIComponent(q.subject)}&q=${encodeURIComponent(
                `Explain this NEET ${q.year} (${q.chapter}) question step-by-step:\n${q.question}\nOptions: ${q.options
                  .map((o, idx) => `${String.fromCharCode(65 + idx)}) ${o}`)
                  .join(' | ')}`,
              )}`}
              className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-semibold text-violet-700 hover:bg-violet-500/20 dark:text-violet-300"
            >
              <Bot className="h-3 w-3" aria-hidden="true" />
              <span>Ask AI</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setReportingQId((cur) => (cur === q.id ? null : q.id))
                setReportText('')
              }}
              aria-label="Report question error"
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                reportedIds[q.id]
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Flag className="h-3 w-3" aria-hidden="true" />
              <span>{reportedIds[q.id] ? 'Reported' : 'Report'}</span>
            </button>
            <Link
              to={`/contact?report=${encodeURIComponent(q.id)}`}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-amber-50 hover:text-amber-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Report error
            </Link>
          </div>
        </div>

        {reportingQId === q.id && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-[#222D27]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Report an issue with this question
              </span>
              <div className="flex flex-wrap gap-1.5">
                {['Wrong Answer Key', 'Typo / Formatting', 'Out of NCERT'].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReportText(preset)}
                      className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-teal-500 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300"
                    >
                      {preset}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                type="text"
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Describe the error (min 5 chars)..."
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-[#111815] dark:text-white"
              />
              <button
                type="button"
                disabled={reportSending || reportText.trim().length < 5}
                onClick={async () => {
                  if (!user) {
                    setError('Please log in to submit a question report.')
                    return
                  }
                  setReportSending(true)
                  try {
                    await submitContentReport({
                      userId: user.id,
                      category: 'question_error',
                      subject: q.subject,
                      referenceId: `${q.id} (${q.chapter})`,
                      description: reportText.trim(),
                    })
                    setReportedIds((prev) => ({ ...prev, [q.id]: true }))
                    setReportingQId(null)
                    setReportText('')
                  } catch (err) {
                    setError(
                      err instanceof Error
                        ? err.message
                        : 'Could not submit report.',
                    )
                  } finally {
                    setReportSending(false)
                  }
                }}
                className="cursor-pointer rounded-full bg-[#087F70] px-3.5 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50 dark:bg-[#087F70]"
              >
                {reportSending ? 'Sending...' : 'Submit Report'}
              </button>
            </div>
          </div>
        )}

        <h2 className="mt-3 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
          {q.question}
        </h2>

        {q.needsImage && q.imageUrl && (
          <img
            src={q.imageUrl}
            alt={`Diagram for ${q.id}`}
            loading="lazy"
            decoding="async"
            className="mt-3 max-h-64 rounded-xl border border-slate-200 bg-white object-contain p-2 dark:border-slate-700"
          />
        )}
        {q.needsImage && !q.imageUrl && (
          <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-200">
            Figure/diagram question (image crop pending from PDF).
          </p>
        )}
        {q.correctIndex === null && (
          <p className="mt-2 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Dropped or multiple-correct in official key — excluded from graded tests.
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {q.options.map((opt, idx) => {
            const isSelected = picked === idx
            const isCorrect = q.correctIndex === idx

            let style =
              'border-slate-200 bg-slate-50 hover:border-teal-500/60 hover:bg-teal-50/40 dark:border-slate-700 dark:bg-[#222D27] dark:hover:border-teal-500/50'
            if (revealAnswer) {
              if (isCorrect) {
                style =
                  'border-teal-500 bg-teal-500/15 text-teal-900 dark:text-teal-200'
              } else if (isSelected && !isCorrect) {
                style =
                  'border-red-500 bg-red-500/15 text-red-900 dark:text-red-200'
              }
            } else if (isSelected) {
              style =
                'border-violet-600 bg-violet-600/15 text-violet-900 dark:text-violet-200'
            }

            return (
              <button
                key={`${q.id}-${idx}`}
                type="button"
                disabled={submitted || (instantCheck && picked !== undefined)}
                onClick={() => handleSelectOption(q.id, idx)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-all disabled:cursor-default ${style}`}
              >
                <span className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/80 text-[11px] font-bold text-slate-600 shadow-2xs dark:bg-[#19221E]/60 dark:text-slate-300">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </span>
                {revealAnswer && isCorrect && (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-teal-500"
                    aria-hidden="true"
                  />
                )}
                {revealAnswer && isSelected && !isCorrect && (
                  <XCircle
                    className="h-4 w-4 shrink-0 text-red-500"
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>

        {revealAnswer && (
          <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200/70 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-700/60 dark:bg-[#222D27] dark:text-slate-300">
            <p className="font-semibold text-teal-600 dark:text-teal-400">
              {q.ncertRef}
            </p>
            <p>
              <strong>Explanation:</strong> {q.explanation}
            </p>
            {(() => {
              if (!q.molecule3dId) return null
              if (q.molecule3dId.startsWith('hybrid:')) {
                const hId = q.molecule3dId.replace('hybrid:', '')
                const hMol = HYBRIDISATION_MOLECULES.find((m) => m.id === hId)
                if (!hMol) return null
                return (
                  <div className="pt-1">
                    <Link
                      to={`/3d-lab?sim=hybridisation&mol=${hMol.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#087F70]/35 bg-[#D9F0E8]/70 px-2.5 py-1.5 text-[11px] font-semibold text-[#087F70] transition-colors hover:bg-[#D9F0E8] dark:border-[#20A889]/40 dark:bg-[#173D33] dark:text-[#20A889] dark:hover:bg-[#1d4c40]"
                    >
                      <Box className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View {hMol.formula} in 3D</span>
                    </Link>
                  </div>
                )
              }
              const mol = VSEPR_ENTRIES.find((e) => e.id === q.molecule3dId)
              if (!mol) return null
              return (
                <div className="pt-1">
                  <Link
                    to={`/3d-lab?mol=${mol.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#087F70]/35 bg-[#D9F0E8]/70 px-2.5 py-1.5 text-[11px] font-semibold text-[#087F70] transition-colors hover:bg-[#D9F0E8] dark:border-[#20A889]/40 dark:bg-[#173D33] dark:text-[#20A889] dark:hover:bg-[#1d4c40]"
                  >
                    <Box className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View {mol.example} in 3D</span>
                  </Link>
                </div>
              )
            })()}
          </div>
        )}
      </article>
    )
  }

  return (
    <AppShell
      title="Chapter-wise PYQs & NCERT Practice"
      subtitle="Filter by subject, class, chapter & NEET year · +4 / -1 marking"
      hideMobileBottomNav={!showChapterDirectory}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => handleReset(subj)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                selectedSubject === subj
                  ? 'bg-[#087F70] text-white dark:bg-[#087F70]'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300'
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
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
          >
            <option value="All">All Classes</option>
            <option value="11">Class 11</option>
            <option value="12">Class 12</option>
          </select>

          <select
            aria-label="Filter by chapter"
            value={selectedChapter}
            onChange={(e) => handleReset(undefined, undefined, e.target.value)}
            className="max-w-[230px] rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
          >
            <option value="All">All Chapters</option>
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
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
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
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
              bookmarkedOnly
                ? 'bg-amber-500 text-slate-950'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Saved ({bookmarks.length})</span>
          </button>

          <button
            type="button"
            onClick={startDailySprint}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
              sprintMode
                ? 'bg-[#087F70] text-white'
                : 'border border-teal-500/40 bg-teal-500/10 text-teal-700 hover:bg-[#06695C]/20 dark:text-teal-300'
            }`}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>5-Min Sprint (10 PYQs)</span>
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
          <div className="flex flex-wrap items-center gap-3">
            <BookOpen className="h-5 w-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Score: <span className="tabular-nums">{score}</span> /{' '}
                {baseQuestions.length * 4} · {accuracyPct}% Accuracy
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {correctCount} correct, {wrongCount} wrong ·{' '}
                {attemptedCount > 0
                  ? `${Math.round(secondsSpent / attemptedCount)}s/Q`
                  : '0s'}
                {mistakesSavedCount > 0
                  ? ` · ${mistakesSavedCount} added to Mistake Bank`
                  : ''}
                {(() => {
                  const slow = baseQuestions
                    .map((q, idx) => ({ q, idx, sec: questionTimes[q.id] ?? 0 }))
                    .filter((item) => item.sec > 60)
                  if (slow.length === 0) return ''
                  return ` · ${slow.length} Slow (>60s): ${slow
                    .slice(0, 4)
                    .map((s) => `Q${s.idx + 1}(${s.sec}s)`)
                    .join(', ')}`
                })()}
                {savedBanner ? ' · Synced to cloud' : ' · Saved locally'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadOrShareScoreCard({
                  title: sprintMode
                    ? '5-Min Daily Sprint (10 PYQs)'
                    : selectedChapter !== 'All'
                      ? selectedChapter
                      : `${selectedSubject} PYQs`,
                  score,
                  maxScore: baseQuestions.length * 4,
                  accuracyPct,
                  correct: correctCount,
                  wrong: wrongCount,
                  streakDays: getStreakState().streakDays,
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-teal-500/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:bg-[#19221E] dark:text-teal-300"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share Card</span>
            </button>
            {wrongCount > 0 && (
              <button
                type="button"
                onClick={handleRetryWrongOnly}
                className="cursor-pointer rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
              >
                Retry {wrongCount} Wrong Only
              </button>
            )}
            <button
              type="button"
              onClick={() => handleReset()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#087F70] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Retry</span>
            </button>
          </div>
        </div>
      )}

      {showChapterDirectory ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {selectedSubject} · Chapter-wise PYQs
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any chapter to practice with Focus Mode, instant NCERT explanations & +4/-1 timer.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder="Search chapter..."
                  aria-label="Search chapters"
                  className="w-48 rounded-full border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-100"
                />
              </div>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300">
                {chapters.length} Chapters · {totalSubjectPyqs} PYQs
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {chapters.map((ch, idx) => {
              const prog = ch.progress
              const pct =
                prog && ch.count > 0
                  ? Math.min(100, Math.round((prog.attempted / ch.count) * 100))
                  : 0
              const chAcc =
                prog && prog.attempted > 0
                  ? Math.round((prog.correct / prog.attempted) * 100)
                  : null

              return (
                <button
                  key={ch.name}
                  type="button"
                  disabled={!ch.hasData}
                  onClick={() => handleReset(undefined, undefined, ch.name)}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    ch.hasData
                      ? 'cursor-pointer border-slate-200 bg-white hover:border-teal-500/60 hover:shadow-sm dark:border-slate-800 dark:bg-[#19221E] dark:hover:border-teal-500/50'
                      : 'cursor-not-allowed border-dashed border-slate-200 bg-slate-50/70 opacity-60 dark:border-slate-800 dark:bg-[#19221E]/50'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Class {ch.classLevel} · Ch {idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {prog && prog.attempted >= ch.count && (chAcc ?? 0) >= 80 ? (
                          <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                            Mastered
                          </span>
                        ) : prog &&
                          Date.parse(prog.lastPracticedAt) <=
                            Date.parse('2026-12-09T00:00:00Z') ? (
                          <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                            Revise Due
                          </span>
                        ) : null}
                        <span
                          className={`text-[11px] font-semibold ${
                            ch.hasData
                              ? 'text-teal-600 dark:text-teal-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {ch.hasData ? `${ch.count} PYQs` : 'Coming soon'}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                      {ch.name}
                    </p>
                  </div>

                  {ch.hasData && (
                    <div className="mt-3 space-y-1.5">
                      {prog ? (
                        <>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <span>
                              {prog.attempted}/{ch.count} solved
                            </span>
                            {chAcc !== null && (
                              <span className="font-semibold text-teal-600 dark:text-teal-400">
                                {chAcc}% acc
                              </span>
                            )}
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-teal-500 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </>
                      ) : (
                        <span className="inline-block text-xs font-medium text-slate-500 group-hover:text-teal-600 dark:text-slate-400 dark:group-hover:text-teal-400">
                          Practice Chapter →
                        </span>
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ) : loadingQuestions ? (
        <QuestionSkeleton />
      ) : baseQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#19221E]">
          <p className="text-sm font-semibold">No PYQs match the selected filters</p>
          <button
            type="button"
            onClick={() => {
              setSelectedClass('All')
              setSelectedChapter('All')
              setSelectedYear('All')
              setBookmarkedOnly(false)
              setSearchParams({}, { replace: true })
            }}
            className="mt-4 cursor-pointer rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Back to Chapter Directory
          </button>
        </div>
      ) : (
        <div className="space-y-4 pb-24 sm:pb-6">
          {/* Chapter Top Practice Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex flex-wrap items-center gap-3">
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
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {sprintMode
                  ? '5-Min Daily Sprint (10 Mixed PYQs)'
                  : selectedChapter !== 'All'
                    ? selectedChapter
                    : 'Filtered PYQs'}
              </span>
              {comboCount >= 2 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  <Flame className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                  <span>{comboCount}x Combo!</span>
                </span>
              )}
              {sessionXp > 0 && (
                <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-violet-700 dark:text-violet-300">
                  +{sessionXp} XP
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRoughOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200"
              >
                <PenTool className="h-3 w-3" aria-hidden="true" />
                <span>Rough Pad</span>
              </button>
              <button
                type="button"
                onClick={() => setFormulaOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Formulas</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !soundOn
                  setSoundOn(next)
                  setSoundEnabled(next)
                }}
                aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
                title={soundOn ? 'Sound ON' : 'Sound OFF'}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-300"
              >
                {soundOn ? (
                  <Volume2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setInstantCheck((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  instantCheck
                    ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
                title="Reveal NCERT explanation immediately after picking an option"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{instantCheck ? 'Instant Check: ON' : 'Test Mode'}</span>
              </button>

              <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-[#222D27]">
                <button
                  type="button"
                  onClick={() => setPracticeMode('focus')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                    practiceMode === 'focus'
                      ? 'bg-[#087F70] text-white dark:bg-[#087F70]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Focus</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPracticeMode('list')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                    practiceMode === 'list'
                      ? 'bg-[#087F70] text-white dark:bg-[#087F70]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <LayoutList className="h-3 w-3" aria-hidden="true" />
                  <span>List</span>
                </button>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {Math.floor(secondsSpent / 60)}:
                  {String(secondsSpent % 60).padStart(2, '0')}
                </span>
              </span>
            </div>
          </div>

          {/* Sub-filters & Progress bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', `All (${baseQuestions.length})`],
                  [
                    'unattempted',
                    `Unattempted (${baseQuestions.length - attemptedCount})`,
                  ],
                  ['wrong', `Wrong (${wrongCount})`],
                  [
                    'bookmarked',
                    `Bookmarked (${baseQuestions.filter((q) => bookmarks.includes(q.id)).length})`,
                  ],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setQuestionFilter(key)
                    setActiveIndex(0)
                  }}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    questionFilter === key
                      ? 'bg-[#087F70] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
              <select
                aria-label="Filter by question pattern"
                value={questionTypeFilter}
                onChange={(e) => {
                  setQuestionTypeFilter(e.target.value as QuestionTypeFilter)
                  setActiveIndex(0)
                }}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
              >
                <option value="all">Pattern: All</option>
                <option value="statement">Statement I/II</option>
                <option value="ar">Assertion-Reason</option>
                <option value="numerical">Numericals</option>
              </select>
            </div>

            {practiceMode === 'focus' && questions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPalette((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showPalette ? 'Hide Palette' : `Palette (${activeIndex + 1}/${questions.length})`}</span>
              </button>
            )}
          </div>

          {/* Question Progress Bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-teal-500 transition-all"
              style={{
                width: `${
                  baseQuestions.length > 0
                    ? Math.round((attemptedCount / baseQuestions.length) * 100)
                    : 0
                }%`,
              }}
            />
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No questions in this filter.
              </p>
              <button
                type="button"
                onClick={() => setQuestionFilter('all')}
                className="mt-3 cursor-pointer rounded-full bg-[#087F70] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Show All Questions
              </button>
            </div>
          ) : practiceMode === 'focus' ? (
            <div className="space-y-4">
              {showPalette && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Jump to Question (Keys: 1-4 / A-D, ← →, B)</span>
                    <span>
                      {attemptedCount}/{baseQuestions.length} answered
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {questions.map((item, idx) => {
                      const ans = answers[item.id]
                      const isCurrent = idx === activeIndex
                      const revealed =
                        submitted || (instantCheck && ans !== undefined)
                      let pillClass =
                        'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-300'
                      if (revealed && ans !== undefined) {
                        pillClass =
                          ans === item.correctIndex
                            ? 'border-teal-500 bg-teal-500/20 text-teal-700 dark:text-teal-300'
                            : 'border-red-500 bg-red-500/20 text-red-700 dark:text-red-300'
                      } else if (ans !== undefined) {
                        pillClass =
                          'border-violet-500 bg-violet-500/20 text-violet-700 dark:text-violet-300'
                      }
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`relative h-8 w-8 cursor-pointer rounded-lg border text-xs font-semibold tabular-nums transition-all ${pillClass} ${
                            isCurrent ? 'ring-2 ring-teal-500 ring-offset-1' : ''
                          }`}
                        >
                          {idx + 1}
                          {bookmarks.includes(item.id) && (
                            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-500" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {renderQuestionCard(questions[activeIndex], activeIndex)}

              {/* Desktop & Mobile Sticky Navigation */}
              <div className="fixed right-0 bottom-0 left-0 z-20 flex items-center justify-between gap-2 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md sm:static sm:rounded-2xl sm:border sm:bg-white sm:px-4 dark:border-slate-800 dark:bg-[#19221E]/95">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:hover:bg-[#222D27] disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                  {activeIndex + 1} / {questions.length}
                </span>

                <div className="flex items-center gap-2">
                  {activeIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((i) =>
                          Math.min(questions.length - 1, i + 1),
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#087F70]"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : !submitted ? (
                    <button
                      type="button"
                      disabled={saving || attemptedCount === 0}
                      onClick={handleSubmit}
                      className="cursor-pointer rounded-full bg-[#087F70] px-5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Submit Set'}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q, index) => renderQuestionCard(q, index))}
            </div>
          )}
        </div>
      )}

      {!submitted &&
        !showChapterDirectory &&
        !loadingQuestions &&
        practiceMode === 'list' &&
        questions.length > 0 && (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              disabled={saving || attemptedCount === 0}
              onClick={handleSubmit}
              className="cursor-pointer rounded-full bg-[#087F70] px-6 py-3 text-sm font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#087F70] dark:hover:bg-[#06695C]"
            >
              {saving ? 'Saving...' : 'Submit Practice Set'}
            </button>
          </div>
        )}

      <RoughPadDrawer open={roughOpen} onClose={() => setRoughOpen(false)} />
      <FormulaDrawer
        open={formulaOpen}
        onClose={() => setFormulaOpen(false)}
        defaultSubject={selectedSubject}
      />
    </AppShell>
  )
}
