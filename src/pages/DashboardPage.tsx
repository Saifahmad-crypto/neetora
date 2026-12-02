import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  ArrowUpRight,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { fetchPublishedExams } from '../services/examService'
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

const QUICK_MODULES = [
  {
    title: 'Study Planner',
    desc: 'Daily tasks & study blocks',
    to: '/study-planner',
    icon: CalendarDays,
    accent: 'from-violet-600/20 to-violet-500/5 border-violet-500/25',
  },
  {
    title: 'Test & Analytics',
    desc: 'Proctored exams & accuracy',
    to: '/test-analytics',
    icon: BarChart3,
    accent: 'from-teal-500/20 to-teal-500/5 border-teal-500/25',
  },
  {
    title: 'Revision Centre',
    desc: 'Spaced-repetition recall',
    to: '/revision-centre',
    icon: RotateCcw,
    accent: 'from-violet-600/20 to-teal-500/5 border-violet-500/25',
  },
  {
    title: 'NCERT Practice',
    desc: 'Chapter MCQs (+4 / -1)',
    to: '/ncert-practice',
    icon: BookOpen,
    accent: 'from-teal-500/20 to-violet-500/5 border-teal-500/25',
  },
  {
    title: 'AI NEET Tutor',
    desc: 'Gemini NCERT doubt solver',
    to: '/ai-tutor',
    icon: Bot,
    accent: 'from-violet-600/25 to-teal-500/15 border-violet-500/30',
  },
  {
    title: 'Notes & Formulas',
    desc: 'Personal formula bank',
    to: '/notes-bank',
    icon: BookMarked,
    accent: 'from-slate-500/15 to-slate-500/5 border-slate-500/25',
  },
  {
    title: 'Backlog Manager',
    desc: 'Clear pending chapters',
    to: '/backlog',
    icon: Archive,
    accent: 'from-amber-500/15 to-amber-500/5 border-amber-500/25',
  },
] as const

