import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Flame,
  Info,
  Plus,
  Shield,
  Trophy,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatusStrip } from '../components/dashboard/StatusStrip'
import { AppShell } from '../components/layout/AppShell'
import { NumberOdometer } from '../components/ui/NumberOdometer'
import { TactileStepper } from '../components/ui/TactileStepper'
import { TextDecode } from '../components/ui/TextDecode'
import { DepthCarousel } from '../components/ui/DepthCarousel'
import { QuickResumeCard } from '../components/ui/QuickResumeCard'
import { LoFiFocusToggle } from '../components/ui/LoFiFocusToggle'
import { StudyBadgesWidget } from '../components/ui/StudyBadgesWidget'
import { ActivityHeatmap } from '../components/ui/ActivityHeatmap'
import { DailyNcertFact } from '../components/ui/DailyNcertFact'
import { AnnouncementsBanner } from '../components/student/AnnouncementsBanner'
import { StudentBatchBadge } from '../components/student/StudentBatchBadge'
import { StudyReminderBanner } from '../components/student/StudyReminderBanner'
import { WeeklyReportCard } from '../components/student/WeeklyReportCard'
import { ForestFocusWidget } from '../components/forest/ForestFocusWidget'
import { getDailyActivityLog } from '../services/dailyActivityLog'
import { useAuth } from '../context/AuthContext'
import { TIME_RANGES, type TimeRangeKey } from '../data/dashboardContent'
import { fetchPublishedExams } from '../services/examService'
import {
  getLeagueInfo,
  getLocalStudySessions,
  getLocalStudyTasks,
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
  const prefersReducedMotion = useReducedMotion()
  const { user, profile } = useAuth()
  const [dashTab, setDashTab] = useState<'today' | 'progress' | 'subjects'>('today')
  const [tabDirection, setTabDirection] = useState<1 | -1>(1)

  const handleTabChange = (next: 'today' | 'progress' | 'subjects') => {
    const order = { today: 0, progress: 1, subjects: 2 } as const
    setTabDirection(order[next] >= order[dashTab] ? 1 : -1)
    setDashTab(next)
  }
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
  const [customGoalHours] = useState<number>(() => {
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
  const [showSecondary, setShowSecondary] = useState(false)
  const dailyGoalHours = customGoalHours

  const [localDailyLog, setLocalDailyLog] = useState<Record<string, number>>(() => getDailyActivityLog())

  useEffect(() => {
    const sync = () => setLocalDailyLog(getDailyActivityLog())
    window.addEventListener('neetora-daily-activity-updated', sync)
    return () => window.removeEventListener('neetora-daily-activity-updated', sync)
  }, [])

  const dailyActivityCounts = useMemo(() => {
    const map: Record<string, number> = { ...localDailyLog }
    const add = (rawDate: string | null | undefined, amount: number) => {
      const key = (rawDate || '').slice(0, 10)
      if (!key || amount <= 0) return
      map[key] = (map[key] ?? 0) + amount
    }

    for (const s of sessions) {
      const amount =
        s.questions_solved > 0
          ? s.questions_solved
          : Math.max(1, Math.round((s.duration_minutes || 0) / 5))
      add(s.session_date || s.created_at, amount)
    }
    for (const p of practices) {
      add(p.created_at, Math.max(1, p.total_questions || 0))
    }
    for (const t of tasks) {
      if (t.status === 'completed') {
        add(t.scheduled_date || t.created_at, 1)
      }
    }
    for (const r of revisions) {
      if (r.last_reviewed_at) {
        add(r.last_reviewed_at, 1)
      }
    }
    for (const b of backlog) {
      if (b.status === 'cleared') {
        add(b.created_at, 1)
      }
    }
    return map
  }, [localDailyLog, sessions, practices, tasks, revisions, backlog])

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

  const todayPyqCount = useMemo(() => getTodayQuestionsCount(), [])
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
      <AnnouncementsBanner />
      <StudentBatchBadge userId={user?.id} />
      <StudyReminderBanner
        exams={exams}
        todayMinutes={todayMinutes}
        totalQsToday={totalQuestionsSolved}
      />
      {/* Concept 1 + 3: Compact Editorial Header */}
      <header className="border-b border-[#E3E9E5] pb-5 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#087F70] dark:text-emerald-400">
            <TextDecode text={`NEET ${targetYear} · ${daysToNeet}d left`} />
          </p>
          <span className="text-[11px] text-[#626B67] dark:text-slate-400">
            No login needed
          </span>
        </div>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#171B1A] sm:text-3xl dark:text-white">
          Welcome, <span className="font-medium text-[#434D48] dark:text-slate-300">{firstName}</span>
        </h1>
      </header>

      {/* Concept 3: Command-First Daily Target & Primary Actions (Open Editorial Section) */}
      <section className="border-b border-[#D5DFD9] py-5 dark:border-slate-800">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#434D48] dark:text-slate-400">
              Today&apos;s Study Target
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#171B1A] dark:text-white">
                <NumberOdometer value={todayPyqCount} /> <span className="text-base font-medium text-[#434D48] dark:text-slate-300">/ {dailyPyqTarget} Qs</span>
              </span>
              <TactileStepper
                compact
                value={dailyPyqTarget}
                min={10}
                max={200}
                step={10}
                decreaseLabel="Decrease daily question target"
                increaseLabel="Increase daily question target"
                onChange={(next) => {
                  setDailyPyqTarget(next)
                  try {
                    localStorage.setItem('neetora_daily_q_target', String(next))
                  } catch {}
                }}
              />
            </div>
          </div>
          <span className="text-sm font-semibold tabular-nums text-[#087F70] dark:text-emerald-400">
            <NumberOdometer value={dailyPyqPct} suffix="%" />
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#D5E2DC] dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-[#087F70] transition-all dark:bg-emerald-500"
            style={{ width: `${dailyPyqPct}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <Link
            to="/ncert-practice"
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#087F70] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C] sm:flex-initial"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Start Practice</span>
          </Link>
          <Link
            to="/ncert-practice?mode=sprint"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD6D0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#087F70] transition-colors hover:bg-[#D9F0E8]/60 dark:border-slate-700 dark:bg-transparent dark:text-emerald-300 dark:hover:bg-emerald-950/30"
          >
            <Zap className="h-3.5 w-3.5 text-[#F28C28]" aria-hidden="true" />
            <span>5-Min Sprint</span>
          </Link>
          <LoFiFocusToggle />
        </div>
      </section>

      {/* Clean View Switcher (Editorial Underline Tabs) */}
      <div className="mt-4 border-b border-[#D5DFD9] dark:border-slate-800">
        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="flex gap-6 overflow-x-auto"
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
              onClick={() => handleTabChange(t.id)}
              className={`cursor-pointer border-b-2 pb-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                dashTab === t.id
                  ? 'border-[#087F70] text-[#087F70] dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-[#2E3732] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
      {dashTab === 'today' && (
        <motion.div
          key="dash-today"
          initial={prefersReducedMotion ? false : { opacity: 0, x: tabDirection * 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: -tabDirection * 12 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 space-y-5"
        >
          {/* First-time User Editorial Onboarding OR Active Status Strip */}
          {isFirstTimeUser ? (
            <section className="divide-y divide-[#D5DFD9] border-b border-[#D5DFD9] dark:divide-slate-800 dark:border-slate-800">
              <div className="pb-3.5">
                <h2 className="text-base font-bold text-[#171B1A] dark:text-white">
                  Get Started
                </h2>
                <p className="mt-1 text-sm text-[#2E3732] dark:text-slate-300">
                  Solve your first set to unlock progress analytics.
                </p>
              </div>
              <Link
                to="/ncert-practice"
                className="flex items-center justify-between py-3.5 text-sm transition-colors hover:text-[#087F70] dark:hover:text-emerald-400"
              >
                <div>
                  <span className="font-semibold text-[#171B1A] dark:text-white">1. Pick an NCERT Chapter</span>
                  <p className="mt-0.5 text-[13px] text-[#2E3732] dark:text-slate-300">80 chapters across Bio, Chem &amp; Physics</p>
                </div>
                <span className="shrink-0 font-semibold text-[#087F70] dark:text-emerald-400">Open →</span>
              </Link>
              <Link
                to="/ncert-practice?mode=sprint"
                className="flex items-center justify-between py-3.5 text-sm transition-colors hover:text-[#087F70] dark:hover:text-emerald-400"
              >
                <div>
                  <span className="font-semibold text-[#171B1A] dark:text-white">2. Try 5-Min Sprint</span>
                  <p className="mt-0.5 text-[13px] text-[#2E3732] dark:text-slate-300">10 mixed PYQs to start your streak</p>
                </div>
                <span className="shrink-0 font-semibold text-[#087F70] dark:text-emerald-400">Start →</span>
              </Link>
              <Link
                to="/mock-tests"
                className="flex items-center justify-between py-3.5 text-sm transition-colors hover:text-[#087F70] dark:hover:text-emerald-400"
              >
                <div>
                  <span className="font-semibold text-[#171B1A] dark:text-white">3. Take a Mini Mock</span>
                  <p className="mt-0.5 text-[13px] text-[#2E3732] dark:text-slate-300">NTA-pattern timer with instant score</p>
                </div>
                <span className="shrink-0 font-semibold text-[#087F70] dark:text-emerald-400">Go →</span>
              </Link>
              <Link
                to="/3d-lab"
                className="flex items-center justify-between py-3.5 text-sm transition-colors hover:text-[#087F70] dark:hover:text-emerald-400"
              >
                <div>
                  <span className="font-semibold text-[#171B1A] dark:text-white">4. Explore 3D Lab</span>
                  <p className="mt-0.5 text-[13px] text-[#2E3732] dark:text-slate-300">Rotate 13 NCERT VSEPR molecule shapes in 3D</p>
                </div>
                <span className="shrink-0 font-semibold text-[#087F70] dark:text-emerald-400">Open →</span>
              </Link>
            </section>
          ) : (
            <StatusStrip profile={profile} />
          )}

          {/* Compact Editorial Recommended Next List */}
          <section className="divide-y divide-[#D5DFD9] border-b border-[#D5DFD9] dark:divide-slate-800 dark:border-slate-800">
            <div className="flex items-center justify-between pb-2.5">
              <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#2E3732] dark:text-slate-300">
                Recommended Next
              </h2>
              <span className="text-xs font-semibold tabular-nums text-[#087F70] dark:text-emerald-400">
                {attentionFeed.length}
              </span>
            </div>
            {attentionFeed.slice(0, 3).map((item, idx) => {
              const isHigh = item.priority === 'high'
              return (
                <motion.div
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.2, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }
                  }
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        isHigh
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-slate-100 text-[#4b5563] dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                        {isHigh ? (
                          <AlertTriangle className="h-4 w-4" />
                        ) : (
                          <Info className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-[13px] text-[#2E3732] dark:text-slate-300">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={item.to}
                      className="shrink-0 rounded-full bg-[#087F70] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#06695C] dark:bg-[#087F70]"
                    >
                      {item.cta}
                    </Link>
                  </motion.div>
                )
              })}
          </section>
        </motion.div>
      )}

      {dashTab === 'progress' && (
        <motion.div
          key="dash-progress"
          initial={prefersReducedMotion ? false : { opacity: 0, x: tabDirection * 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: -tabDirection * 12 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 space-y-6"
        >
          {/* Streak + XP League */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-white/85 bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-[#19221E]">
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

            <div className="rounded-[22px] border border-white/85 bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-[#19221E]">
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
                className="inline-flex flex-wrap rounded-full border border-white/90 bg-white/80 p-1 shadow-xs dark:border-slate-700 dark:bg-[#19221E]"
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
                          ? 'bg-[#087F70] text-white dark:bg-[#087F70]'
                          : 'text-[#52525b] hover:text-[#111111] dark:hover:text-[#F1F5F2] dark:text-slate-300'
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
                    className="h-36 animate-pulse rounded-[20px] bg-white/70 dark:bg-[#19221E]"
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="sm:hidden">
                  <DepthCarousel
                    items={kpiCards}
                    getKey={(card) => card.id}
                    ariaLabel="Study KPI cards"
                    renderItem={(card) => (
                      <article className="flex min-h-[140px] flex-col justify-between rounded-[20px] border border-slate-200/80 bg-white/95 p-5 text-[#111111] shadow-xs dark:border-slate-800 dark:bg-[#19221E] dark:text-white">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                            {card.title}
                          </h3>
                          <Link
                            to={card.to}
                            aria-label={`Open ${card.title}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[#111111] transition-colors hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
                    )}
                  />
                </div>
                <div className="hidden gap-4 sm:grid sm:grid-cols-2 xl:grid-cols-3">
                  {kpiCards.map((card) => (
                    <article
                      key={card.id}
                      className="flex min-h-[140px] flex-col justify-between rounded-[20px] border border-slate-200/80 bg-white/95 p-5 text-[#111111] shadow-xs transition-all hover:border-teal-500/40 dark:border-slate-800 dark:bg-[#19221E] dark:text-white"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                          {card.title}
                        </h3>
                        <Link
                          to={card.to}
                          aria-label={`Open ${card.title}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[#111111] transition-colors hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
              </>
            )}
          </section>
        </motion.div>
      )}

      {dashTab === 'subjects' && (
        <motion.section
          key="dash-subjects"
          initial={prefersReducedMotion ? false : { opacity: 0, x: tabDirection * 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: -tabDirection * 12 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 rounded-[22px] bg-white p-6 shadow-xs dark:bg-[#19221E]"
        >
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
                      ? 'bg-emerald-600 text-white shadow-xs'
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
                        className="inline-flex items-center gap-1 rounded-full bg-[#087F70] px-3 py-1 text-xs font-medium text-white hover:bg-[#06695C] dark:bg-[#087F70]"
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
        </motion.section>
      )}
      </AnimatePresence>
      <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setShowSecondary((s) => !s)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#087F70] hover:underline dark:text-emerald-400"
        >
          <span>
            {showSecondary
              ? '▴ Hide Plant Growth, Badges & Activity'
              : '▾ Show Plant Growth, Badges & Activity'}
          </span>
        </button>

        {showSecondary && (
          <div className="mt-4 grid min-w-0 items-stretch gap-4 lg:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-4">
              <QuickResumeCard />
              <DailyNcertFact />
            </div>
            <div className="flex min-w-0 flex-col gap-4">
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
              <WeeklyReportCard
                studentName={firstName}
                dailyCounts={dailyActivityCounts}
                completedTasksCount={tasks.filter((t) => t.status === 'completed').length}
                bestAccuracyPct={(() => {
                  const total = practices.reduce((s, p) => s + p.total_questions, 0)
                  const correct = practices.reduce((s, p) => s + p.correct_count, 0)
                  return total > 0 ? Math.round((correct / total) * 100) : null
                })()}
              />
            </div>
            <div className="min-w-0">
              <ForestFocusWidget />
            </div>
            <div className="min-w-0 lg:col-span-3">
              <ActivityHeatmap dailyCounts={dailyActivityCounts} />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
