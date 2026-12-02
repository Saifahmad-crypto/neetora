import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  Flame,
  Info,
  Plus,
  Shield,
  Target,
  Trophy,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatusStrip } from '../components/dashboard/StatusStrip'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { TIME_RANGES, type TimeRangeKey } from '../data/dashboardContent'
import { fetchPublishedExams } from '../services/examService'
import {
  getLastPracticedChapter,
  getLeagueInfo,
  getMistakeBank,
  getStreakState,
  getTodayQuestionsCount,
  getXpState,
} from '../services/localStore'
import {
  fetchBacklogItems,
  fetchPracticeAttempts,
  fetchRevisionItems,
  fetchStudySessions,
  fetchStudyTasks,
} from '../services/studyService'
import type {
  BacklogItem,
  Exam,
  NeetSubject,
  PracticeAttempt,
  RevisionItem,
  StudySession,
  StudyTask,
} from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function DashboardPage() {
  const { user, profile } = useAuth()
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('7d')
  const [subjectFilter, setSubjectFilter] = useState<'All' | NeetSubject>('All')
  const [searchQuery, setSearchQuery] = useState('')

  const { data, isLoading: loading } = useQuery({
    queryKey: ['dashboard-data', user?.id ?? 'guest'],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      if (!user) {
        return {
          tasks: [] as StudyTask[],
          sessions: [] as StudySession[],
          practices: [] as PracticeAttempt[],
          revisions: [] as RevisionItem[],
          backlog: [] as BacklogItem[],
          exams: [] as Exam[],
        }
      }
      const [tasks, sessions, practices, revisions, backlog, exams] =
        await Promise.all([
          fetchStudyTasks(user.id).catch(() => []),
          fetchStudySessions(user.id).catch(() => []),
          fetchPracticeAttempts(user.id).catch(() => []),
          fetchRevisionItems(user.id).catch(() => []),
          fetchBacklogItems(user.id).catch(() => []),
          fetchPublishedExams().catch(() => []),
        ])
      return { tasks, sessions, practices, revisions, backlog, exams }
    },
  })

  const tasks = data?.tasks ?? []
  const sessions = data?.sessions ?? []
  const practices = data?.practices ?? []
  const revisions = data?.revisions ?? []
  const backlog = data?.backlog ?? []
  const exams = data?.exams ?? []

  const todayStr = new Date().toISOString().slice(0, 10)
  const dailyGoalHours = profile?.daily_study_hours ?? 6

  const todayMinutes = useMemo(
    () =>
      sessions
        .filter((s) => s.session_date === todayStr)
        .reduce((sum, s) => sum + s.duration_minutes, 0),
    [sessions, todayStr],
  )
  const totalQuestionsSolved = useMemo(
    () => practices.reduce((sum, p) => sum + p.correct_count + p.wrong_count, 0),
    [practices],
  )
  const totalCorrect = useMemo(
    () => practices.reduce((sum, p) => sum + p.correct_count, 0),
    [practices],
  )
  const overallAccuracy =
    totalQuestionsSolved > 0
      ? `${Math.round((totalCorrect / totalQuestionsSolved) * 100)}%`
      : '0%'

  const pendingTasks = useMemo(
    () => tasks.filter((t) => t.status !== 'completed'),
    [tasks],
  )
  const dueRevisions = useMemo(
    () => revisions.filter((r) => r.next_review_date <= todayStr),
    [revisions, todayStr],
  )
  const openBacklog = useMemo(
    () => backlog.filter((b) => b.status === 'open'),
    [backlog],
  )

  const subjectRows = useMemo(() => {
    return SUBJECTS.map((subject) => {
      const subPractices = practices.filter((p) => p.subject === subject)
      const attempted = subPractices.reduce(
        (sum, p) => sum + p.correct_count + p.wrong_count,
        0,
      )
      const correct = subPractices.reduce((sum, p) => sum + p.correct_count, 0)
      const accuracy =
        attempted > 0 ? Math.round((correct / attempted) * 100) : null
      const minutes = sessions
        .filter((s) => s.subject === subject)
        .reduce((sum, s) => sum + s.duration_minutes, 0)
      const pendingCount = pendingTasks.filter(
        (t) => t.subject === subject,
      ).length
      return {
        subject,
        attempts: subPractices.length,
        attempted,
        accuracy,
        hours: Math.round((minutes / 60) * 10) / 10,
        pendingCount,
      }
    }).filter((row) => {
      const matchTab = subjectFilter === 'All' || row.subject === subjectFilter
      const matchSearch =
        !searchQuery.trim() ||
        row.subject.toLowerCase().includes(searchQuery.trim().toLowerCase())
      return matchTab && matchSearch
    })
  }, [practices, sessions, pendingTasks, subjectFilter, searchQuery])

  const kpiCards = [
    {
      id: 'daily-goal',
      title: 'Today study goal',
      value: `${(todayMinutes / 60).toFixed(1)}h`,
      badge: `/${dailyGoalHours}h`,
      caption: 'Logged in Study Planner',
      to: '/study-planner',
      gradient: 'linear-gradient(135deg, #c2b842 0%, #e5d278 100%)',
    },
    {
      id: 'accuracy',
      title: 'Overall accuracy',
      value: overallAccuracy,
      badge: `${practices.length} sets`,
      caption: 'From NCERT Practice Arena',
      to: '/analytics',
      gradient: 'linear-gradient(135deg, #9aaae0 0%, #d8a2cc 100%)',
    },
    {
      id: 'questions',
      title: 'Questions solved',
      value: String(totalQuestionsSolved),
      badge: 'NCERT',
      caption: 'Physics, Chemistry & Biology',
      to: '/ncert-practice',
      gradient: 'linear-gradient(135deg, #e48068 0%, #c89aa6 100%)',
    },
    {
      id: 'revisions',
      title: 'Revisions due',
      value: String(dueRevisions.length),
      badge: `${revisions.length} total`,
      caption: 'Spaced-repetition queue',
      to: '/revision-centre',
      gradient: 'linear-gradient(135deg, #ebb37a 0%, #f5dab5 100%)',
    },
    {
      id: 'backlog',
      title: 'Open backlog',
      value: String(openBacklog.length),
      badge: openBacklog.length === 0 ? 'Clear' : 'Pending',
      caption: 'Chapters queued to clear',
      to: '/backlog',
      gradient: 'linear-gradient(135deg, #f291b6 0%, #f9cddf 100%)',
    },
    {
      id: 'ai-tutor',
      title: 'AI NEET Tutor',
      value: '24/7',
      badge: 'Gemini',
      caption: 'Instant NCERT doubt clarity',
      to: '/ai-tutor',
      gradient: 'linear-gradient(135deg, #83cbbd 0%, #c8ebe1 100%)',
    },
  ]

  const attentionFeed = useMemo(() => {
    const items: Array<{
      id: string
      priority: 'high' | 'info'
      title: string
      description: string
      cta: string
      to: string
    }> = []

    if (dueRevisions.length > 0) {
      items.push({
        id: 'rev-due',
        priority: 'high',
        title: `${dueRevisions.length} revision topic due`,
        description: `Review "${dueRevisions[0].topic}" (${dueRevisions[0].subject}) today to keep recall strong.`,
        cta: 'Open Revision',
        to: '/revision-centre',
      })
    }
    if (openBacklog.length > 0) {
      items.push({
        id: 'backlog-open',
        priority: 'high',
        title: `${openBacklog.length} backlog chapter pending`,
        description: `Schedule "${openBacklog[0].chapter}" into your daily planner.`,
        cta: 'Clear Backlog',
        to: '/backlog',
      })
    }
    if (pendingTasks.length > 0) {
      items.push({
        id: 'task-pending',
        priority: 'info',
        title: `${pendingTasks.length} study task pending`,
        description: `Next up: "${pendingTasks[0].title}" (${pendingTasks[0].subject}).`,
        cta: 'View Planner',
        to: '/study-planner',
      })
    }
    if (exams.length > 0) {
      items.push({
        id: 'exam-live',
        priority: 'info',
        title: `Custom Exam: ${exams[0].title}`,
        description: `${exams[0].duration_minutes} min proctored test (${exams[0].total_marks} marks) is ready.`,
        cta: 'Start Exam',
        to: `/exam/${exams[0].id}`,
      })
    }
    if (items.length === 0) {
      items.push(
        {
          id: 'start-ncert',
          priority: 'high',
          title: 'Start NCERT Practice',
          description:
            'Solve a quick Physics, Chemistry, or Biology MCQ set to populate your accuracy analytics.',
          cta: 'Start Practice',
          to: '/ncert-practice',
        },
        {
          id: 'ask-ai',
          priority: 'info',
          title: 'Try AI NEET Tutor',
          description:
            'Ask any NCERT concept doubt and get step-by-step explanations powered by Gemini.',
          cta: 'Open AI Tutor',
          to: '/ai-tutor',
        },
      )
    }
    return items
  }, [dueRevisions, openBacklog, pendingTasks, exams])

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'Student'
  const activeRangeLabel =
    TIME_RANGES.find((r) => r.key === timeRange)?.label.toUpperCase() ??
    'LAST 7 DAYS'

  const lastChapter = useMemo(() => getLastPracticedChapter(), [])
  const todayPyqCount = useMemo(() => getTodayQuestionsCount(), [])
  const mistakeCount = useMemo(() => getMistakeBank().length, [])
  const streakState = useMemo(() => getStreakState(), [])
  const xpState = useMemo(() => getXpState(), [])
  const league = useMemo(
    () => getLeagueInfo(xpState.weeklyXp, xpState.totalXp),
    [xpState.weeklyXp, xpState.totalXp],
  )
  const last7Days = useMemo(() => {
    const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
    const activeSet = new Set(streakState.historyDates ?? [])
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      const iso = d.toISOString().slice(0, 10)
      return {
        iso,
        label: labels[d.getDay()],
        active: activeSet.has(iso),
        frozen: streakState.freezeUsedDate === iso,
      }
    })
  }, [streakState.historyDates, streakState.freezeUsedDate])
  const dailyPyqTarget = 50
  const dailyPyqPct = Math.min(
    100,
    Math.round((todayPyqCount / dailyPyqTarget) * 100),
  )

  const targetYear = profile?.neet_attempt_year ?? 2027
  const daysToNeet = useMemo(() => {
    const mayFirst = new Date(targetYear, 4, 1)
    const offset = (7 - mayFirst.getDay()) % 7
    const examDate = new Date(targetYear, 4, 1 + offset)
    const diff = Math.ceil(
      (examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    )
    return Math.max(0, diff)
  }, [targetYear])

  const [targetScore, setTargetScore] = useState<number>(() => {
    if (typeof window === 'undefined') return 650
    const saved = Number(window.localStorage.getItem('neetora-target-score'))
    return saved >= 500 && saved <= 720 ? saved : 650
  })

  const handleTargetScoreChange = (score: number) => {
    setTargetScore(score)
    try {
      window.localStorage.setItem('neetora-target-score', String(score))
    } catch {
      // ignore
    }
  }

  return (
    <AppShell
      hideDefaultHeader
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Busylamp Hero Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6b7280] dark:text-slate-400">
            NEETORA · TARGET NEET {profile?.neet_attempt_year ?? 2027} ·{' '}
            {profile?.preferred_language ?? 'English'}
          </p>
          <h1 className="mt-1 text-3xl tracking-tight sm:text-[34px]">
            <span className="font-bold">Welcome,</span>{' '}
            <span className="font-light text-[#4b5563] dark:text-slate-300">
              {firstName}
            </span>
          </h1>
          <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
            100% free, no login needed · {dailyGoalHours}h daily goal ·{' '}
            <span className="capitalize">
              {profile?.preparation_mode ?? 'self-study'}
            </span>{' '}
            mode
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/ncert-practice?mode=sprint"
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-teal-500"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>5-Min Daily Sprint</span>
          </Link>
          <Link
            to="/ncert-practice"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#27272a] dark:bg-violet-600 dark:hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Start Practicing Free</span>
          </Link>
          <Link
            to="/mock-tests"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/85 px-4 py-2.5 text-xs font-semibold text-[#111111] shadow-xs transition-colors hover:bg-white dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-100"
          >
            <span>Take a Mock Test</span>
          </Link>
          <div
            role="group"
            aria-label="Select time range"
            className="inline-flex flex-wrap rounded-full border border-white/90 bg-white/80 p-1 shadow-xs backdrop-blur-md dark:border-slate-700 dark:bg-[#0d152a]"
          >
            {TIME_RANGES.map((range) => {
              const isActive = timeRange === range.key
              return (
                <button
                  key={range.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setTimeRange(range.key)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#111111] text-white dark:bg-violet-600'
                      : 'text-[#52525b] hover:text-[#111111] dark:text-slate-300'
                  }`}
                >
                  {range.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* NEET Countdown + 5-Second Start Here Strip */}
      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/30 bg-teal-500/10 px-4 py-3.5 lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                NEET {targetYear} Countdown
              </p>
              <p className="text-lg font-bold tabular-nums text-[#111111] dark:text-white">
                {daysToNeet} Days Left
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              Goal:
            </span>
            {([600, 650, 680, 700] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => handleTargetScoreChange(sc)}
                className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums transition-colors ${
                  targetScore === sc
                    ? 'bg-teal-600 text-white'
                    : 'bg-white/80 text-slate-700 hover:bg-white dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {sc}+
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-7">
          <Link
            to="/ncert-practice"
            className="group flex items-center justify-between rounded-2xl border border-white/80 bg-white/85 px-4 py-3 text-[#111111] shadow-xs transition-all hover:border-teal-500/60 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                1 · Chapter PYQs
              </span>
              <p className="mt-0.5 text-xs font-bold">80 NCERT Chapters</p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-teal-600" aria-hidden="true" />
          </Link>

          <Link
            to="/ncert-practice?mode=sprint"
            className="group flex items-center justify-between rounded-2xl border border-white/80 bg-white/85 px-4 py-3 text-[#111111] shadow-xs transition-all hover:border-amber-500/60 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                2 · Quick Habit
              </span>
              <p className="mt-0.5 text-xs font-bold">5-Min Daily Sprint</p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600" aria-hidden="true" />
          </Link>

          <Link
            to="/mock-tests"
            className="group flex items-center justify-between rounded-2xl border border-white/80 bg-white/85 px-4 py-3 text-[#111111] shadow-xs transition-all hover:border-violet-500/60 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                3 · Full Exam
              </span>
              <p className="mt-0.5 text-xs font-bold">720-Mark NTA Mock</p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-violet-600" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Frosted Horizontal Status Strip */}
      <div className="mt-5">
        <StatusStrip profile={profile} />
      </div>

      {/* Quick Resume & Daily PYQ Target */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 px-4 py-3.5 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Daily PYQ Target</span>
            </div>
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
              {todayPyqCount} / {dailyPyqTarget} PYQs today
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-teal-500 transition-all"
                style={{ width: `${dailyPyqPct}%` }}
              />
            </div>
          </div>
          <span className="rounded-full bg-teal-500/15 px-2.5 py-1 text-xs font-bold tabular-nums text-teal-700 dark:text-teal-300">
            {dailyPyqPct}%
          </span>
        </div>

        <Link
          to={
            lastChapter
              ? `/ncert-practice?subject=${encodeURIComponent(lastChapter.subject)}&chapter=${encodeURIComponent(lastChapter.chapter)}`
              : '/ncert-practice?subject=Biology&chapter=The%20Living%20World'
          }
          className="group flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 px-4 py-3.5 text-[#111111] shadow-xs backdrop-blur-md transition-all hover:border-teal-500/50 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lastChapter ? 'Continue Practicing' : 'Quick Start'}</span>
            </div>
            <p className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
              {lastChapter ? lastChapter.chapter : 'The Living World (50 PYQs)'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lastChapter
                ? `${lastChapter.subject} · ${lastChapter.attempted}/${lastChapter.totalQuestions} solved`
                : 'Biology Class 11 · Instant NCERT Check'}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-teal-600" aria-hidden="true" />
        </Link>

        <Link
          to="/revision-centre"
          className="group flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 px-4 py-3.5 text-[#111111] shadow-xs backdrop-blur-md transition-all hover:border-amber-500/50 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
        >
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mistake Bank</span>
            </div>
            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
              {mistakeCount > 0 ? `${mistakeCount} Mistakes to Revise` : 'All Clear'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {mistakeCount > 0
                ? 'Review wrong PYQs with NCERT notes'
                : 'Wrong PYQs auto-save here'}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-amber-600" aria-hidden="true" />
        </Link>
      </div>

      {/* Duolingo-style 7-Day Streak + XP Weekly League */}
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 px-4 py-3.5 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-[#0d152a]">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Flame className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                <span className="tabular-nums">{streakState.streakDays}-Day Streak</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                <Shield className="h-3 w-3" aria-hidden="true" />
                <span>{streakState.freezes ?? 1} Freeze</span>
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Hit 50 PYQs/day to earn an extra Streak Freeze
            </p>
          </div>
          <div className="flex items-center gap-1.5" aria-label="7-day streak calendar">
            {last7Days.map((day) => (
              <div key={day.iso} className="flex flex-col items-center gap-1">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                    day.active
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : day.frozen
                        ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {day.active ? '✓' : day.frozen ? 'F' : day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/85 px-4 py-3.5 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>{league.tier} League · {league.rankTitle}</span>
              </span>
              <span className="text-xs font-bold tabular-nums text-slate-800 dark:text-slate-100">
                {xpState.weeklyXp} / {league.nextTierXp} XP
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-violet-600 transition-all"
                style={{
                  width: `${Math.min(100, Math.round((xpState.weeklyXp / league.nextTierXp) * 100))}%`,
                }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Total Earned: <strong className="tabular-nums">{xpState.totalXp} XP</strong> · +10 XP per correct PYQ
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-40 animate-pulse rounded-[20px] bg-white/70 dark:bg-[#0d152a]"
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Center 8 Columns */}
          <div className="space-y-6 xl:col-span-8">
            {/* 3x2 Matte Pastel-Gradient KPI Grid */}
            <section aria-labelledby="kpi-section-title">
              <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="kpi-section-title"
                  className="text-xl tracking-tight"
                >
                  <span className="font-bold">Your</span>{' '}
                  <span className="font-light text-[#4b5563] dark:text-slate-300">
                    progress
                  </span>
                </h2>
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-slate-400">
                  PHYSICS, CHEMISTRY &amp; BIOLOGY · {activeRangeLabel}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                {kpiCards.map((card) => (
                  <article
                    key={card.id}
                    className="relative flex min-h-[148px] flex-col justify-between rounded-[20px] border border-slate-200/80 bg-white/95 p-4.5 text-[#111111] shadow-[0_8px_24px_-16px_rgba(17,19,21,0.12)] transition-all hover:border-teal-500/40 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                        {card.title}
                      </h3>
                      <Link
                        to={card.to}
                        aria-label={`Open ${card.title}`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[#111111] transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center gap-2">
                        <span className="font-kpi-display text-[30px] leading-none font-bold text-[#111111] dark:text-white">
                          {card.value}
                        </span>
                        <span className="rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-700 dark:text-teal-300">
                          {card.badge}
                        </span>
                      </div>
                      <p className="mt-2 truncate text-[11px] text-slate-600 dark:text-slate-400">
                        {card.caption}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Wide White Subject Modules Table */}
            <section className="rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-6 dark:bg-[#0d152a]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl tracking-tight">
                    <span className="font-bold">Subject</span>{' '}
                    <span className="font-light text-[#4b5563] dark:text-slate-300">
                      modules now
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6b7280] dark:text-slate-400">
                    Live progress from your practice sets &amp; study sessions
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d9f53b] px-3 py-1 text-xs font-semibold text-[#111111]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#111111]"
                  />
                  <span>Active</span>
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {(['All', ...SUBJECTS] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSubjectFilter(tab)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      subjectFilter === tab
                        ? 'bg-[#111111] text-white dark:bg-violet-600'
                        : 'bg-[#f4f5f6] text-[#52525b] hover:bg-[#e5e7eb] dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {tab === 'All' ? 'All subjects' : tab}
                  </button>
                ))}
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[500px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#f1f5f9] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:border-slate-800 dark:text-slate-300">
                      <th className="pb-2.5 pr-4">Subject</th>
                      <th className="pb-2.5 pr-4">Accuracy</th>
                      <th className="pb-2.5 pr-4">Hours Logged</th>
                      <th className="pb-2.5 pr-4">Pending Tasks</th>
                      <th className="pb-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f5f9] text-sm dark:divide-slate-800">
                    {subjectRows.map((row) => (
                      <tr key={row.subject}>
                        <td className="py-3.5 pr-4 font-semibold">
                          {row.subject}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="rounded-full bg-[#f4f5f6] px-2.5 py-0.5 text-xs font-semibold dark:bg-slate-800">
                            {row.accuracy !== null ? `${row.accuracy}%` : '—'}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#52525b] dark:text-slate-400">
                          {row.hours} hrs
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#52525b] dark:text-slate-400">
                          {row.pendingCount}
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            to="/ncert-practice"
                            className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-3 py-1 text-xs font-medium text-white hover:bg-[#27272a] dark:bg-violet-600"
                          >
                            <span>Practice</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right 4-Column Rail: Needs Attention */}
          <aside className="flex h-full flex-col rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-6 xl:col-span-4 dark:bg-[#0d152a]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl tracking-tight">
                  <span className="font-bold">Needs</span>{' '}
                  <span className="font-light text-[#4b5563] dark:text-slate-300">
                    attention
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-[#6b7280] dark:text-slate-400">
                  Smart recommendations &amp; upcoming actions
                </p>
              </div>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#111111] px-1.5 text-xs font-semibold text-white dark:bg-violet-600">
                {attentionFeed.length}
              </span>
            </div>

            <ul className="mt-5 divide-y divide-[#f1f5f9] dark:divide-slate-800">
              {attentionFeed.map((item) => {
                const isHigh = item.priority === 'high'
                return (
                  <li key={item.id} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          isHigh
                            ? 'bg-[#fde2e1] text-[#dc2626]'
                            : 'bg-[#f3f4f6] text-[#4b5563] dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {isHigh ? (
                          <AlertTriangle className="h-4 w-4" />
                        ) : (
                          <Info className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[13px] font-semibold">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#6b7280] dark:text-slate-400">
                          {item.description}
                        </p>
                        <Link
                          to={item.to}
                          className={`mt-3 inline-flex rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
                            isHigh
                              ? 'bg-[#111111] text-white hover:bg-[#27272a] dark:bg-violet-600'
                              : 'border border-[#e5e7eb] bg-white text-[#111111] hover:bg-[#f9fafb] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {item.cta}
                        </Link>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </aside>
        </div>
      )}
    </AppShell>
  )
}
