import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Download,
  Loader2,
  Printer,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react'
import {
  createAcademicTargetAdmin,
  createStudentNoteAdmin,
  deleteStudentNoteAdmin,
  fetchStudent360ExtraAdmin,
  fetchStudentNotesAdmin,
  type AdminStudentNoteRow,
  type Student360ExtraData,
} from '../../services/adminService'
import type { AdminAttemptRow } from '../../services/examService'
import type {
  AdminAuditLog,
  ContentReport,
  NeetSubject,
  StudentProfile,
} from '../../types/database'
import { showToast } from '../ui/Toast'
import { escapeHtml } from '../../utils/escapeHtml'

interface AdminStudent360ModalProps {
  currentUserId: string
  student: StudentProfile
  attempts: AdminAttemptRow[]
  reports: ContentReport[]
  auditLogs: AdminAuditLog[]
  onClose: () => void
  onError: (msg: string | null) => void
}

type ModalTab = 'overview' | 'performance' | 'progress' | 'activity' | 'tools'

export function AdminStudent360Modal({
  currentUserId,
  student,
  attempts,
  reports,
  auditLogs,
  onClose,
  onError,
}: AdminStudent360ModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('overview')
  const [notes, setNotes] = useState<AdminStudentNoteRow[]>([])
  const [notesLoading, setNotesLoading] = useState(false)
  const [newNote, setNewNote] = useState('')
  const [savingNote, setSavingNote] = useState(false)

  const [extra, setExtra] = useState<Student360ExtraData | null>(null)
  const [extraLoading, setExtraLoading] = useState(false)

  // Individual target assignment (writes to public.academic_targets)
  const [targetTitle, setTargetTitle] = useState('')
  const [targetSubject, setTargetSubject] = useState<NeetSubject | 'All'>('Biology')
  const [targetCadence, setTargetCadence] = useState<'daily' | 'weekly' | 'monthly'>('weekly')
  const [targetDeadline, setTargetDeadline] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  )
  const [assigningTarget, setAssigningTarget] = useState(false)

  useEffect(() => {
    let active = true
    setNotesLoading(true)
    setExtraLoading(true)

    fetchStudentNotesAdmin(student.id)
      .then((rows) => {
        if (active) setNotes(rows)
      })
      .catch((err) => {
        if (active) onError(err instanceof Error ? err.message : 'Failed to load private admin notes.')
      })
      .finally(() => {
        if (active) setNotesLoading(false)
      })

    fetchStudent360ExtraAdmin(student.id)
      .then((data) => {
        if (active) setExtra(data)
      })
      .catch(() => {
        // RLS may restrict student-private tables; keep graceful empty state
        if (active) {
          setExtra({
            practiceAttempts: [],
            studyTasks: [],
            backlogItems: [],
            revisionItems: [],
          })
        }
      })
      .finally(() => {
        if (active) setExtraLoading(false)
      })

    return () => {
      active = false
    }
  }, [student.id, onError])

  const userAttempts = useMemo(
    () =>
      attempts
        .filter((a) => a.user_id === student.id)
        .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime()),
    [attempts, student.id],
  )
  const userReports = useMemo(
    () => reports.filter((r) => r.user_id === student.id),
    [reports, student.id],
  )
  const userLogs = useMemo(
    () => auditLogs.filter((l) => l.actor_id === student.id || l.target_id === student.id),
    [auditLogs, student.id],
  )

  const scores = useMemo(
    () => userAttempts.map((a) => a.verified_score ?? a.raw_score ?? 0),
    [userAttempts],
  )
  const bestScore = scores.length ? Math.max(...scores) : 0
  const avgScore = scores.length
    ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length)
    : 0

  // Real subject-wise & chapter-wise stats from practice_attempts
  const subjectStats = useMemo(() => {
    const subjects: NeetSubject[] = ['Biology', 'Chemistry', 'Physics']
    const pa = extra?.practiceAttempts ?? []
    return subjects.map((subject) => {
      const rows = pa.filter((r) => r.subject === subject)
      const correct = rows.reduce((s, r) => s + r.correct_count, 0)
      const total = rows.reduce((s, r) => s + r.total_questions, 0)
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : null
      return { subject, attempts: rows.length, correct, total, accuracy }
    })
  }, [extra?.practiceAttempts])

  const chapterStats = useMemo(() => {
    const map = new Map<string, { chapter: string; subject: NeetSubject; correct: number; total: number }>()
    for (const r of extra?.practiceAttempts ?? []) {
      const key = `${r.subject}::${r.chapter}`
      const cur = map.get(key) ?? { chapter: r.chapter, subject: r.subject, correct: 0, total: 0 }
      cur.correct += r.correct_count
      cur.total += r.total_questions
      map.set(key, cur)
    }
    const all = Array.from(map.values()).map((c) => ({
      ...c,
      accuracy: c.total > 0 ? Math.round((c.correct / c.total) * 100) : 0,
    }))
    return {
      weak: all.filter((c) => c.accuracy < 75).sort((a, b) => a.accuracy - b.accuracy).slice(0, 5),
      strong: all.filter((c) => c.accuracy >= 75).sort((a, b) => b.accuracy - a.accuracy).slice(0, 5),
    }
  }, [extra?.practiceAttempts])

  const taskStats = useMemo(() => {
    const tasks = extra?.studyTasks ?? []
    const completed = tasks.filter((t) => t.status === 'completed').length
    const pending = tasks.filter((t) => t.status !== 'completed').length
    const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0
    return { total: tasks.length, completed, pending, pct }
  }, [extra?.studyTasks])

  const backlogStats = useMemo(() => {
    const items = extra?.backlogItems ?? []
    return {
      open: items.filter((b) => b.status === 'open').length,
      scheduled: items.filter((b) => b.status === 'scheduled').length,
      cleared: items.filter((b) => b.status === 'cleared').length,
      total: items.length,
    }
  }, [extra?.backlogItems])

  const revisionStats = useMemo(() => {
    const items = extra?.revisionItems ?? []
    const avgMastery = items.length
      ? Math.round(items.reduce((s, r) => s + r.mastery_level, 0) / items.length)
      : 0
    return { total: items.length, avgMastery }
  }, [extra?.revisionItems])

  const overallProgressPct = useMemo(() => {
    const parts: number[] = []
    if (taskStats.total > 0) parts.push(taskStats.pct)
    if (revisionStats.total > 0) parts.push(Math.min(100, revisionStats.avgMastery * 20))
    if (userAttempts.length > 0) parts.push(Math.min(100, userAttempts.length * 15))
    if (parts.length === 0) return 0
    return Math.round(parts.reduce((s, p) => s + p, 0) / parts.length)
  }, [taskStats, revisionStats, userAttempts.length])

  const academicStatus = useMemo(() => {
    const hasFlags = userAttempts.some((a) => a.tab_switches + a.fullscreen_exits >= 3)
    if (hasFlags || userReports.some((r) => r.status === 'open')) {
      return { label: 'Needs Attention', cls: 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]' }
    }
    if (avgScore >= 500 || bestScore >= 550) {
      return { label: 'Top Performer', cls: 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]' }
    }
    if (userAttempts.length > 0 || (extra?.practiceAttempts.length ?? 0) > 0) {
      return { label: 'Active Learner', cls: 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]' }
    }
    return { label: 'New Student', cls: 'bg-[#F1F5F2] text-[#434D48] dark:bg-[#222D27] dark:text-[#AAB7AE]' }
  }, [userAttempts, userReports, avgScore, bestScore, extra?.practiceAttempts.length])

  const lastActiveIso = useMemo(() => {
    const candidates = [
      student.updated_at,
      ...userAttempts.map((a) => a.submitted_at ?? a.started_at),
      ...userReports.map((r) => r.created_at),
      ...userLogs.map((l) => l.created_at),
    ].filter(Boolean)
    if (candidates.length === 0) return null
    return candidates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0]
  }, [student.updated_at, userAttempts, userReports, userLogs])

  const handleAddNote = async () => {
    if (newNote.trim().length < 2) return
    setSavingNote(true)
    onError(null)
    try {
      const created = await createStudentNoteAdmin(currentUserId, student.id, newNote)
      setNotes((prev) => [created, ...prev])
      setNewNote('')
      showToast('Private admin note saved')
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not save admin note.')
    } finally {
      setSavingNote(false)
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    const prev = notes
    setNotes((curr) => curr.filter((n) => n.id !== noteId))
    try {
      await deleteStudentNoteAdmin(noteId)
    } catch (err) {
      setNotes(prev)
      onError(err instanceof Error ? err.message : 'Could not delete admin note.')
    }
  }

  const handleAssignTarget = async () => {
    if (targetTitle.trim().length < 3) return
    setAssigningTarget(true)
    onError(null)
    try {
      await createAcademicTargetAdmin(currentUserId, {
        title: targetTitle.trim(),
        cadence: targetCadence,
        subject: targetSubject,
        deadline: targetDeadline,
        student_id: student.id,
      })
      setTargetTitle('')
      showToast(`Target assigned to ${student.full_name}`)
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not assign target.')
    } finally {
      setAssigningTarget(false)
    }
  }

  const exportUserJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            profile: student,
            summary: { attempts: userAttempts.length, bestScore, avgScore, overallProgressPct },
            attempts: userAttempts,
            practiceAttempts: extra?.practiceAttempts ?? [],
            reports: userReports,
            auditLogs: userLogs,
          },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `neetora-student-${student.id.slice(0, 8)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportPrintableReport = () => {
    const w = window.open('', '_blank', 'width=820,height=900')
    if (!w) {
      showToast('Please allow pop-ups to print PDF report', 'info')
      return
    }
    const safeName = escapeHtml(student.full_name)
    const safeMode = escapeHtml(student.preparation_mode)
    const safeLang = escapeHtml(student.preferred_language)
    const safeStatus = escapeHtml(academicStatus.label)
    const attemptRows = userAttempts
      .map(
        (a) =>
          `<tr><td>${escapeHtml(a.exams?.title ?? 'Mock Test')}</td><td>${escapeHtml(new Date(a.started_at).toLocaleDateString())}</td><td>${escapeHtml(a.status)}</td><td><strong>${escapeHtml(a.verified_score ?? a.raw_score ?? 0)}</strong></td></tr>`,
      )
      .join('')
    w.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>NEETORA Student Report — ${safeName}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; color: #171B1A; padding: 32px; line-height: 1.5; }
            h1 { color: #087F70; margin-bottom: 4px; font-size: 22px; }
            .meta { color: #626B67; font-size: 12px; margin-bottom: 20px; }
            .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
            .card { border: 1px solid #D5DFD9; border-radius: 10px; padding: 12px; }
            .label { font-size: 10px; text-transform: uppercase; color: #626B67; }
            .val { font-size: 18px; font-weight: 700; margin-top: 2px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; }
            th, td { border-bottom: 1px solid #E3E9E5; padding: 8px 6px; text-align: left; }
            th { background: #F8FAF8; font-weight: 600; }
            .footer { margin-top: 32px; font-size: 11px; color: #626B67; }
          </style>
        </head>
        <body>
          <h1>NEETORA Student Performance Report</h1>
          <div class="meta">${safeName} · NEET ${escapeHtml(student.neet_attempt_year)} · ${safeMode} · ${safeLang} · Generated ${escapeHtml(new Date().toLocaleString())}</div>
          <div class="grid">
            <div class="card"><div class="label">Status</div><div class="val">${safeStatus}</div></div>
            <div class="card"><div class="label">Mock Attempts</div><div class="val">${userAttempts.length}</div></div>
            <div class="card"><div class="label">Best Score</div><div class="val">${bestScore}</div></div>
            <div class="card"><div class="label">Avg Score</div><div class="val">${avgScore}</div></div>
          </div>
          <h3>Mock Test History</h3>
          ${userAttempts.length === 0 ? '<p>No mock test attempts recorded yet.</p>' : `<table><thead><tr><th>Exam</th><th>Date</th><th>Status</th><th>Score</th></tr></thead><tbody>${attemptRows}</tbody></table>`}
          <div class="footer">Private admin notes are excluded from student-facing PDF reports.</div>
        </body>
      </html>
    `)
    w.document.close()
    w.focus()
    w.print()
  }

  const tabs: Array<{ id: ModalTab; label: string; icon: typeof Award }> = [
    { id: 'overview', label: 'Overview', icon: Award },
    { id: 'performance', label: 'Performance', icon: BarChart3 },
    { id: 'progress', label: 'Study Progress', icon: BookOpen },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'tools', label: 'Admin Tools', icon: StickyNote },
  ]

  const chartAttempts = [...userAttempts].reverse().slice(-8)
  const maxChartScore = Math.max(1, ...chartAttempts.map((a) => Math.max(0, a.verified_score ?? a.raw_score ?? 0)))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${student.full_name} Student 360 profile`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D5DFD9] bg-white shadow-2xl dark:border-[#344139] dark:bg-[#19221E]">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E3E9E5] p-5 dark:border-[#344139]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                {student.full_name} — Student 360°
              </h3>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${academicStatus.cls}`}>
                {academicStatus.label}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-[#626B67] dark:text-[#849188]">
              ID: {student.id.slice(0, 12)}… · Role: {student.role} · Joined {new Date(student.created_at).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={exportPrintableReport}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PDF Report</span>
            </button>
            <button
              type="button"
              onClick={exportUserJson}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D5DFD9] px-2.5 py-1.5 text-xs font-semibold text-[#171B1A] hover:bg-[#F1F5F2] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">JSON</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close student profile"
              className="cursor-pointer rounded-lg p-1.5 text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Wrapped modal tab bar (zero horizontal scroll) */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#E3E9E5] bg-[#F8FAF8] px-5 py-2.5 dark:border-[#344139] dark:bg-[#111815]">
          {tabs.map((t) => {
            const Icon = t.icon
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                    : 'text-[#434D48] hover:bg-[#E3E9E5]/60 dark:text-[#AAB7AE] dark:hover:bg-[#222D27]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">NEET Target Year</span>
                  <p className="mt-0.5 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">{student.neet_attempt_year}</p>
                </div>
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">Study Mode</span>
                  <p className="mt-0.5 text-sm font-bold capitalize text-[#171B1A] dark:text-[#F1F5F2]">{student.preparation_mode}</p>
                </div>
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">Language</span>
                  <p className="mt-0.5 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">{student.preferred_language}</p>
                </div>
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">Daily Study Target</span>
                  <p className="mt-0.5 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">{student.daily_study_hours} hrs/day</p>
                </div>
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">Best / Avg Score</span>
                  <p className="mt-0.5 text-sm font-bold text-[#087F70] dark:text-[#20A889]">{bestScore} / {avgScore}</p>
                </div>
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">Mock Attempts</span>
                  <p className="mt-0.5 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">{userAttempts.length}</p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-[#344139] dark:bg-[#111815]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    Overall Preparation Progress Indicator
                  </span>
                  <span className="font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">
                    {overallProgressPct}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E3E9E5] dark:bg-[#222D27]">
                  <div
                    style={{ width: `${overallProgressPct}%` }}
                    className="h-full rounded-full bg-[#087F70] transition-all dark:bg-[#20A889]"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[#626B67] dark:text-[#849188]">
                  Calculated from real mock attempts, study task completion, and revision mastery where accessible.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="space-y-4">
              {/* Score Progression */}
              <div className="rounded-xl border border-[#E3E9E5] p-4 dark:border-[#344139]">
                <h4 className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Score Progression ({chartAttempts.length} attempts)
                </h4>
                {chartAttempts.length === 0 ? (
                  <p className="mt-2 text-[#626B67] dark:text-[#849188]">No mock test attempts recorded yet.</p>
                ) : (
                  <div className="mt-3 flex h-28 items-end gap-2">
                    {chartAttempts.map((a) => {
                      const sc = a.verified_score ?? a.raw_score ?? 0
                      const h = Math.max(10, Math.round((Math.max(0, sc) / maxChartScore) * 100))
                      return (
                        <div key={a.id} className="flex flex-1 flex-col items-center gap-1">
                          <span className="text-[10px] font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">
                            {sc}
                          </span>
                          <div className="flex h-16 w-full items-end justify-center">
                            <div
                              style={{ height: `${h}%` }}
                              className="w-full max-w-[26px] rounded-t-md bg-[#087F70] dark:bg-[#20A889]"
                            />
                          </div>
                          <span className="text-[9px] text-[#626B67] dark:text-[#849188]">
                            {new Date(a.started_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Subject Accuracy */}
              <div className="rounded-xl border border-[#E3E9E5] p-4 dark:border-[#344139]">
                <h4 className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Subject-wise Accuracy (Practice Bank)
                </h4>
                {extraLoading ? (
                  <p className="mt-2 flex items-center gap-1.5 text-[#626B67]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading practice stats…
                  </p>
                ) : (extra?.practiceAttempts.length ?? 0) === 0 ? (
                  <p className="mt-2 text-[#626B67] dark:text-[#849188]">
                    No readable practice attempts found for this student.
                  </p>
                ) : (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {subjectStats.map((s) => (
                      <div key={s.subject} className="rounded-xl bg-[#F8FAF8] p-3 dark:bg-[#111815]">
                        <p className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{s.subject}</p>
                        <p className="mt-1 text-lg font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">
                          {s.accuracy !== null ? `${s.accuracy}%` : '—'}
                        </p>
                        <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
                          {s.correct}/{s.total} correct
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Weak / Strong chapters */}
              {(chapterStats.weak.length > 0 || chapterStats.strong.length > 0) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E3E9E5] p-3.5 dark:border-[#344139]">
                    <h4 className="font-semibold text-[#b45309] dark:text-[#F0A34A]">Weak Chapters (&lt; 75%)</h4>
                    {chapterStats.weak.length === 0 ? (
                      <p className="mt-1.5 text-[#626B67]">None below 75%.</p>
                    ) : (
                      <ul className="mt-2 space-y-1.5">
                        {chapterStats.weak.map((c) => (
                          <li key={`${c.subject}-${c.chapter}`} className="flex justify-between gap-2">
                            <span className="truncate">{c.chapter} ({c.subject})</span>
                            <span className="font-bold text-[#F28C28]">{c.accuracy}%</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#E3E9E5] p-3.5 dark:border-[#344139]">
                    <h4 className="font-semibold text-[#087F70] dark:text-[#20A889]">Strong Chapters (≥ 75%)</h4>
                    {chapterStats.strong.length === 0 ? (
                      <p className="mt-1.5 text-[#626B67]">No chapters ≥ 75% yet.</p>
                    ) : (
                      <ul className="mt-2 space-y-1.5">
                        {chapterStats.strong.map((c) => (
                          <li key={`${c.subject}-${c.chapter}`} className="flex justify-between gap-2">
                            <span className="truncate">{c.chapter} ({c.subject})</span>
                            <span className="font-bold text-[#087F70] dark:text-[#20A889]">{c.accuracy}%</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* Mock Test History */}
              <div>
                <h4 className="mb-2 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Mock Test History ({userAttempts.length})
                </h4>
                {userAttempts.length === 0 ? (
                  <p className="text-[#626B67] dark:text-[#849188]">No mock test attempts yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {userAttempts.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between rounded-xl border border-[#E3E9E5] px-3 py-2 dark:border-[#344139]"
                      >
                        <div>
                          <p className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                            {a.exams?.title ?? `Exam ${a.exam_id.slice(0, 6)}`}
                          </p>
                          <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
                            {new Date(a.started_at).toLocaleString()} · {a.status} · Flags: {a.tab_switches + a.fullscreen_exits}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-[#087F70] dark:text-[#20A889]">
                          {a.verified_score ?? a.raw_score ?? 0} marks
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'progress' && (
            <div className="space-y-4">
              {extraLoading ? (
                <p className="flex items-center gap-1.5 text-[#626B67]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading study progress…
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3.5 dark:border-[#344139] dark:bg-[#111815]">
                      <p className="text-[#626B67] dark:text-[#849188]">Study Tasks</p>
                      <p className="mt-1 text-lg font-bold text-[#087F70] dark:text-[#20A889]">
                        {taskStats.completed} / {taskStats.total}
                      </p>
                      <p className="text-[11px] text-[#626B67] dark:text-[#849188]">{taskStats.pending} pending</p>
                    </div>
                    <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3.5 dark:border-[#344139] dark:bg-[#111815]">
                      <p className="text-[#626B67] dark:text-[#849188]">Backlog</p>
                      <p className="mt-1 text-lg font-bold text-[#F28C28]">
                        {backlogStats.open} open
                      </p>
                      <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
                        {backlogStats.scheduled} scheduled · {backlogStats.cleared} cleared
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3.5 dark:border-[#344139] dark:bg-[#111815]">
                      <p className="text-[#626B67] dark:text-[#849188]">Revision Items</p>
                      <p className="mt-1 text-lg font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                        {revisionStats.total}
                      </p>
                      <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
                        Avg mastery: {revisionStats.avgMastery}/5
                      </p>
                    </div>
                  </div>
                  {(taskStats.total === 0 && backlogStats.total === 0 && revisionStats.total === 0) && (
                    <p className="rounded-xl border border-dashed border-[#D5DFD9] p-4 text-center text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
                      No student-level tasks, backlog, or revision records returned (student may not have created any yet, or admin SELECT RLS is not enabled on those tables).
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">Account Status</span>
                  <p className="mt-0.5 flex items-center gap-1.5 font-bold text-[#087F70] dark:text-[#20A889]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Active ({student.role})
                  </p>
                </div>
                <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
                  <span className="text-[#626B67] dark:text-[#849188]">Last Recorded Activity</span>
                  <p className="mt-0.5 font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                    {lastActiveIso ? new Date(lastActiveIso).toLocaleString() : 'Not recorded'}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Submitted Reports ({userReports.length})
                </h4>
                {userReports.length === 0 ? (
                  <p className="text-[#626B67] dark:text-[#849188]">No reports submitted.</p>
                ) : (
                  <div className="space-y-1.5">
                    {userReports.map((r) => (
                      <div key={r.id} className="rounded-xl border border-[#E3E9E5] px-3 py-2 dark:border-[#344139]">
                        <p className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{r.description}</p>
                        <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
                          Status: {r.status} · {new Date(r.created_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Audit Timeline ({userLogs.length})
                </h4>
                {userLogs.length === 0 ? (
                  <p className="text-[#626B67] dark:text-[#849188]">No audit events recorded.</p>
                ) : (
                  <div className="space-y-1.5">
                    {userLogs.slice(0, 15).map((l) => (
                      <div key={l.id} className="flex items-center justify-between rounded-xl border border-[#E3E9E5] px-3 py-2 dark:border-[#344139]">
                        <span className="font-mono text-[11px] font-semibold text-[#087F70] dark:text-[#20A889]">{l.action}</span>
                        <span className="text-[10px] text-[#626B67] dark:text-[#849188]">{new Date(l.created_at).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="space-y-5">
              {/* Assign Individual Target */}
              <div className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-4 dark:border-[#344139] dark:bg-[#111815]">
                <h4 className="mb-2 flex items-center gap-1.5 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" />
                  <span>Assign Individual Target (Academic Planner)</span>
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={targetTitle}
                    onChange={(e) => setTargetTitle(e.target.value)}
                    placeholder="e.g. Complete Electrostatics PYQs"
                    className="rounded-xl border border-[#D5DFD9] bg-white px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2]"
                  />
                  <div className="flex gap-2">
                    <select
                      value={targetSubject}
                      onChange={(e) => setTargetSubject(e.target.value as NeetSubject | 'All')}
                      className="flex-1 rounded-xl border border-[#D5DFD9] bg-white px-2.5 py-2 text-xs dark:border-[#344139] dark:bg-[#19221E]"
                    >
                      <option value="All">All</option>
                      <option value="Biology">Biology</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Physics">Physics</option>
                    </select>
                    <select
                      value={targetCadence}
                      onChange={(e) => setTargetCadence(e.target.value as 'daily' | 'weekly' | 'monthly')}
                      className="flex-1 rounded-xl border border-[#D5DFD9] bg-white px-2.5 py-2 text-xs dark:border-[#344139] dark:bg-[#19221E]"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="date"
                    value={targetDeadline}
                    onChange={(e) => setTargetDeadline(e.target.value)}
                    className="rounded-xl border border-[#D5DFD9] bg-white px-2.5 py-1.5 text-xs dark:border-[#344139] dark:bg-[#19221E]"
                  />
                  <button
                    type="button"
                    disabled={assigningTarget || targetTitle.trim().length < 3}
                    onClick={() => void handleAssignTarget()}
                    className="cursor-pointer rounded-xl bg-[#087F70] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
                  >
                    {assigningTarget ? 'Assigning…' : 'Assign Target'}
                  </button>
                </div>
              </div>

              {/* Private Admin Notes */}
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  <StickyNote className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" />
                  <span>Private Admin &amp; Intervention Notes ({notes.length})</span>
                </h4>
                <div className="mb-2.5 flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        void handleAddNote()
                      }
                    }}
                    placeholder="Add private note (never visible to students)…"
                    className="flex-1 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
                  />
                  <button
                    type="button"
                    disabled={savingNote || newNote.trim().length < 2}
                    onClick={() => void handleAddNote()}
                    className="cursor-pointer rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
                  >
                    {savingNote ? 'Saving…' : 'Add Note'}
                  </button>
                </div>
                {notesLoading ? (
                  <p className="text-[#626B67]">Loading notes…</p>
                ) : notes.length === 0 ? (
                  <p className="text-[#626B67] dark:text-[#849188]">No private notes recorded yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]"
                      >
                        <div>
                          <p className="text-[#171B1A] dark:text-[#F1F5F2]">{n.note}</p>
                          <p className="mt-0.5 text-[10px] text-[#626B67] dark:text-[#849188]">
                            {new Date(n.created_at).toLocaleString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label="Delete note"
                          onClick={() => void handleDeleteNote(n.id)}
                          className="cursor-pointer rounded p-1 text-[#626B67] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
