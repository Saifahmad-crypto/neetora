import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Brain,
  CheckCircle2,
  Flame,
  Loader2,
  Printer,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  createAcademicTargetAdmin,
  fetchIntelligenceDataAdmin,
  type IntelligenceData,
} from '../../services/adminService'
import type { AdminAttemptRow } from '../../services/examService'
import type {
  ContentReport,
  Exam,
  NeetSubject,
  StudentProfile,
} from '../../types/database'
import { escapeHtml } from '../../utils/escapeHtml'
import { showToast } from '../ui/Toast'

interface AdminIntelligencePanelProps {
  currentUserId: string
  users: StudentProfile[]
  exams: Exam[]
  attempts: AdminAttemptRow[]
  reports: ContentReport[]
  onOpenUsers: () => void
}

interface StudentIntelRow {
  student: StudentProfile
  riskLevel: 'high' | 'medium' | 'low'
  riskReasons: string[]
  recommendation: string
  weakestChapter: string | null
  weakestSubject: NeetSubject | 'All'
  avgScore: number | null
  scoreDelta: number | null
  openBacklogs: number
  activeDays14d: number
  practiceAccuracy: number | null
}

export function AdminIntelligencePanel({
  currentUserId,
  users,
  exams,
  attempts,
  reports,
  onOpenUsers,
}: AdminIntelligencePanelProps) {
  const [data, setData] = useState<IntelligenceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [assigningId, setAssigningId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchIntelligenceDataAdmin()
      .then((res) => {
        if (active) setData(res)
      })
      .catch(() => {
        if (active) {
          setData({ practiceAttempts: [], backlogItems: [], studySessions: [] })
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const students = useMemo(
    () => users.filter((u) => u.role === 'student'),
    [users],
  )

  const examById = useMemo(() => new Map(exams.map((e) => [e.id, e])), [exams])

  // 1. Cohort-wide Weak Chapters (< 75% accuracy)
  const weakChapters = useMemo(() => {
    const map = new Map<string, { subject: NeetSubject; chapter: string; correct: number; total: number }>()
    for (const p of data?.practiceAttempts ?? []) {
      const key = `${p.subject}::${p.chapter}`
      const cur = map.get(key) ?? { subject: p.subject, chapter: p.chapter, correct: 0, total: 0 }
      cur.correct += p.correct_count
      cur.total += p.total_questions
      map.set(key, cur)
    }
    return Array.from(map.values())
      .map((c) => ({ ...c, accuracy: c.total > 0 ? Math.round((c.correct / c.total) * 100) : 0 }))
      .filter((c) => c.accuracy < 75)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 8)
  }, [data?.practiceAttempts])

  // 2. Subject-wise Performance
  const subjectStats = useMemo(() => {
    const subjects: NeetSubject[] = ['Biology', 'Chemistry', 'Physics']
    return subjects.map((subject) => {
      const rows = (data?.practiceAttempts ?? []).filter((p) => p.subject === subject)
      const correct = rows.reduce((s, r) => s + r.correct_count, 0)
      const total = rows.reduce((s, r) => s + r.total_questions, 0)
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : null
      return { subject, total, correct, accuracy }
    })
  }, [data?.practiceAttempts])

  // 3. Backlog Summary
  const backlogSummary = useMemo(() => {
    const all = data?.backlogItems ?? []
    return {
      open: all.filter((b) => b.status === 'open').length,
      scheduled: all.filter((b) => b.status === 'scheduled').length,
      cleared: all.filter((b) => b.status === 'cleared').length,
      total: all.length,
    }
  }, [data?.backlogItems])

  // 4. Per-student Risk, Improvement, Consistency & Personalized Interventions
  const studentIntel = useMemo<StudentIntelRow[]>(() => {
    const cutoff14d = Date.now() - 14 * 86400000

    return students.map((student) => {
      const uAttempts = attempts
        .filter((a) => a.user_id === student.id)
        .sort((a, b) => new Date(a.started_at).getTime() - new Date(b.started_at).getTime())
      const scored = uAttempts
        .map((a) => ({
          score: a.verified_score ?? a.raw_score,
          total: examById.get(a.exam_id)?.total_marks ?? 0,
          flags: (a.tab_switches ?? 0) + (a.fullscreen_exits ?? 0),
        }))
        .filter((x): x is { score: number; total: number; flags: number } => typeof x.score === 'number')

      const avgScore = scored.length
        ? Math.round(scored.reduce((s, x) => s + x.score, 0) / scored.length)
        : null
      const scoreDelta = scored.length >= 2 ? scored[scored.length - 1].score - scored[0].score : null
      const totalFlags = uAttempts.reduce((s, a) => s + (a.tab_switches ?? 0) + (a.fullscreen_exits ?? 0), 0)

      const uPractice = (data?.practiceAttempts ?? []).filter((p) => p.user_id === student.id)
      const pCorrect = uPractice.reduce((s, p) => s + p.correct_count, 0)
      const pTotal = uPractice.reduce((s, p) => s + p.total_questions, 0)
      const practiceAccuracy = pTotal > 0 ? Math.round((pCorrect / pTotal) * 100) : null

      // Weakest chapter for this student
      const chMap = new Map<string, { subject: NeetSubject; chapter: string; correct: number; total: number }>()
      for (const p of uPractice) {
        const key = `${p.subject}::${p.chapter}`
        const cur = chMap.get(key) ?? { subject: p.subject, chapter: p.chapter, correct: 0, total: 0 }
        cur.correct += p.correct_count
        cur.total += p.total_questions
        chMap.set(key, cur)
      }
      const weakest = Array.from(chMap.values())
        .map((c) => ({ ...c, acc: c.total > 0 ? Math.round((c.correct / c.total) * 100) : 100 }))
        .sort((a, b) => a.acc - b.acc)[0] ?? null

      const openBacklogs = (data?.backlogItems ?? []).filter(
        (b) => b.user_id === student.id && b.status === 'open',
      ).length

      const activeDaySet = new Set(
        (data?.studySessions ?? [])
          .filter((s) => s.user_id === student.id && new Date(s.created_at).getTime() >= cutoff14d)
          .map((s) => s.session_date || s.created_at.slice(0, 10)),
      )
      const activeDays14d = activeDaySet.size

      const openReports = reports.filter((r) => r.user_id === student.id && r.status === 'open').length

      const riskReasons: string[] = []
      let scorePoints = 0
      if (scored.some((x) => x.total > 0 && x.score / x.total < 0.4)) {
        riskReasons.push('Low mock score (<40%)')
        scorePoints += 2
      }
      if (scoreDelta !== null && scoreDelta < -20) {
        riskReasons.push(`Score dropped (${scoreDelta})`)
        scorePoints += 2
      }
      if (practiceAccuracy !== null && practiceAccuracy < 60) {
        riskReasons.push(`Weak practice accuracy (${practiceAccuracy}%)`)
        scorePoints += 2
      }
      if (openBacklogs >= 3) {
        riskReasons.push(`${openBacklogs} open backlogs`)
        scorePoints += 1
      }
      if (totalFlags >= 3) {
        riskReasons.push(`${totalFlags} exam integrity flags`)
        scorePoints += 2
      }
      if (openReports > 0) {
        riskReasons.push(`${openReports} open report(s)`)
        scorePoints += 1
      }

      const riskLevel: 'high' | 'medium' | 'low' =
        scorePoints >= 3 ? 'high' : scorePoints >= 1 ? 'medium' : 'low'

      let recommendation = 'Maintain current study momentum & weekly mock practice.'
      if (weakest && weakest.acc < 75) {
        recommendation = `Revise ${weakest.chapter} (${weakest.subject}, ${weakest.acc}%) + 30 PYQs.`
      } else if (openBacklogs >= 3) {
        recommendation = `Schedule focused sprint to clear ${openBacklogs} open backlogs.`
      } else if (totalFlags >= 3) {
        recommendation = 'Schedule 1:1 mentoring call regarding exam focus & integrity.'
      } else if (scoreDelta !== null && scoreDelta < 0) {
        recommendation = 'Review mistakes from the latest mock test before next attempt.'
      }

      return {
        student,
        riskLevel,
        riskReasons,
        recommendation,
        weakestChapter: weakest ? `${weakest.chapter} (${weakest.subject})` : null,
        weakestSubject: weakest?.subject ?? 'All',
        avgScore,
        scoreDelta,
        openBacklogs,
        activeDays14d,
        practiceAccuracy,
      }
    }).sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 }
      return order[a.riskLevel] - order[b.riskLevel]
    })
  }, [students, attempts, examById, data, reports])

  const filteredIntel = useMemo(
    () => (riskFilter === 'all' ? studentIntel : studentIntel.filter((r) => r.riskLevel === riskFilter)),
    [studentIntel, riskFilter],
  )

  const highRiskCount = studentIntel.filter((s) => s.riskLevel === 'high').length
  const mediumRiskCount = studentIntel.filter((s) => s.riskLevel === 'medium').length
  const improvers = studentIntel
    .filter((s) => s.scoreDelta !== null && s.scoreDelta > 0)
    .sort((a, b) => (b.scoreDelta ?? 0) - (a.scoreDelta ?? 0))
    .slice(0, 5)

  const handleQuickAssign = async (row: StudentIntelRow) => {
    setAssigningId(row.student.id)
    try {
      await createAcademicTargetAdmin(currentUserId, {
        title: row.recommendation.slice(0, 120),
        cadence: 'weekly',
        subject: row.weakestSubject,
        deadline: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        student_id: row.student.id,
      })
      showToast(`Intervention target assigned to ${row.student.full_name}`)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not assign target', 'error')
    } finally {
      setAssigningId(null)
    }
  }

  const exportCohortReport = () => {
    const w = window.open('', '_blank', 'width=900,height=900')
    if (!w) {
      showToast('Please allow pop-ups to print cohort report', 'info')
      return
    }
    const rowsHtml = studentIntel
      .map(
        (r) =>
          `<tr><td>${escapeHtml(r.student.full_name)}</td><td>${escapeHtml(r.riskLevel.toUpperCase())}</td><td>${escapeHtml(r.avgScore ?? '—')}</td><td>${escapeHtml(r.practiceAccuracy !== null ? `${r.practiceAccuracy}%` : '—')}</td><td>${escapeHtml(r.openBacklogs)}</td><td>${escapeHtml(r.activeDays14d)}/14d</td><td>${escapeHtml(r.recommendation)}</td></tr>`,
      )
      .join('')
    w.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>NEETORA Student Intelligence Report</title>
          <style>
            body { font-family: system-ui, sans-serif; color: #171B1A; padding: 28px; }
            h1 { color: #087F70; font-size: 22px; margin-bottom: 4px; }
            .meta { color: #626B67; font-size: 12px; margin-bottom: 18px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border-bottom: 1px solid #E3E9E5; padding: 7px 6px; text-align: left; }
            th { background: #F8FAF8; }
          </style>
        </head>
        <body>
          <h1>NEETORA Student Intelligence &amp; Progress Report</h1>
          <div class="meta">Generated ${escapeHtml(new Date().toLocaleString())} · Students: ${studentIntel.length} · High Risk: ${highRiskCount} · Medium Risk: ${mediumRiskCount}</div>
          <table>
            <thead><tr><th>Student</th><th>Risk</th><th>Avg Score</th><th>Practice Acc</th><th>Backlogs</th><th>Active Days</th><th>Recommended Action</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `)
    w.document.close()
    w.focus()
    w.print()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#D5DFD9] bg-white py-16 text-sm text-[#626B67] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#087F70] dark:text-[#20A889]" />
        Analyzing student intelligence data...
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
            <Brain className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              NEETORA Student Intelligence Center
            </h2>
            <p className="text-xs text-[#626B67] dark:text-[#849188]">
              Real-time risk signals, weak chapter detection, score improvement &amp; intervention actions.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenUsers}
            className="cursor-pointer rounded-xl border border-[#D5DFD9] px-3 py-2 text-xs font-semibold text-[#171B1A] hover:bg-[#F1F5F2] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
          >
            Open Student 360°
          </button>
          <button
            type="button"
            onClick={exportCohortReport}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Progress Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
          <span className="text-[11px] font-semibold text-[#626B67] dark:text-[#849188]">High Risk</span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">{highRiskCount}</p>
        </div>
        <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
          <span className="text-[11px] font-semibold text-[#626B67] dark:text-[#849188]">Medium Risk</span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#F28C28]">{mediumRiskCount}</p>
        </div>
        <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
          <span className="text-[11px] font-semibold text-[#626B67] dark:text-[#849188]">Weak Chapters (&lt;75%)</span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#171B1A] dark:text-[#F1F5F2]">{weakChapters.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
          <span className="text-[11px] font-semibold text-[#626B67] dark:text-[#849188]">Open Backlogs</span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">{backlogSummary.open}</p>
        </div>
      </div>

      {/* Subject-wise Performance + Weak Chapter Detection */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            <BookOpen className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
            Subject-wise Performance
          </h3>
          <div className="mt-4 space-y-3.5">
            {subjectStats.map((s) => (
              <div key={s.subject}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{s.subject}</span>
                  <span className="tabular-nums text-[#626B67] dark:text-[#849188]">
                    {s.accuracy !== null ? `${s.accuracy}% (${s.correct}/${s.total})` : 'No attempts'}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#E3E9E5] dark:bg-[#222D27]">
                  <div
                    style={{ width: `${s.accuracy ?? 0}%` }}
                    className={`h-full rounded-full ${
                      s.subject === 'Biology'
                        ? 'bg-[#087F70] dark:bg-[#20A889]'
                        : s.subject === 'Chemistry'
                          ? 'bg-[#42B883]'
                          : 'bg-[#F28C28]'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-lg bg-[#F1F5F2] px-2.5 py-1 font-semibold dark:bg-[#222D27]">
              Backlogs: {backlogSummary.open} open · {backlogSummary.scheduled} scheduled · {backlogSummary.cleared} cleared
            </span>
          </div>
        </section>

        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            <AlertTriangle className="h-4 w-4 text-[#F28C28]" />
            Cohort Weak Chapters (&lt; 75% Accuracy)
          </h3>
          {weakChapters.length === 0 ? (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#D5DFD9] p-6 text-xs text-[#087F70] dark:border-[#344139] dark:text-[#20A889]">
              <CheckCircle2 className="h-4 w-4" />
              <span>No chapters below 75% accuracy in current practice logs.</span>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#E3E9E5] text-xs dark:divide-[#2A3630]">
              {weakChapters.map((c) => (
                <li key={`${c.subject}-${c.chapter}`} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{c.chapter}</p>
                    <p className="text-[10px] text-[#626B67] dark:text-[#849188]">{c.subject} · {c.total} Qs attempted</p>
                  </div>
                  <span className="shrink-0 font-bold tabular-nums text-[#F28C28]">{c.accuracy}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Top Test Improvers */}
      {improvers.length > 0 && (
        <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            <TrendingUp className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
            Top Test Score Improvers
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {improvers.map((r) => (
              <div
                key={r.student.id}
                className="flex items-center justify-between rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-2 text-xs dark:border-[#344139] dark:bg-[#111815]"
              >
                <span className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  {r.student.full_name}
                </span>
                <span className="shrink-0 font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">
                  +{r.scoreDelta} pts
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Students At Risk + Intervention Recommendations */}
      <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            <Target className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
            Students At Risk &amp; Personalized Interventions ({filteredIntel.length})
          </h3>
          <div className="flex flex-wrap gap-1">
            {(['all', 'high', 'medium', 'low'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setRiskFilter(lvl)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                  riskFilter === lvl
                    ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                    : 'bg-[#F1F5F2] text-[#434D48] dark:bg-[#222D27] dark:text-[#AAB7AE]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {filteredIntel.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#D5DFD9] p-6 text-center text-xs text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
            No students match this risk filter.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E3E9E5] text-[11px] text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 pr-3">Risk</th>
                  <th className="py-2 pr-3">Consistency (14d)</th>
                  <th className="py-2 pr-3">Trend / Backlogs</th>
                  <th className="py-2 pr-3">Recommended Intervention</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E9E5] dark:divide-[#2A3630]">
                {filteredIntel.map((row) => (
                  <tr key={row.student.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{row.student.full_name}</p>
                      <p className="text-[10px] text-[#626B67] dark:text-[#849188]">
                        {row.practiceAccuracy !== null ? `Acc: ${row.practiceAccuracy}%` : 'No practice logs'}
                        {row.avgScore !== null ? ` · Avg: ${row.avgScore}` : ''}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          row.riskLevel === 'high'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : row.riskLevel === 'medium'
                              ? 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                              : 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                        }`}
                      >
                        {row.riskLevel}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Flame className={`h-3.5 w-3.5 ${row.activeDays14d >= 7 ? 'text-[#F28C28]' : 'text-slate-400'}`} />
                        {row.activeDays14d}/14d
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-[11px]">
                      {row.scoreDelta !== null ? (
                        <span className={`inline-flex items-center gap-0.5 font-semibold ${row.scoreDelta >= 0 ? 'text-[#087F70] dark:text-[#20A889]' : 'text-red-600 dark:text-red-400'}`}>
                          {row.scoreDelta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {row.scoreDelta >= 0 ? `+${row.scoreDelta}` : row.scoreDelta}
                        </span>
                      ) : (
                        <span className="text-[#626B67]">—</span>
                      )}
                      <span className="ml-1.5 text-[#626B67]">· {row.openBacklogs} backlog</span>
                    </td>
                    <td className="max-w-xs py-2.5 pr-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                      {row.recommendation}
                      {row.riskReasons.length > 0 && (
                        <span className="mt-0.5 block text-[10px] text-[#626B67] dark:text-[#849188]">
                          Signals: {row.riskReasons.join(' · ')}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        disabled={assigningId === row.student.id}
                        onClick={() => void handleQuickAssign(row)}
                        className="cursor-pointer rounded-lg bg-[#D9F0E8] px-2.5 py-1 text-[11px] font-semibold text-[#087F70] hover:bg-[#087F70] hover:text-white disabled:opacity-50 dark:bg-[#173D33] dark:text-[#20A889]"
                      >
                        {assigningId === row.student.id ? 'Assigning…' : 'Assign Target'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
