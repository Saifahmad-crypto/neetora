import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  FolderOpen,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import {
  fetchAcademicTargetsAdmin,
  type AcademicTargetRow,
} from '../../services/adminService'
import type { AdminAttemptRow } from '../../services/examService'
import type {
  AdminAuditLog,
  ContentReport,
  CustomPyq,
  Exam,
  NeetSubject,
  StudentProfile,
} from '../../types/database'
import type { AdminTab } from './AdminNav'

interface AdminOverviewDashboardProps {
  users: StudentProfile[]
  exams: Exam[]
  attempts: AdminAttemptRow[]
  customPyqs: CustomPyq[]
  reports: ContentReport[]
  auditLogs: AdminAuditLog[]
  onNavigate: (tab: AdminTab) => void
}

function formatShortDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function AdminOverviewDashboard({
  users,
  exams,
  attempts,
  customPyqs,
  reports,
  auditLogs,
  onNavigate,
}: AdminOverviewDashboardProps) {
  const prefersReducedMotion = useReducedMotion()
  const [targets, setTargets] = useState<AcademicTargetRow[]>([])

  useEffect(() => {
    let active = true
    fetchAcademicTargetsAdmin()
      .then((rows) => {
        if (active) setTargets(rows)
      })
      .catch(() => {
        // Non-blocking: overview still works without targets
      })
    return () => {
      active = false
    }
  }, [])

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'open').length,
    [reports],
  )
  const pendingVerificationCount = useMemo(
    () => attempts.filter((a) => a.status === 'submitted').length,
    [attempts],
  )
  const publishedExamsCount = useMemo(
    () => exams.filter((e) => e.status === 'published').length,
    [exams],
  )
  const adminCount = useMemo(
    () => users.filter((u) => u.role === 'admin').length,
    [users],
  )

  const newUsers7d = useMemo(() => {
    const cutoff = Date.now() - 7 * 86400000
    return users.filter((u) => new Date(u.created_at).getTime() >= cutoff).length
  }, [users])

  const prevUsers7d = useMemo(() => {
    const start = Date.now() - 14 * 86400000
    const end = Date.now() - 7 * 86400000
    return users.filter((u) => {
      const t = new Date(u.created_at).getTime()
      return t >= start && t < end
    }).length
  }, [users])

  const scoredAttempts = useMemo(
    () =>
      attempts
        .map((a) => ({
          ...a,
          effectiveScore: a.verified_score ?? a.raw_score,
        }))
        .filter((a) => typeof a.effectiveScore === 'number'),
    [attempts],
  )

  const avgAttemptScore = useMemo(() => {
    if (scoredAttempts.length === 0) return null
    return Math.round(
      scoredAttempts.reduce((sum, a) => sum + (a.effectiveScore ?? 0), 0) /
        scoredAttempts.length,
    )
  }, [scoredAttempts])

  const bestAttemptScore = useMemo(() => {
    if (scoredAttempts.length === 0) return null
    return Math.max(...scoredAttempts.map((a) => a.effectiveScore ?? 0))
  }, [scoredAttempts])

  // Real 14-day student registration growth series
  const growthSeries = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const buckets: Array<{ label: string; count: number; dateKey: string }> = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000)
      const dateKey = d.toISOString().slice(0, 10)
      buckets.push({
        dateKey,
        label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        count: 0,
      })
    }
    const indexMap = new Map(buckets.map((b, idx) => [b.dateKey, idx]))
    for (const u of users) {
      const key = u.created_at?.slice(0, 10)
      const idx = indexMap.get(key)
      if (idx !== undefined) buckets[idx].count += 1
    }
    return buckets
  }, [users])
  const maxGrowth = Math.max(1, ...growthSeries.map((b) => b.count))

  // Real test performance trend (latest 8 scored attempt days/submissions)
  const scoreTrend = useMemo(() => {
    const sorted = [...scoredAttempts]
      .sort(
        (a, b) =>
          new Date(a.started_at).getTime() - new Date(b.started_at).getTime(),
      )
      .slice(-8)
    return sorted.map((a) => ({
      id: a.id,
      label: formatShortDate(a.started_at),
      score: a.effectiveScore ?? 0,
      examTitle: a.exams?.title ?? 'Mock Test',
    }))
  }, [scoredAttempts])
  const maxTrendScore = Math.max(1, ...scoreTrend.map((s) => Math.max(0, s.score)))

  // Real Subject-wise breakdown from custom PYQs & exam attempts
  const subjectBreakdown = useMemo(() => {
    const subjects: NeetSubject[] = ['Biology', 'Chemistry', 'Physics']
    const counts = new Map<NeetSubject, number>([
      ['Biology', 0],
      ['Chemistry', 0],
      ['Physics', 0],
    ])
    for (const q of customPyqs) {
      counts.set(q.subject, (counts.get(q.subject) ?? 0) + 1)
    }
    const total = customPyqs.length
    return subjects.map((subject) => {
      const count = counts.get(subject) ?? 0
      const pct = total > 0 ? Math.round((count / total) * 100) : 0
      return { subject, count, pct }
    })
  }, [customPyqs])

  // Real recent registrations
  const recentUsers = useMemo(
    () =>
      [...users]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )
        .slice(0, 5),
    [users],
  )

  // Real students requiring attention (low score, high tab switches / exits, or open reports)
  const attentionItems = useMemo(() => {
    const items: Array<{
      id: string
      name: string
      reason: string
      severity: 'high' | 'medium'
      targetTab: AdminTab
    }> = []

    const userById = new Map(users.map((u) => [u.id, u.full_name]))
    const examById = new Map(exams.map((e) => [e.id, e]))

    for (const a of attempts) {
      const name = userById.get(a.user_id) ?? `Student ${a.user_id.slice(0, 6)}`
      const flags = (a.tab_switches ?? 0) + (a.fullscreen_exits ?? 0)
      if (flags >= 3) {
        items.push({
          id: `flag-${a.id}`,
          name,
          reason: `${flags} anti-cheat flags on ${a.exams?.title ?? 'mock test'}`,
          severity: 'high',
          targetTab: 'results',
        })
        continue
      }
      const exam = examById.get(a.exam_id)
      const score = a.verified_score ?? a.raw_score
      if (
        typeof score === 'number' &&
        exam &&
        exam.total_marks > 0 &&
        score / exam.total_marks < 0.4
      ) {
        const pct = Math.round((score / exam.total_marks) * 100)
        items.push({
          id: `low-${a.id}`,
          name,
          reason: `Scored ${score}/${exam.total_marks} (${pct}%) on ${exam.title}`,
          severity: 'medium',
          targetTab: 'results',
        })
      }
    }

    for (const r of reports.filter((x) => x.status === 'open').slice(0, 2)) {
      const name = userById.get(r.user_id) ?? `Student ${r.user_id.slice(0, 6)}`
      items.push({
        id: `rep-${r.id}`,
        name,
        reason: `Open report: ${r.description.slice(0, 60)}`,
        severity: 'medium',
        targetTab: 'moderation',
      })
    }

    return items.slice(0, 5)
  }, [attempts, exams, reports, users])

  // Real upcoming deadlines from academic_targets + draft/published exams
  const upcomingTargets = useMemo(
    () =>
      [...targets]
        .filter((t) => !t.done)
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, 4),
    [targets],
  )

  const growthDelta = newUsers7d - prevUsers7d
  const cardMotion = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.25, delay },
        }

  const quickActions: Array<{
    tab: AdminTab
    title: string
    desc: string
    icon: typeof Users
    accent?: 'orange' | 'teal'
  }> = [
    { tab: 'exams', title: 'Create Test', desc: 'Build & publish mock exams', icon: ClipboardCheck },
    { tab: 'users', title: 'Students & Roles', desc: `${users.length} profiles & notes`, icon: Users },
    { tab: 'materials', title: 'Study Materials', desc: 'PDFs, formula sheets & decks', icon: FolderOpen },
    { tab: 'planner', title: 'Academic Planner', desc: 'Milestones & deadlines', icon: CalendarDays },
    {
      tab: 'moderation',
      title: 'Review Reports',
      desc: `${openReportsCount} open flagged items`,
      icon: Flag,
      accent: openReportsCount > 0 ? 'orange' : 'teal',
    },
    { tab: 'ai', title: 'AI Tutor Control', desc: 'Limits & subject prompts', icon: Bot },
  ]

  return (
    <div className="space-y-5">
      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div
          {...cardMotion(0)}
          className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-[#344139] dark:bg-[#19221E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#626B67] dark:text-[#AAB7AE]">
              Registered Students
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-[#171B1A] dark:text-[#F1F5F2]">
            {users.length}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-md bg-[#D9F0E8] px-1.5 py-0.5 font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
              +{newUsers7d} / 7d
            </span>
            <span className="text-[#626B67] dark:text-[#849188]">
              {growthDelta >= 0 ? `+${growthDelta}` : growthDelta} vs prior week · {adminCount} admin
            </span>
          </div>
        </motion.div>

        <motion.div
          {...cardMotion(0.04)}
          className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-[#344139] dark:bg-[#19221E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#626B67] dark:text-[#AAB7AE]">
              Tests &amp; Attempts
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
              <ClipboardCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-[#171B1A] dark:text-[#F1F5F2]">
            {exams.length}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-md bg-[#F1F5F2] px-1.5 py-0.5 font-semibold text-[#171B1A] dark:bg-[#222D27] dark:text-[#F1F5F2]">
              {publishedExamsCount} live
            </span>
            <span className="text-[#626B67] dark:text-[#849188]">
              {attempts.length} attempts · {pendingVerificationCount} pending review
            </span>
          </div>
        </motion.div>

        <motion.div
          {...cardMotion(0.08)}
          className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-[#344139] dark:bg-[#19221E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#626B67] dark:text-[#AAB7AE]">
              Average Test Score
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-[#171B1A] dark:text-[#F1F5F2]">
            {avgAttemptScore !== null ? avgAttemptScore : '—'}
          </p>
          <p className="mt-1.5 text-[11px] text-[#626B67] dark:text-[#849188]">
            {bestAttemptScore !== null
              ? `Best: ${bestAttemptScore} · ${scoredAttempts.length} scored attempts`
              : 'No scored attempts yet'}
          </p>
        </motion.div>

        <motion.div
          {...cardMotion(0.12)}
          className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-[#344139] dark:bg-[#19221E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#626B67] dark:text-[#AAB7AE]">
              Open Reports &amp; PYQs
            </span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                openReportsCount > 0
                  ? 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                  : 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
              }`}
            >
              <Flag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-[#171B1A] dark:text-[#F1F5F2]">
            {openReportsCount}
          </p>
          <p className="mt-1.5 text-[11px] text-[#626B67] dark:text-[#849188]">
            {reports.length} total flags · {customPyqs.length} custom PYQs
          </p>
        </motion.div>
      </div>

      {/* Charts Row: Student Growth + Test Performance Trends */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                <UserPlus className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
                Student Growth (Last 14 Days)
              </h2>
              <p className="mt-0.5 text-[11px] text-[#626B67] dark:text-[#849188]">
                Daily new registrations from Supabase profiles
              </p>
            </div>
            <span className="rounded-full bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-bold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
              {growthSeries.reduce((s, b) => s + b.count, 0)} joined
            </span>
          </div>

          <div className="mt-5 flex h-36 items-end gap-1.5">
            {growthSeries.map((b) => {
              const heightPct = b.count === 0 ? 4 : Math.max(12, Math.round((b.count / maxGrowth) * 100))
              return (
                <div key={b.dateKey} className="group flex flex-1 flex-col items-center gap-1.5">
                  <div className="relative flex h-28 w-full items-end justify-center">
                    <span className="pointer-events-none absolute -top-5 hidden rounded bg-[#171B1A] px-1.5 py-0.5 text-[9px] font-bold text-white group-hover:block dark:bg-[#F1F5F2] dark:text-[#111815]">
                      {b.count}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[20px] rounded-t-md transition-all ${
                        b.count > 0
                          ? 'bg-[#087F70] group-hover:bg-[#06695C] dark:bg-[#20A889]'
                          : 'bg-[#E3E9E5] dark:bg-[#2A3630]'
                      }`}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-[#626B67] dark:text-[#849188]">
            <span>{growthSeries[0]?.label}</span>
            <span>{growthSeries[Math.floor(growthSeries.length / 2)]?.label}</span>
            <span>{growthSeries[growthSeries.length - 1]?.label}</span>
          </div>
        </section>

        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                <BarChart3 className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
                Test Performance Trends
              </h2>
              <p className="mt-0.5 text-[11px] text-[#626B67] dark:text-[#849188]">
                Recent mock test attempt scores
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
            >
              Full Analytics <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {scoreTrend.length === 0 ? (
            <div className="mt-4 flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-[#D5DFD9] p-4 text-center dark:border-[#344139]">
              <BarChart3 className="mb-1.5 h-5 w-5 text-[#626B67] dark:text-[#849188]" />
              <p className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                No scored attempts yet
              </p>
              <p className="mt-0.5 text-[11px] text-[#626B67] dark:text-[#849188]">
                Publish a mock test to start tracking score progression.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex h-36 items-end gap-2">
              {scoreTrend.map((pt) => {
                const heightPct = Math.max(10, Math.round((Math.max(0, pt.score) / maxTrendScore) * 100))
                return (
                  <div key={pt.id} className="group flex flex-1 flex-col items-center gap-1.5">
                    <div className="relative flex h-28 w-full items-end justify-center">
                      <span className="pointer-events-none absolute -top-5 hidden whitespace-nowrap rounded bg-[#171B1A] px-1.5 py-0.5 text-[9px] font-bold text-white group-hover:block dark:bg-[#F1F5F2] dark:text-[#111815]">
                        {pt.score}
                      </span>
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[28px] rounded-t-md bg-[#F28C28]/85 transition-all group-hover:bg-[#F28C28] dark:bg-[#F0A34A]/85"
                      />
                    </div>
                    <span className="truncate text-[9px] text-[#626B67] dark:text-[#849188]">
                      {pt.label}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Subject-wise Distribution + Quick Actions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs xl:col-span-2 dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              <BookOpen className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
              Subject-wise PYQ Bank
            </h2>
            <span className="text-[11px] font-semibold text-[#626B67] dark:text-[#849188]">
              {customPyqs.length} custom
            </span>
          </div>

          <div className="mt-4 space-y-3.5">
            {subjectBreakdown.map((item) => (
              <div key={item.subject}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    {item.subject}
                  </span>
                  <span className="tabular-nums text-[#626B67] dark:text-[#AAB7AE]">
                    {item.count} Qs ({item.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3E9E5] dark:bg-[#222D27]">
                  <div
                    style={{ width: `${item.count > 0 ? Math.max(6, item.pct) : 0}%` }}
                    className={`h-full rounded-full transition-all ${
                      item.subject === 'Biology'
                        ? 'bg-[#087F70] dark:bg-[#20A889]'
                        : item.subject === 'Chemistry'
                          ? 'bg-[#42B883]'
                          : 'bg-[#F28C28] dark:bg-[#F0A34A]'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-[#626B67] dark:text-[#849188]">
            Plus 80 built-in NCERT chapters across Biology, Chemistry &amp; Physics.
          </p>
        </section>

        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs xl:col-span-3 dark:border-[#344139] dark:bg-[#19221E]">
          <h2 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            Quick Action Shortcuts
          </h2>
          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {quickActions.map((act) => {
              const Icon = act.icon
              return (
                <button
                  key={act.tab}
                  type="button"
                  onClick={() => onNavigate(act.tab)}
                  className="group cursor-pointer rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 text-left transition-all hover:border-[#087F70]/50 hover:bg-[#D9F0E8]/35 dark:border-[#344139] dark:bg-[#111815] dark:hover:border-[#20A889]/50 dark:hover:bg-[#173D33]/40"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                        act.accent === 'orange'
                          ? 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                          : 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#626B67] opacity-0 transition-opacity group-hover:opacity-100 dark:text-[#AAB7AE]" />
                  </div>
                  <p className="mt-2 text-xs font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                    {act.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#626B67] dark:text-[#849188]">
                    {act.desc}
                  </p>
                </button>
              )
            })}
          </div>
        </section>
      </div>

      {/* Recent Registrations + Students Requiring Attention */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              <UserPlus className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
              Recent Student Registrations
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="cursor-pointer text-[11px] font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
            >
              View all
            </button>
          </div>
          {recentUsers.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-[#D5DFD9] p-5 text-center text-xs text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
              No registered students found.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#E3E9E5] dark:divide-[#2A3630]">
              {recentUsers.map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                      {u.full_name}
                    </p>
                    <p className="text-[11px] capitalize text-[#626B67] dark:text-[#849188]">
                      NEET {u.neet_attempt_year} · {u.preparation_mode} · {u.role}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#626B67] dark:text-[#849188]">
                    {formatShortDate(u.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              <AlertTriangle className="h-4 w-4 text-[#F28C28]" />
              Students Requiring Attention
            </h2>
            <span className="text-[11px] font-semibold text-[#626B67] dark:text-[#849188]">
              {attentionItems.length} flagged
            </span>
          </div>
          {attentionItems.length === 0 ? (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#D5DFD9] p-5 text-xs text-[#087F70] dark:border-[#344139] dark:text-[#20A889]">
              <CheckCircle2 className="h-4 w-4" />
              <span>All caught up — no flagged attempts or open escalations.</span>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {attentionItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.targetTab)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-2.5 text-left text-xs hover:border-[#F28C28]/50 dark:border-[#344139] dark:bg-[#111815]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-[#626B67] dark:text-[#849188]">
                        {item.reason}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.severity === 'high'
                          ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                          : 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                      }`}
                    >
                      {item.severity}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Upcoming Tests & Academic Deadlines + Recent Admin Activities */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              <CalendarDays className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
              Upcoming Tests &amp; Academic Deadlines
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="cursor-pointer text-[11px] font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
            >
              Open Planner
            </button>
          </div>
          {upcomingTargets.length === 0 && exams.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-[#D5DFD9] p-5 text-center text-xs text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
              No upcoming deadlines or scheduled tests yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#E3E9E5] dark:divide-[#2A3630]">
              {upcomingTargets.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                      {t.title}
                    </p>
                    <p className="text-[11px] capitalize text-[#626B67] dark:text-[#849188]">
                      {t.cadence} · {t.subject}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                    <Clock className="h-3 w-3" />
                    {formatShortDate(t.deadline)}
                  </span>
                </li>
              ))}
              {exams.slice(0, 3).map((ex) => (
                <li key={ex.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                      {ex.title}
                    </p>
                    <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
                      {ex.duration_minutes} min · {ex.total_marks} marks
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                      ex.status === 'published'
                        ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                        : 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                    }`}
                  >
                    {ex.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              <ShieldCheck className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
              Recent Admin Activities
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="cursor-pointer text-[11px] font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
            >
              Audit Logs
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-[#D5DFD9] p-5 text-center text-xs text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
              No audit events recorded yet. Run <code>supabase/admin_security.sql</code> in Supabase if audit logging isn&apos;t enabled.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {auditLogs.slice(0, 6).map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[11px] font-semibold text-[#087F70] dark:text-[#20A889]">
                      {log.action}
                    </p>
                    <p className="truncate text-[10px] text-[#626B67] dark:text-[#849188]">
                      Target: {log.target_type}
                      {log.target_id ? ` · ${log.target_id.slice(0, 8)}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-[#626B67] dark:text-[#849188]">
                    {formatShortDate(log.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