export function DashboardPage() {
  const { user, profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [practices, setPractices] = useState<PracticeAttempt[]>([])
  const [revisions, setRevisions] = useState<RevisionItem[]>([])
  const [backlog, setBacklog] = useState<BacklogItem[]>([])
  const [exams, setExams] = useState<Exam[]>([])

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    let active = true
    Promise.all([
      fetchStudyTasks(user.id).catch(() => []),
      fetchStudySessions(user.id).catch(() => []),
      fetchPracticeAttempts(user.id).catch(() => []),
      fetchRevisionItems(user.id).catch(() => []),
      fetchBacklogItems(user.id).catch(() => []),
      fetchPublishedExams().catch(() => []),
    ])
      .then(([t, s, p, r, b, e]) => {
        if (!active) return
        setTasks(t)
        setSessions(s)
        setPractices(p)
        setRevisions(r)
        setBacklog(b)
        setExams(e)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const todayStr = new Date().toISOString().slice(0, 10)
  const todayMinutes = useMemo(
    () =>
      sessions
        .filter((s) => s.session_date === todayStr)
        .reduce((sum, s) => sum + s.duration_minutes, 0),
    [sessions, todayStr],
  )
  const dailyGoalHours = profile?.daily_study_hours ?? 6
  const todayHours = todayMinutes / 60
  const goalPct = Math.min(100, Math.round((todayHours / dailyGoalHours) * 100))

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

  const subjectStats = useMemo(() => {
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
      return { subject, attempts: subPractices.length, accuracy, minutes }
    })
  }, [practices, sessions])

  // Smart Recommendations derived from real data
  const recommendations = useMemo(() => {
    const recs: { title: string; detail: string; to: string; cta: string }[] = []
    if (dueRevisions.length > 0) {
      recs.push({
        title: `${dueRevisions.length} revision topic${dueRevisions.length > 1 ? 's' : ''} due today`,
        detail: `Start with ${dueRevisions[0].topic} (${dueRevisions[0].subject}) to keep recall fresh.`,
        to: '/revision-centre',
        cta: 'Open Revision Centre',
      })
    }
    if (openBacklog.length > 0) {
      recs.push({
        title: `${openBacklog.length} open backlog chapter${openBacklog.length > 1 ? 's' : ''}`,
        detail: `Schedule "${openBacklog[0].chapter}" into your Study Planner.`,
        to: '/backlog',
        cta: 'Manage Backlog',
      })
    }
    const weakest = subjectStats
      .filter((s) => s.accuracy !== null)
      .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100))[0]
    if (weakest && (weakest.accuracy ?? 100) < 75) {
      recs.push({
        title: `Boost ${weakest.subject} accuracy (${weakest.accuracy}%)`,
        detail: `Practice NCERT Core MCQs or ask AI Tutor for step-by-step clarity.`,
        to: '/ncert-practice',
        cta: 'Practice Now',
      })
    }
    if (recs.length === 0) {
      recs.push({
        title: 'Start your daily NEET routine',
        detail:
          'Log a study session in Study Planner or solve an NCERT Practice set to unlock tailored recommendations.',
        to: '/ncert-practice',
        cta: 'Start NCERT Practice',
      })
    }
    return recs
  }, [dueRevisions, openBacklog, subjectStats])

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'Student'

  return (
    <AppShell
      title={`Welcome, ${firstName}`}
      subtitle={`Target NEET ${profile?.neet_attempt_year ?? 2027} · ${profile?.preferred_language ?? 'English'} · ${profile?.preparation_mode ?? 'self-study'}`}
    >
      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-500" aria-hidden="true" />
          Loading your NEETORA workspace...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Today's Study Progress & Daily Goal Tracker */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0d152a]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">
                  Today&apos;s Study Progress &amp; Daily Goal
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Target: {dailyGoalHours} hrs / day
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {todayHours.toFixed(1)} / {dailyGoalHours} hrs ({goalPct}%)
                </span>
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={goalPct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <div
                style={{ width: `${goalPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-teal-400 transition-all duration-300"
              />
            </div>

            {todayMinutes === 0 && (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                No study sessions logged yet today. Use{' '}
                <Link
                  to="/study-planner"
                  className="font-medium text-teal-600 hover:underline dark:text-teal-400"
                >
                  Study Planner
                </Link>{' '}
                or{' '}
                <Link
                  to="/ncert-practice"
                  className="font-medium text-violet-600 hover:underline dark:text-violet-400"
                >
                  NCERT Practice
                </Link>{' '}
                to log your first block.
              </p>
            )}
          </section>

          {/* Subject-Wise Progress Cards */}
          <section>
            <h2 className="mb-3 text-base font-semibold">
              Subject-wise Progress
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {subjectStats.map((stat) => (
                <article
                  key={stat.subject}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">{stat.subject}</h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {Math.round((stat.minutes / 60) * 10) / 10}h logged
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-teal-600 dark:text-teal-400">
                    {stat.accuracy !== null ? `${stat.accuracy}%` : '—'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {stat.attempts > 0
                      ? `${stat.attempts} practice set${stat.attempts > 1 ? 's' : ''} completed`
                      : 'No practice sets completed yet'}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Quick Access Modules */}
          <section>
            <h2 className="mb-3 text-base font-semibold">Quick Access</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_MODULES.map((mod) => {
                const Icon = mod.icon
                return (
                  <Link
                    key={mod.to}
                    to={mod.to}
                    className={`group flex items-center justify-between rounded-2xl border bg-gradient-to-br p-4 transition-transform hover:-translate-y-0.5 ${mod.accent}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-slate-900 dark:bg-[#0d152a] dark:text-slate-100">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{mod.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {mod.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 text-slate-400 group-hover:text-teal-500"
                      aria-hidden="true"
                    />
                  </Link>
                )
              })}
            </div>
          </section>

          {/* Bottom 2-Column: Smart Recommendations + Upcoming Exams / Tasks */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Smart Recommendations & Upcoming Exams */}
            <div className="space-y-6 lg:col-span-7">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <Sparkles className="h-4 w-4 text-violet-500" aria-hidden="true" />
                  <span>Smart Recommendations</span>
                </h2>
                <div className="mt-4 space-y-3">
                  {recommendations.map((rec) => (
                    <div
                      key={rec.title}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#131d38]"
                    >
                      <div>
                        <p className="text-sm font-semibold">{rec.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {rec.detail}
                        </p>
                      </div>
                      <Link
                        to={rec.to}
                        className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
                      >
                        {rec.cta}
                      </Link>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h2 className="text-base font-semibold">
                  Upcoming Custom Exams
                </h2>
                {exams.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    No exams published by the Admin yet. Practice with NCERT
                    Practice in the meantime.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                    {exams.slice(0, 3).map((exam) => (
                      <li
                        key={exam.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="text-sm font-medium">{exam.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {exam.duration_minutes} mins · {exam.total_marks}{' '}
                            marks
                          </p>
                        </div>
                        <Link
                          to={`/exam/${exam.id}`}
                          className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500"
                        >
                          Start
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Pending Tasks & Recent Activity */}
            <div className="space-y-6 lg:col-span-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold">Pending Tasks</h2>
                  <Link
                    to="/study-planner"
                    className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
                  >
                    View all
                  </Link>
                </div>

                {pendingTasks.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    No pending tasks. Add study blocks in Study Planner.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {pendingTasks.slice(0, 4).map((t) => (
                      <li
                        key={t.id}
                        className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 dark:bg-[#131d38]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-xs font-semibold">{t.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {t.subject} · {t.scheduled_date}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h2 className="text-base font-semibold">Recent Activity</h2>
                {sessions.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Your recent study sessions and practice sets will appear
                    here.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                    {sessions.slice(0, 4).map((s) => (
                      <li key={s.id} className="py-2.5 text-xs">
                        <p className="font-medium">
                          {s.subject}: {s.topic}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {s.duration_minutes} mins · {s.session_date}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
