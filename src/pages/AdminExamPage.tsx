import { lazy, Suspense, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { printExamDocument } from '../utils/printExamPaper'
import { AdminBulkImportModal } from '../components/admin/AdminBulkImportModal'
import { AdminExamAnalyticsCard } from '../components/admin/AdminExamAnalyticsCard'
import { AdminExamSettingsModal } from '../components/admin/AdminExamSettingsModal'
import { AdminNav, type AdminTab } from '../components/admin/AdminNav'
import { AdminOverviewDashboard } from '../components/admin/AdminOverviewDashboard'

const AdminActivityPanel = lazy(() =>
  import('../components/admin/AdminActivityPanel').then((m) => ({ default: m.AdminActivityPanel })),
)
const AdminAiControlPanel = lazy(() =>
  import('../components/admin/AdminAiControlPanel').then((m) => ({ default: m.AdminAiControlPanel })),
)
const AdminAnalyticsPanel = lazy(() =>
  import('../components/admin/AdminAnalyticsPanel').then((m) => ({ default: m.AdminAnalyticsPanel })),
)
const AdminBatchesPanel = lazy(() =>
  import('../components/admin/AdminBatchesPanel').then((m) => ({ default: m.AdminBatchesPanel })),
)
const AdminInsightsPanel = lazy(() =>
  import('../components/admin/AdminInsightsPanel').then((m) => ({ default: m.AdminInsightsPanel })),
)
const AdminIntelligencePanel = lazy(() =>
  import('../components/admin/AdminIntelligencePanel').then((m) => ({ default: m.AdminIntelligencePanel })),
)
const AdminMaterialsPanel = lazy(() =>
  import('../components/admin/AdminMaterialsPanel').then((m) => ({ default: m.AdminMaterialsPanel })),
)
const AdminModerationPanel = lazy(() =>
  import('../components/admin/AdminModerationPanel').then((m) => ({ default: m.AdminModerationPanel })),
)
const AdminPlannerPanel = lazy(() =>
  import('../components/admin/AdminPlannerPanel').then((m) => ({ default: m.AdminPlannerPanel })),
)
const AdminPyqCmsPanel = lazy(() =>
  import('../components/admin/AdminPyqCmsPanel').then((m) => ({ default: m.AdminPyqCmsPanel })),
)
const AdminSecurityPanel = lazy(() =>
  import('../components/admin/AdminSecurityPanel').then((m) => ({ default: m.AdminSecurityPanel })),
)
const AdminUsersPanel = lazy(() =>
  import('../components/admin/AdminUsersPanel').then((m) => ({ default: m.AdminUsersPanel })),
)

const QUESTION_DRAFT_KEY = 'neetora_admin_q_draft_v1'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { NCERT_QUESTION_BANK } from '../data/ncertQuestions'
import {
  fetchAllUsersAdmin,
  fetchAuditLogsAdmin,
  fetchContentReportsAdmin,
  fetchCustomPyqsAdmin,
} from '../services/adminService'
import {
  createExam,
  createExamQuestion,
  deleteExam,
  deleteExamQuestion,
  fetchAllAttemptsAdmin,
  fetchAllExamsAdmin,
  fetchAttemptAntiCheatLogs,
  fetchExamQuestions,
  reorderExamQuestions,
  updateExamQuestion,
  updateExamStatus,
  uploadQuestionImage,
  verifyAndReleaseAttempt,
  type AdminAttemptRow,
} from '../services/examService'
import type {
  AdminAuditLog,
  ContentReport,
  CustomPyq,
  Exam,
  ExamAntiCheatLog,
  ExamQuestion,
  NeetSubject,
  StudentProfile,
} from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function AdminExamPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<AdminTab>('overview')
  const [exams, setExams] = useState<Exam[]>([])
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [questions, setQuestions] = useState<ExamQuestion[]>([])
  const [attempts, setAttempts] = useState<AdminAttemptRow[]>([])
  const [users, setUsers] = useState<StudentProfile[]>([])
  const [customPyqs, setCustomPyqs] = useState<CustomPyq[]>([])
  const [reports, setReports] = useState<ContentReport[]>([])
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // New exam form
  const [examTitle, setExamTitle] = useState('')
  const [examDesc, setExamDesc] = useState('')
  const [duration, setDuration] = useState(60)
  const [totalMarks, setTotalMarks] = useState(180)
  const [creatingExam, setCreatingExam] = useState(false)
  const [editingExam, setEditingExam] = useState<Exam | null>(null)

  // New question form
  const [qSubject, setQSubject] = useState<NeetSubject>('Physics')
  const [qText, setQText] = useState('')
  const [qImageUrl, setQImageUrl] = useState('')
  const [uploadingImg, setUploadingImg] = useState(false)
  const [opt0, setOpt0] = useState('')
  const [opt1, setOpt1] = useState('')
  const [opt2, setOpt2] = useState('')
  const [opt3, setOpt3] = useState('')
  const [correctOpt, setCorrectOpt] = useState(0)
  const [qMarks, setQMarks] = useState(4)
  const [qNegative, setQNegative] = useState(1)
  const [qExplanation, setQExplanation] = useState('')
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [addingQ, setAddingQ] = useState(false)

  // Restore saved question draft (new questions only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(QUESTION_DRAFT_KEY)
      if (!raw) return
      const d = JSON.parse(raw) as Record<string, unknown>
      if (typeof d.qText === 'string') setQText(d.qText)
      if (typeof d.opt0 === 'string') setOpt0(d.opt0)
      if (typeof d.opt1 === 'string') setOpt1(d.opt1)
      if (typeof d.opt2 === 'string') setOpt2(d.opt2)
      if (typeof d.opt3 === 'string') setOpt3(d.opt3)
      if (typeof d.qExplanation === 'string') setQExplanation(d.qExplanation)
      if (typeof d.qMarks === 'number') setQMarks(d.qMarks)
      if (typeof d.qNegative === 'number') setQNegative(d.qNegative)
      if (typeof d.correctOpt === 'number') setCorrectOpt(d.correctOpt)
      if (d.qSubject === 'Physics' || d.qSubject === 'Chemistry' || d.qSubject === 'Biology') {
        setQSubject(d.qSubject)
      }
    } catch {
      // ignore invalid draft
    }
  }, [])

  // Auto-save question draft while typing a new question
  useEffect(() => {
    if (editingQuestionId) return
    const hasContent = Boolean(qText || opt0 || opt1 || opt2 || opt3 || qExplanation)
    try {
      if (!hasContent) {
        localStorage.removeItem(QUESTION_DRAFT_KEY)
        return
      }
      localStorage.setItem(
        QUESTION_DRAFT_KEY,
        JSON.stringify({
          qSubject,
          qText,
          opt0,
          opt1,
          opt2,
          opt3,
          correctOpt,
          qMarks,
          qNegative,
          qExplanation,
        }),
      )
    } catch {
      // ignore quota
    }
  }, [editingQuestionId, qSubject, qText, opt0, opt1, opt2, opt3, correctOpt, qMarks, qNegative, qExplanation])

  // Import from existing web question bank
  const [bankOpen, setBankOpen] = useState(false)
  const [bulkImportOpen, setBulkImportOpen] = useState(false)
  const [bankSubject, setBankSubject] = useState<NeetSubject | 'All'>('All')
  const [bankSearch, setBankSearch] = useState('')
  const [bankSelectedIds, setBankSelectedIds] = useState<string[]>([])
  const [importingBank, setImportingBank] = useState(false)

  const handleImportFromBank = async () => {
    if (!selectedExam || bankSelectedIds.length === 0) return
    setImportingBank(true)
    setError(null)
    try {
      const chosen = NCERT_QUESTION_BANK.filter(
        (q) =>
          bankSelectedIds.includes(q.id) &&
          q.options.length >= 4 &&
          q.correctIndex !== null,
      )
      for (let i = 0; i < chosen.length; i++) {
        const q = chosen[i]
        await createExamQuestion({
          exam_id: selectedExam.id,
          subject: q.subject,
          question_text: q.question,
          image_url: q.imageUrl ?? null,
          options: q.options.slice(0, 4),
          correct_option: q.correctIndex ?? 0,
          explanation: q.explanation || null,
          marks: 4,
          negative_marks: 1,
          order_index: questions.length + i,
        })
      }
      const updated = await fetchExamQuestions(selectedExam.id)
      setQuestions(updated)
      setBankSelectedIds([])
      setBankOpen(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not import questions.',
      )
    } finally {
      setImportingBank(false)
    }
  }

  // Result verification state
  const [inspectAttemptId, setInspectAttemptId] = useState<string | null>(null)
  const [logs, setLogs] = useState<ExamAntiCheatLog[]>([])
  const [scoreInputs, setScoreInputs] = useState<Record<string, number>>({})
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({})
  const [releasingId, setReleasingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchAllExamsAdmin(),
      fetchAllAttemptsAdmin(),
      fetchAllUsersAdmin().catch(() => [] as StudentProfile[]),
      fetchCustomPyqsAdmin().catch(() => [] as CustomPyq[]),
      fetchContentReportsAdmin().catch(() => [] as ContentReport[]),
      fetchAuditLogsAdmin().catch(() => [] as AdminAuditLog[]),
    ])
      .then(
        ([
          examRows,
          attemptRows,
          userRows,
          pyqRows,
          reportRows,
          logRows,
        ]) => {
          if (!active) return
          setExams(examRows)
          setAttempts(attemptRows)
          setUsers(userRows)
          setCustomPyqs(pyqRows)
          setReports(reportRows)
          setAuditLogs(logRows)
          const initialScores: Record<string, number> = {}
          const initialNotes: Record<string, string> = {}
          for (const a of attemptRows) {
            initialScores[a.id] = a.verified_score ?? a.raw_score ?? 0
            initialNotes[a.id] = a.admin_notes ?? ''
          }
          setScoreInputs(initialScores)
          setNoteInputs(initialNotes)
        },
      )
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load admin data.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSelectExam = async (exam: Exam) => {
    setSelectedExam(exam)
    setError(null)
    try {
      const qs = await fetchExamQuestions(exam.id)
      setQuestions(qs)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load questions.',
      )
    }
  }

  const handleCreateExam = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || examTitle.trim().length < 3) return
    setError(null)
    setCreatingExam(true)
    try {
      const created = await createExam(user.id, {
        title: examTitle.trim(),
        description: examDesc.trim(),
        duration_minutes: duration,
        total_marks: totalMarks,
        negative_marking: 1,
        status: 'draft',
      })
      setExams((prev) => [created, ...prev])
      setExamTitle('')
      setExamDesc('')
      await handleSelectExam(created)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create exam.')
    } finally {
      setCreatingExam(false)
    }
  }

  const handleToggleExamStatus = async (exam: Exam) => {
    const next: Exam['status'] =
      exam.status === 'published' ? 'draft' : 'published'
    try {
      await updateExamStatus(exam.id, next)
      setExams((prev) =>
        prev.map((e) => (e.id === exam.id ? { ...e, status: next } : e)),
      )
      if (selectedExam?.id === exam.id) {
        setSelectedExam({ ...exam, status: next })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.')
    }
  }

  const handleCloneExam = async (exam: Exam) => {
    if (!user) return
    setError(null)
    try {
      const cloned = await createExam(user.id, {
        title: `${exam.title} (Copy)`,
        description: exam.description,
        duration_minutes: exam.duration_minutes,
        total_marks: exam.total_marks,
        negative_marking: exam.negative_marking,
        status: 'draft',
      })
      const sourceQs = await fetchExamQuestions(exam.id)
      for (let i = 0; i < sourceQs.length; i++) {
        const q = sourceQs[i]
        await createExamQuestion({
          exam_id: cloned.id,
          subject: q.subject,
          question_text: q.question_text,
          image_url: q.image_url,
          options: q.options,
          correct_option: q.correct_option,
          marks: q.marks,
          negative_marks: q.negative_marks,
          explanation: q.explanation,
          order_index: i + 1,
        })
      }
      setExams((prev) => [cloned, ...prev])
      await handleSelectExam(cloned)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clone exam.')
    }
  }

  const handleBulkReleasePending = async () => {
    const pending = attempts.filter((a) => a.status === 'submitted')
    if (pending.length === 0) return
    if (!window.confirm(`Release results for all ${pending.length} pending attempt(s)?`)) {
      return
    }
    setError(null)
    try {
      for (const a of pending) {
        const score = scoreInputs[a.id] ?? a.verified_score ?? a.raw_score ?? 0
        const notes = noteInputs[a.id] ?? a.admin_notes ?? ''
        await verifyAndReleaseAttempt(a.id, score, notes)
      }
      const pendingIds = new Set(pending.map((p) => p.id))
      setAttempts((prev) =>
        prev.map((a) =>
          pendingIds.has(a.id)
            ? {
                ...a,
                status: 'released',
                verified_score: scoreInputs[a.id] ?? a.verified_score ?? a.raw_score ?? 0,
                admin_notes: noteInputs[a.id] ?? a.admin_notes ?? '',
              }
            : a,
        ),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk release failed.')
    }
  }

  const handleDeleteExam = async (examId: string) => {
    const target = exams.find((e) => e.id === examId)
    if (!window.confirm(`Delete exam "${target?.title ?? 'this exam'}" and all its questions?`)) {
      return
    }
    try {
      await deleteExam(examId)
      setExams((prev) => prev.filter((e) => e.id !== examId))
      if (selectedExam?.id === examId) {
        setSelectedExam(null)
        setQuestions([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete exam failed.')
    }
  }

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    setUploadingImg(true)
    try {
      const url = await uploadQuestionImage(file)
      setQImageUrl(url)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Image upload failed.',
      )
    } finally {
      setUploadingImg(false)
    }
  }

  const resetQuestionForm = () => {
    setEditingQuestionId(null)
    setQText('')
    setQImageUrl('')
    setOpt0('')
    setOpt1('')
    setOpt2('')
    setOpt3('')
    setCorrectOpt(0)
    setQMarks(4)
    setQNegative(1)
    setQExplanation('')
    setPreviewOpen(false)
    try {
      localStorage.removeItem(QUESTION_DRAFT_KEY)
    } catch {
      // ignore
    }
  }

  const handleEditQuestion = (q: ExamQuestion) => {
    setEditingQuestionId(q.id)
    setQSubject(q.subject)
    setQText(q.question_text)
    setQImageUrl(q.image_url ?? '')
    setOpt0(q.options[0] ?? '')
    setOpt1(q.options[1] ?? '')
    setOpt2(q.options[2] ?? '')
    setOpt3(q.options[3] ?? '')
    setCorrectOpt(q.correct_option)
    setQMarks(q.marks)
    setQNegative(q.negative_marks)
    setQExplanation(q.explanation ?? '')
    setPreviewOpen(false)
  }

  const handleMoveQuestion = async (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir
    if (nextIdx < 0 || nextIdx >= questions.length) return
    const copy = [...questions]
    const [item] = copy.splice(index, 1)
    copy.splice(nextIdx, 0, item)
    setQuestions(copy.map((q, i) => ({ ...q, order_index: i + 1 })))
    try {
      await reorderExamQuestions(copy.map((q) => q.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reorder questions.')
    }
  }

  const handleAddQuestion = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedExam || !qText.trim() || !opt0 || !opt1 || !opt2 || !opt3) {
      return
    }
    setError(null)
    setAddingQ(true)
    try {
      if (editingQuestionId) {
        const updated = await updateExamQuestion(editingQuestionId, {
          subject: qSubject,
          question_text: qText.trim(),
          image_url: qImageUrl.trim() || null,
          options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
          correct_option: correctOpt,
          marks: Math.max(1, qMarks),
          negative_marks: Math.max(0, qNegative),
          explanation: qExplanation.trim() || null,
        })
        setQuestions((prev) =>
          prev.map((q) => (q.id === editingQuestionId ? updated : q)),
        )
        resetQuestionForm()
      } else {
        const created = await createExamQuestion({
          exam_id: selectedExam.id,
          subject: qSubject,
          question_text: qText.trim(),
          image_url: qImageUrl.trim() || null,
          options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
          correct_option: correctOpt,
          marks: Math.max(1, qMarks),
          negative_marks: Math.max(0, qNegative),
          explanation: qExplanation.trim() || null,
          order_index: questions.length + 1,
        })
        setQuestions((prev) => [...prev, created])
        resetQuestionForm()
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save question.',
      )
    } finally {
      setAddingQ(false)
    }
  }

  const handleInspectLogs = async (attemptId: string) => {
    if (inspectAttemptId === attemptId) {
      setInspectAttemptId(null)
      return
    }
    setInspectAttemptId(attemptId)
    try {
      const data = await fetchAttemptAntiCheatLogs(attemptId)
      setLogs(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load logs.')
    }
  }

  const handleVerifyAndRelease = async (attemptId: string) => {
    setReleasingId(attemptId)
    setError(null)
    try {
      const score = scoreInputs[attemptId] ?? 0
      const notes = noteInputs[attemptId] ?? ''
      await verifyAndReleaseAttempt(attemptId, score, notes)
      setAttempts((prev) =>
        prev.map((a) =>
          a.id === attemptId
            ? {
                ...a,
                status: 'released',
                verified_score: score,
                admin_notes: notes,
              }
            : a,
        ),
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not release result.',
      )
    } finally {
      setReleasingId(null)
    }
  }

  const openReportsCount = reports.filter((r) => r.status === 'open').length
  const pendingVerificationCount = attempts.filter(
    (a) => a.status === 'submitted',
  ).length

  return (
    <AppShell
      title="NEETORA Academic Control Center"
      subtitle="Manage students, tests, question bank, materials, planner, AI Tutor, analytics & security"
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-6">
        <AdminNav
          activeTab={tab}
          onSelect={setTab}
          counts={{
            users: users.length,
            exams: exams.length,
            attempts: attempts.length,
            pendingVerification: pendingVerificationCount,
            pyqs: customPyqs.length,
            openReports: openReportsCount,
          }}
        />

        <div className="min-w-0 flex-1">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-[#D5DFD9] bg-white py-16 text-sm text-[#626B67] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#087F70] dark:text-[#20A889]" aria-hidden="true" />
              Loading admin console...
            </div>
          ) : tab === 'overview' ? (
            <AdminOverviewDashboard
              users={users}
              exams={exams}
              attempts={attempts}
              customPyqs={customPyqs}
              reports={reports}
              auditLogs={auditLogs}
              onNavigate={setTab}
            />
          ) : (
            <Suspense
              fallback={
                <div className="flex items-center justify-center rounded-2xl border border-[#D5DFD9] bg-white py-14 text-xs text-[#626B67] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#087F70] dark:text-[#20A889]" />
                  Loading panel…
                </div>
              }
            >
              {tab === 'intelligence' && user ? (
            <AdminIntelligencePanel
              currentUserId={user.id}
              users={users}
              exams={exams}
              attempts={attempts}
              reports={reports}
              onOpenUsers={() => setTab('users')}
            />
          ) : tab === 'activity' ? (
        <AdminActivityPanel />
      ) : tab === 'users' && user ? (
        <AdminUsersPanel
          currentUserId={user.id}
          users={users}
          attempts={attempts}
          reports={reports}
          auditLogs={auditLogs}
          onUsersChange={setUsers}
          onError={setError}
        />
      ) : tab === 'batches' && user ? (
        <AdminBatchesPanel
          currentUserId={user.id}
          users={users}
          onError={setError}
        />
      ) : tab === 'pyq' && user ? (
        <AdminPyqCmsPanel
          currentUserId={user.id}
          pyqs={customPyqs}
          onPyqsChange={setCustomPyqs}
          onError={setError}
        />
      ) : tab === 'materials' ? (
        <AdminMaterialsPanel />
      ) : tab === 'planner' ? (
        <AdminPlannerPanel />
      ) : tab === 'analytics' ? (
        <AdminAnalyticsPanel users={users} exams={exams} attempts={attempts} />
      ) : tab === 'ai' ? (
        <AdminAiControlPanel />
      ) : tab === 'moderation' && user ? (
        <AdminModerationPanel
          currentUserId={user.id}
          reports={reports}
          onReportsChange={setReports}
          onError={setError}
        />
      ) : tab === 'insights' ? (
        <AdminInsightsPanel exams={exams} attempts={attempts} />
      ) : tab === 'security' ? (
        <AdminSecurityPanel auditLogs={auditLogs} onError={setError} />
      ) : tab === 'exams' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Create & List Exams */}
          <div className="space-y-5 lg:col-span-5">
            <form
              onSubmit={handleCreateExam}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
            >
              <h2 className="text-base font-semibold">Create custom exam</h2>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Exam title (e.g. NEET Grand Mock #1)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
              />
              <input
                type="text"
                value={examDesc}
                onChange={(e) => setExamDesc(e.target.value)}
                placeholder="Short instructions or syllabus scope"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={240}
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500">
                    Total marks
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={720}
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creatingExam || examTitle.trim().length < 3}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#087F70] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#06695C] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create Exam</span>
              </button>
            </form>

            <div className="space-y-2.5">
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    selectedExam?.id === exam.id
                      ? 'border-teal-500 bg-teal-500/5 dark:bg-teal-950/20'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#19221E]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectExam(exam)}
                      className="cursor-pointer text-left"
                    >
                      <p className="text-sm font-semibold">{exam.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {exam.duration_minutes} min · {exam.total_marks} marks
                      </p>
                    </button>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        exam.status === 'published'
                          ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {exam.status}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectExam(exam)}
                      className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium dark:border-slate-700"
                    >
                      Questions
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingExam(exam)}
                      className="cursor-pointer rounded-lg border border-[#D5DFD9] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:bg-[#F1F5F2] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCloneExam(exam)}
                      title="Clone exam & questions as draft"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D5DFD9] px-2 py-1 text-xs font-medium text-[#171B1A] hover:bg-[#F1F5F2] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Clone</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleExamStatus(exam)}
                      className="cursor-pointer rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
                    >
                      {exam.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExam(exam.id)}
                      aria-label={`Delete ${exam.title}`}
                      className="ml-auto cursor-pointer p-1 text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Question Builder (with Image Upload) */}
          <div className="lg:col-span-7">
            {!selectedExam ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
                <p className="text-sm font-semibold">
                  Select or create an exam to manage its questions
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <form
                  onSubmit={handleAddQuestion}
                  className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold">
                      Add question to {selectedExam.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => printExamDocument(selectedExam, questions, 'paper')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
                      >
                        <Printer className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" />
                        <span>Paper</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => printExamDocument(selectedExam, questions, 'key')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-xs font-semibold text-[#171B1A] hover:border-[#F28C28] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
                      >
                        <Printer className="h-3.5 w-3.5 text-[#F28C28]" />
                        <span>Answer Key</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBulkImportOpen(true)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-semibold text-[#171B1A] transition hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" />
                        <span>Bulk Import</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBankOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Import from Bank</span>
                      </button>
                      <select
                        value={qSubject}
                        onChange={(e) =>
                          setQSubject(e.target.value as NeetSubject)
                        }
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#222D27]"
                      >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                      </select>
                    </div>
                  </div>

                  <textarea
                    required
                    rows={3}
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder="Question text..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27]">
                      <ImagePlus className="h-4 w-4 text-teal-500" aria-hidden="true" />
                      <span>
                        {uploadingImg ? 'Uploading...' : 'Upload diagram image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="url"
                      value={qImageUrl}
                      onChange={(e) => setQImageUrl(e.target.value)}
                      placeholder="Or paste image URL (optional)"
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#222D27]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={opt0}
                      onChange={(e) => setOpt0(e.target.value)}
                      placeholder="Option A"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                    />
                    <input
                      type="text"
                      required
                      value={opt1}
                      onChange={(e) => setOpt1(e.target.value)}
                      placeholder="Option B"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                    />
                    <input
                      type="text"
                      required
                      value={opt2}
                      onChange={(e) => setOpt2(e.target.value)}
                      placeholder="Option C"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                    />
                    <input
                      type="text"
                      required
                      value={opt3}
                      onChange={(e) => setOpt3(e.target.value)}
                      placeholder="Option D"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <select
                      value={correctOpt}
                      onChange={(e) => setCorrectOpt(Number(e.target.value))}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27] sm:col-span-2"
                    >
                      <option value={0}>Correct: Option A</option>
                      <option value={1}>Correct: Option B</option>
                      <option value={2}>Correct: Option C</option>
                      <option value={3}>Correct: Option D</option>
                    </select>
                    <label className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-[#222D27]">
                      <span className="text-slate-500">+Marks</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={qMarks}
                        onChange={(e) => setQMarks(Number(e.target.value) || 4)}
                        className="w-12 bg-transparent font-semibold focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-[#222D27]">
                      <span className="text-slate-500">-Neg</span>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={qNegative}
                        onChange={(e) => setQNegative(Number(e.target.value) || 0)}
                        className="w-12 bg-transparent font-semibold focus:outline-none"
                      />
                    </label>
                  </div>

                  <input
                    type="text"
                    value={qExplanation}
                    onChange={(e) => setQExplanation(e.target.value)}
                    placeholder="Detailed explanation (optional)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                  />

                  {previewOpen && (
                    <div className="rounded-xl border border-[#087F70]/30 bg-[#D9F0E8]/30 p-3.5 text-xs dark:border-[#20A889]/30 dark:bg-[#173D33]/40">
                      <p className="font-bold text-[#087F70] dark:text-[#20A889]">Student Preview ({qSubject} · +{qMarks}/-{qNegative})</p>
                      <p className="mt-1.5 font-medium text-[#171B1A] dark:text-[#F1F5F2]">{qText || 'Question text preview...'}</p>
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {[opt0, opt1, opt2, opt3].map((opt, idx) => (
                          <div
                            key={idx}
                            className={`rounded-lg border px-2.5 py-1.5 ${
                              idx === correctOpt
                                ? 'border-[#087F70] bg-[#D9F0E8] font-semibold dark:border-[#20A889] dark:bg-[#173D33]'
                                : 'border-[#D5DFD9] bg-white dark:border-[#344139] dark:bg-[#19221E]'
                            }`}
                          >
                            {String.fromCharCode(65 + idx)}. {opt || '—'}
                          </div>
                        ))}
                      </div>
                      {qExplanation && (
                        <p className="mt-2 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                          <strong>Explanation:</strong> {qExplanation}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={addingQ}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#087F70] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {addingQ
                          ? 'Saving...'
                          : editingQuestionId
                            ? 'Update Question'
                            : 'Add Question'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen((p) => !p)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFD9] px-3.5 py-2.5 text-xs font-semibold text-[#171B1A] hover:bg-[#F1F5F2] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{previewOpen ? 'Hide Preview' : 'Preview'}</span>
                    </button>
                    {editingQuestionId && (
                      <button
                        type="button"
                        onClick={resetQuestionForm}
                        className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:text-[#AAB7AE]"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                {/* Selected Exam Analytics */}
                <AdminExamAnalyticsCard
                  exam={selectedExam}
                  questions={questions}
                  attempts={attempts}
                />

                {/* Question List with Reorder, Edit & Confirm Delete */}
                <div className="space-y-3">
                  {questions.map((q, i) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium">
                            Q{i + 1} ({q.subject} · +{q.marks}/-{q.negative_marks}): {q.question_text}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            Correct: Option {String.fromCharCode(65 + q.correct_option)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={i === 0}
                            onClick={() => void handleMoveQuestion(i, -1)}
                            aria-label={`Move question ${i + 1} up`}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-800"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={i === questions.length - 1}
                            onClick={() => void handleMoveQuestion(i, 1)}
                            aria-label={`Move question ${i + 1} down`}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-800"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditQuestion(q)}
                            aria-label={`Edit question ${i + 1}`}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-[#D9F0E8] hover:text-[#087F70] dark:hover:bg-[#173D33] dark:hover:text-[#20A889]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete Question ${i + 1}?`)) return
                              await deleteExamQuestion(q.id)
                              setQuestions((prev) =>
                                prev.filter((item) => item.id !== q.id),
                              )
                            }}
                            aria-label={`Delete question ${i + 1}`}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      {q.image_url && (
                        <img
                          src={q.image_url}
                          alt={`Question ${i + 1} diagram`}
                          loading="lazy"
                          decoding="async"
                          className="mt-2 max-h-40 rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tab 2: Result Verification & Anti-Cheat Inspection */
        <div className="space-y-4">
          {attempts.length > 0 && (
            <div className="flex flex-wrap justify-end gap-2">
              {pendingVerificationCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleBulkReleasePending()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#F28C28] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#d97706]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Release All Pending ({pendingVerificationCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const csvEsc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
                  const header = ['Exam', 'Student ID', 'Status', 'Raw Score', 'Verified Score', 'Tab Switches', 'Fullscreen Exits', 'Submitted At'].join(',')
                  const rows = attempts.map((a) =>
                    [
                      csvEsc(a.exams?.title ?? a.exam_id),
                      csvEsc(a.user_id),
                      csvEsc(a.status),
                      a.raw_score ?? '',
                      a.verified_score ?? '',
                      a.tab_switches ?? 0,
                      a.fullscreen_exits ?? 0,
                      csvEsc(a.submitted_at ?? ''),
                    ].join(','),
                  )
                  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' })
                  const url = URL.createObjectURL(blob)
                  const link = document.createElement('a')
                  link.href = url
                  link.download = `neetora-exam-results-${new Date().toISOString().slice(0, 10)}.csv`
                  link.click()
                  URL.revokeObjectURL(url)
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Results CSV</span>
              </button>
            </div>
          )}
          {attempts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
              <p className="text-sm font-semibold">
                No submitted exam attempts yet
              </p>
            </div>
          ) : (
            attempts.map((attempt) => (
              <article
                key={attempt.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-base font-semibold">
                      {attempt.exams?.title ?? 'Exam Attempt'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Student ID: {attempt.user_id.slice(0, 8)}… · Raw Score:{' '}
                      <strong>{attempt.raw_score ?? 0}</strong> · Tab Switches:{' '}
                      <strong>{attempt.tab_switches}</strong> · Fullscreen Exits:{' '}
                      <strong>{attempt.fullscreen_exits}</strong>
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      attempt.status === 'released'
                        ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {attempt.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <div>
                    <label className="block text-xs text-slate-500">
                      Verified score
                    </label>
                    <input
                      type="number"
                      value={scoreInputs[attempt.id] ?? 0}
                      onChange={(e) =>
                        setScoreInputs((prev) => ({
                          ...prev,
                          [attempt.id]: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-slate-500">
                      Verification notes
                    </label>
                    <input
                      type="text"
                      value={noteInputs[attempt.id] ?? ''}
                      onChange={(e) =>
                        setNoteInputs((prev) => ({
                          ...prev,
                          [attempt.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional note for student"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-[#222D27]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleInspectLogs(attempt.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium dark:border-slate-700"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Anti-Cheat Logs</span>
                  </button>
                  <button
                    type="button"
                    disabled={releasingId === attempt.id}
                    onClick={() => handleVerifyAndRelease(attempt.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {attempt.status === 'released'
                        ? 'Update Release'
                        : 'Verify & Release'}
                    </span>
                  </button>
                </div>

                {inspectAttemptId === attempt.id && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-[#222D27]">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <ShieldAlert className="h-4 w-4 text-amber-500" aria-hidden="true" />
                      <span>Anti-Cheating Event Log</span>
                    </p>
                    {logs.length === 0 ? (
                      <p className="mt-1 text-slate-500">
                        No suspicious events recorded for this attempt.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-1">
                        {logs.map((log) => (
                          <li key={log.id}>
                            <span className="font-mono font-semibold">
                              {log.event_type}
                            </span>{' '}
                            — {new Date(log.created_at).toLocaleString()}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}
            </Suspense>
          )}

      {bulkImportOpen && selectedExam && (
        <AdminBulkImportModal
          exam={selectedExam}
          existingQuestions={questions}
          onClose={() => setBulkImportOpen(false)}
          onError={setError}
          onImported={(created) => setQuestions((prev) => [...prev, ...created])}
        />
      )}

      {editingExam && (
        <AdminExamSettingsModal
          exam={editingExam}
          students={users}
          onClose={() => setEditingExam(null)}
          onError={setError}
          onSaved={(updated) => {
            setExams((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
            if (selectedExam?.id === updated.id) setSelectedExam(updated)
          }}
        />
      )}

      {bankOpen && selectedExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-base font-semibold">
                  Import from Web Question Bank
                </h3>
                <p className="text-xs text-slate-500">
                  Select existing NEET questions to add to {selectedExam.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBankOpen(false)}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Close
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <select
                value={bankSubject}
                onChange={(e) =>
                  setBankSubject(e.target.value as NeetSubject | 'All')
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#222D27]"
              >
                <option value="All">All Subjects</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={bankSearch}
                onChange={(e) => setBankSearch(e.target.value)}
                placeholder="Search chapter or question..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-[#222D27]"
              />
            </div>

            <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
              {NCERT_QUESTION_BANK.filter((q) => {
                if (q.correctIndex === null || q.options.length < 4) return false
                if (bankSubject !== 'All' && q.subject !== bankSubject)
                  return false
                if (
                  questions.some(
                    (existing) => existing.question_text === q.question,
                  )
                )
                  return false
                const term = bankSearch.trim().toLowerCase()
                if (!term) return true
                return (
                  q.question.toLowerCase().includes(term) ||
                  q.chapter.toLowerCase().includes(term)
                )
              })
                .slice(0, 60)
                .map((q) => {
                  const checked = bankSelectedIds.includes(q.id)
                  return (
                    <label
                      key={q.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition ${
                        checked
                          ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-[#131d38]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setBankSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, q.id]
                              : prev.filter((id) => id !== q.id),
                          )
                        }
                        className="mt-0.5 h-4 w-4 accent-emerald-600"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          <span>{q.subject}</span>
                          <span>•</span>
                          <span>{q.chapter}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-slate-800 dark:text-slate-200">
                          {q.question}
                        </p>
                      </div>
                    </label>
                  )
                })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
              <span className="text-xs text-slate-500">
                {bankSelectedIds.length} selected
              </span>
              <button
                type="button"
                disabled={bankSelectedIds.length === 0 || importingBank}
                onClick={handleImportFromBank}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {importingBank ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Selected ({bankSelectedIds.length})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </AppShell>
  )
}
