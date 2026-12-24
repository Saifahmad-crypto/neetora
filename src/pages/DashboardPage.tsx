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
  Trophy,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { QuickPyqPreview } from '../components/dashboard/QuickPyqPreview'
import { DailyChallengeCard } from '../components/dashboard/DailyChallengeCard'
import { WeakChaptersCard } from '../components/dashboard/WeakChaptersCard'
import { MilestoneBadgesCard } from '../components/dashboard/MilestoneBadgesCard'
import { ExamCountdownCard } from '../components/dashboard/ExamCountdownCard'
import { StatusStrip } from '../components/dashboard/StatusStrip'
import { TodayPlantWidget } from '../components/forest/StudyForestSection'
import { AppShell } from '../components/layout/AppShell'
import { QuickResumeCard } from '../components/ui/QuickResumeCard'
import { LoFiFocusToggle } from '../components/ui/LoFiFocusToggle'
import { StudyBadgesWidget } from '../components/ui/StudyBadgesWidget'
import { ActivityHeatmap } from '../components/ui/ActivityHeatmap'
import { DailyNcertFact } from '../components/ui/DailyNcertFact'
import { useAuth } from '../context/AuthContext'
import { TIME_RANGES, type TimeRangeKey } from '../data/dashboardContent'
import { fetchPublishedExams } from '../services/examService'
import {
  getLastPracticedChapter,
  getLeagueInfo,
  getLocalStudySessions,
  getLocalStudyTasks,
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
  const [dashTab, setDashTab] = useState<'today' | 'progress' | 'subjects'>('today')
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

  const tasks = useMemo(
    () => (user ? (data?.tasks ?? []) : getLocalStudyTasks()),
    [user, data?.tasks],
  )
  const sessions = useMemo(
    () => (user ? (data?.sessions ?? []) : getLocalStudySessions()),
    [user, data?.sessions],
  )
  const practices = useMemo(() => data?.practices ?? [], [data?.practices])
  const revisions = useMemo(() => data?.revisions ?? [], [data?.revisions])
  const backlog = useMemo(() => data?.backlog ?? [], [data?.backlog])
  const exams = useMemo(() => data?.exams ?? [], [data?.exams])

  const [todayStr] = useState(() => new Date().toISOString().slice(0, 10))
  const [nowMs] = useState(() => Date.now())
  const [customGoalHours, setCustomGoalHours] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('neetora_daily_goal_hours')
      return saved ? Number(saved) : (profile?.daily_study_hours ?? 6)
    } catch {
      return profile?.daily_study_hours ?? 6
    }
  })
  const [dailyPyqTarget, setDailyPyqTarget] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('neetora_daily_q_target')
      return saved ? Number(saved) : 50
    } catch {
      return 50
    }
  })
  const dailyGoalHours = customGoalHours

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
      (examDate.getTime() - nowMs) / (1000 * 60 * 60 * 24),
    )
    return Math.max(0, diff)
  }, [targetYear, nowMs])

  const isFirstTimeUser = totalQuestionsSolved === 0 && todayPyqCount === 0

  return (
    <AppShell
      hideDefaultHeader
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Clean Hero Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6b7280] dark:text-slate-400">
            TARGET NEET {targetYear} · {daysToNeet} DAYS LEFT
          </p>
          <h1 className="mt-1 text-3xl tracking-tight sm:text-[34px]">
            <span className="font-bold">Welcome,</span>{' '}
            <span className="font-light text-[#4b5563] dark:text-slate-300">
              {firstName}
            </span>
          </h1>
          <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
            No login needed. Optional login to sync progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            <span className="text-slate-500">Today&apos;s Target:</span>
            <button
              type="button"
              onClick={() => {
                const next = Math.max(1, dailyGoalHours - 1)
                setCustomGoalHours(next)
                try {
                  localStorage.setItem('neetora_daily_goal_hours', String(next))
                } catch {}
              }}
              className="rounded px-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              −
            </button>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {dailyGoalHours}h
            </span>
            <button
              type="button"
              onClick={() => {
                const next = Math.min(16, dailyGoalHours + 1)
                setCustomGoalHours(next)
                try {
                  localStorage.setItem('neetora_daily_goal_hours', String(next))
                } catch {}
              }}
              className="rounded px-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              +
            </button>
          </div>
          <LoFiFocusToggle />
          <Link
            to="/ncert-practice?mode=sprint"
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-teal-500"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>5-Min Sprint</span>
          </Link>
          <Link
            to="/ncert-practice"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#27272a] dark:bg-violet-600 dark:hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Start Practicing</span>
          </Link>
        </div>
      </div>

      {/* Clean View Switcher */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="inline-flex rounded-full border border-white/90 bg-white/80 p-1 shadow-xs backdrop-blur-md dark:border-slate-700 dark:bg-[#0d152a]"
        >
          {(
            [
              { id: 'today', label: 'Today' },
              { id: 'progress', label: 'Progress & League' },
              { id: 'subjects', label: 'Subjects' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={dashTab === t.id}
              onClick={() => setDashTab(t.id)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                dashTab === t.id
                  ? 'bg-[#111111] text-white dark:bg-violet-600'
                  : 'text-[#52525b] hover:text-[#111111] dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {dashTab === 'today' && (
        <div className="mt-6 space-y-6">
          {/* Core 3 Action Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Link
              to={
                lastChapter
                  ? `/ncert-practice?subject=${encodeURIComponent(lastChapter.subject)}&chapter=${encodeURIComponent(lastChapter.chapter)}`
                  : '/ncert-practice?subject=Biology&chapter=The%20Living%20World'
              }
              className="group flex flex-col justify-between rounded-[22px] border border-white/85 bg-white/90 p-6 text-[#111111] shadow-xs transition-all hover:border-teal-500/50 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lastChapter ? 'Continue Chapter' : 'Quick Start'}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-teal-600" aria-hidden="true" />
              </div>
              <div className="mt-4">
                <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                  {lastChapter ? lastChapter.chapter : 'The Living World'}
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  {lastChapter
                    ? `${lastChapter.subject} · ${lastChapter.attempted}/${lastChapter.totalQuestions} solved`
                    : '50 NCERT PYQs · Instant check'}
                </p>
              </div>
            </Link>

            <div className="flex flex-col justify-between rounded-[22px] border border-white/85 bg-white/90 p-6 shadow-xs dark:border-slate-800 dark:bg-[#0d152a]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Today&apos;s Target</span>
                </span>
                <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-xs font-bold tabular-nums text-teal-700 dark:text-teal-300">
                  {dailyPyqPct}%
                </span>
              </div>
              <div className="mt-4">
                <p className="text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {todayPyqCount} / {dailyPyqTarget} Questions
                  <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        const next = Math.max(10, dailyPyqTarget - 10)
                        setDailyPyqTarget(next)
                        try {
                          localStorage.setItem('neetora_daily_q_target', String(next))
                        } catch {}
                      }}
                      className="rounded bg-slate-100 px-1.5 py-0.5 hover:bg-slate-200 dark:bg-slate-800"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        const next = Math.min(200, dailyPyqTarget + 10)
                        setDailyPyqTarget(next)
                        try {
                          localStorage.setItem('neetora_daily_q_target', String(next))
                        } catch {}
                      }}
                      className="rounded bg-slate-100 px-1.5 py-0.5 hover:bg-slate-200 dark:bg-slate-800"
                    >
                      +
                    </button>
                  </span>
                </p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all"
                    style={{ width: `${dailyPyqPct}%` }}
                  />
                </div>
              </div>
            </div>

            <Link
              to="/revision-centre"
              className="group flex flex-col justify-between rounded-[22px] border border-white/85 bg-white/90 p-6 text-[#111111] shadow-xs transition-all hover:border-amber-500/50 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span>Mistake Bank</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600" aria-hidden="true" />
              </div>
              <div className="mt-4">
                <p className="text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {mistakeCount > 0 ? `${mistakeCount} to Revise` : 'All Clear'}
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  {mistakeCount > 0
                    ? 'Quiz your wrong PYQs'
                    : 'Wrong answers save here'}
                </p>
              </div>
            </Link>
          </div>

          {/* First-time User Welcome Guide OR Active Status Strip */}
          {isFirstTimeUser ? (
            <section className="rounded-[22px] border border-black/[0.08] bg-white p-6 dark:border-slate-800 dark:bg-[#0d152a]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#111111] dark:text-white">
                    Start in 3 Simple Steps
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6b7280] dark:text-slate-400">
                    Your full progress analytics will appear here once you solve your first set.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d9f53b] px-3 py-1 text-[11px] font-semibold text-[#111111]">
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                  {daysToNeet} days to NEET
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Link
                  to="/ncert-practice"
                  className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 transition hover:border-teal-500/60 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-600">
                    Step 1
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#111111] dark:text-white">
                    Pick a Chapter
                  </p>
                  <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
                    80 NCERT chapters across Bio, Chem &amp; Physics.
                  </p>
                </Link>

                <Link
                  to="/ncert-practice?mode=sprint"
                  className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 transition hover:border-teal-500/60 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-600">
                    Step 2
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#111111] dark:text-white">
                    Try 5-Min Sprint
                  </p>
                  <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
                    Solve 10 mixed PYQs to build your daily streak.
                  </p>
                </Link>

                <Link
                  to="/mock-tests"
                  className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 transition hover:border-teal-500/60 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-600">
                    Step 3
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#111111] dark:text-white">
                    Take a Mini Mock
                  </p>
                  <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
                    NTA-pattern timer with instant score &amp; rank estimate.
                  </p>
                </Link>
              </div>
            </section>
          ) : (
            <StatusStrip profile={profile} />
          )}

          {/* Small Today's Plant Forest Widget */}
          <TodayPlantWidget />

          {/* Interactive Real NEET PYQ Sample */}
          <ExamCountdownCard />
          <DailyChallengeCard />
          <WeakChaptersCard />
          <MilestoneBadgesCard />
          <QuickPyqPreview />

          {/* Compact Needs Attention */}
          <section className="rounded-[22px] bg-white/95 p-6 shadow-xs dark:bg-[#0d152a]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#111111] dark:text-white">
                  Recommended Next
                </h2>
                <p className="text-xs text-[#6b7280] dark:text-slate-400">
                  Focused actions based on your recent activity
                </p>
              </div>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#111111] px-2 text-xs font-semibold text-white dark:bg-violet-600">
                {attentionFeed.length}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {attentionFeed.slice(0, 4).map((item) => {
                const isHigh = item.priority === 'high'
                return (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-black/[0.05] bg-[#f8f9fa] p-4 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          isHigh
                            ? 'bg-[#fde2e1] text-[#dc2626]'
                            : 'bg-white text-[#4b5563] dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {isHigh ? (
                          <AlertTriangle className="h-4 w-4" />
                        ) : (
                          <Info className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <h3 className="text-[13px] font-semibold text-[#111111] dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#6b7280] dark:text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={item.to}
                      className="shrink-0 rounded-full bg-[#111111] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#27272a] dark:bg-violet-600"
                    >
                      {item.cta}
                    </Link>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      )}

      {dashTab === 'progress' && (
        <div className="mt-6 space-y-6">
          {/* Streak + XP League */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-white/85 bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d152a]">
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
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Hit {dailyPyqTarget} Questions/day to earn an extra Streak Freeze
                </p>
              </div>
              <div className="flex items-center gap-1.5" aria-label="7-day streak calendar">
                {last7Days.map((day) => (
                  <span
                    key={day.iso}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                      day.active
                        ? 'bg-amber-500 text-white'
                        : day.frozen
                          ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {day.active ? '✓' : day.frozen ? 'F' : day.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[22px] border border-white/85 bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d152a]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                  <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span>{league.tier} League · {league.rankTitle}</span>
                </span>
                <span className="text-xs font-bold tabular-nums text-slate-800 dark:text-slate-100">
                  {xpState.weeklyXp} / {league.nextTierXp} XP
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((xpState.weeklyXp / league.nextTierXp) * 100))}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                Total Earned: <strong className="tabular-nums">{xpState.totalXp} XP</strong> · +10 XP per correct PYQ
              </p>
            </div>
          </div>

          <section aria-labelledby="kpi-section-title">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="kpi-section-title" className="text-lg font-bold tracking-tight">
                  Your Progress
                </h2>
                <p className="text-[11px] text-[#6b7280] dark:text-slate-400">
                  {activeRangeLabel}
                </p>
              </div>
              <div
                role="group"
                aria-label="Select time range"
                className="inline-flex flex-wrap rounded-full border border-white/90 bg-white/80 p-1 shadow-xs dark:border-slate-700 dark:bg-[#0d152a]"
              >
                {TIME_RANGES.map((range) => {
                  const isActive = timeRange === range.key
                  return (
                    <button
                      key={range.key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setTimeRange(range.key)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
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

            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-36 animate-pulse rounded-[20px] bg-white/70 dark:bg-[#0d152a]"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {kpiCards.map((card) => (
                  <article
                    key={card.id}
                    className="flex min-h-[140px] flex-col justify-between rounded-[20px] border border-slate-200/80 bg-white/95 p-5 text-[#111111] shadow-xs transition-all hover:border-teal-500/40 dark:border-slate-800 dark:bg-[#0d152a] dark:text-white"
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
                        <span className="font-kpi-display text-[28px] leading-none font-bold text-[#111111] dark:text-white">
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
            )}
          </section>
        </div>
      )}

      {dashTab === 'subjects' && (
        <section className="mt-6 rounded-[22px] bg-white p-6 shadow-xs dark:bg-[#0d152a]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                Subject Modules
              </h2>
              <p className="mt-0.5 text-xs text-[#6b7280] dark:text-slate-400">
                Live accuracy, logged hours &amp; pending tasks across Physics, Chemistry, and Biology
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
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
                    <td className="py-3.5 pr-4 font-semibold">{row.subject}</td>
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
      )}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <QuickResumeCard />
        <StudyBadgesWidget
          questionsSolved={(() => {
            try {
              const raw = localStorage.getItem('neetora_biohack_progress_v1')
              return raw ? Object.keys(JSON.parse(raw)).length : 0
            } catch {
              return 0
            }
          })()}
          streakDays={1}
          accuracyPct={85}
        />
        <ActivityHeatmap dailyCounts={{}} />
      </div>
      <div className="mt-4">
        <DailyNcertFact />
      </div>
    </AppShell>
  )
}
