import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  ImagePlus,
  Loader2,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import {
  createExam,
  createExamQuestion,
  deleteExam,
  deleteExamQuestion,
  fetchAllAttemptsAdmin,
  fetchAllExamsAdmin,
  fetchAttemptAntiCheatLogs,
  fetchExamQuestions,
  updateExamStatus,
  uploadQuestionImage,
  verifyAndReleaseAttempt,
  type AdminAttemptRow,
} from '../services/examService'
import type {
  Exam,
  ExamAntiCheatLog,
  ExamQuestion,
  NeetSubject,
} from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function AdminExamPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<'exams' | 'results'>('exams')
  const [exams, setExams] = useState<Exam[]>([])
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [questions, setQuestions] = useState<ExamQuestion[]>([])
  const [attempts, setAttempts] = useState<AdminAttemptRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // New exam form
  const [examTitle, setExamTitle] = useState('')
  const [examDesc, setExamDesc] = useState('')
  const [duration, setDuration] = useState(60)
  const [totalMarks, setTotalMarks] = useState(180)
  const [creatingExam, setCreatingExam] = useState(false)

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
  const [qExplanation, setQExplanation] = useState('')
  const [addingQ, setAddingQ] = useState(false)

  // Result verification state
  const [inspectAttemptId, setInspectAttemptId] = useState<string | null>(null)
  const [logs, setLogs] = useState<ExamAntiCheatLog[]>([])
  const [scoreInputs, setScoreInputs] = useState<Record<string, number>>({})
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({})
  const [releasingId, setReleasingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([fetchAllExamsAdmin(), fetchAllAttemptsAdmin()])
      .then(([examRows, attemptRows]) => {
        if (!active) return
        setExams(examRows)
        setAttempts(attemptRows)
        const initialScores: Record<string, number> = {}
        const initialNotes: Record<string, string> = {}
        for (const a of attemptRows) {
          initialScores[a.id] = a.verified_score ?? a.raw_score ?? 0
          initialNotes[a.id] = a.admin_notes ?? ''
        }
        setScoreInputs(initialScores)
        setNoteInputs(initialNotes)
      })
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

  const handleDeleteExam = async (examId: string) => {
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

  const handleAddQuestion = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedExam || !qText.trim() || !opt0 || !opt1 || !opt2 || !opt3) {
      return
    }
    setError(null)
    setAddingQ(true)
    try {
      const created = await createExamQuestion({
        exam_id: selectedExam.id,
        subject: qSubject,
        question_text: qText.trim(),
        image_url: qImageUrl.trim() || null,
        options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
        correct_option: correctOpt,
        marks: 4,
        negative_marks: 1,
        explanation: qExplanation.trim() || null,
        order_index: questions.length + 1,
      })
      setQuestions((prev) => [...prev, created])
      setQText('')
      setQImageUrl('')
      setOpt0('')
      setOpt1('')
      setOpt2('')
      setOpt3('')
      setQExplanation('')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not add question.',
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

  return (
    <AppShell
      title="Admin Exam System"
      subtitle="Owner-only control panel for custom tests, image questions, anti-cheat review & result release"
    >
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('exams')}
          className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold ${
            tab === 'exams'
              ? 'bg-teal-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-300'
          }`}
        >
          Exams &amp; Questions ({exams.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('results')}
          className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold ${
            tab === 'results'
              ? 'bg-teal-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0d152a] dark:text-slate-300'
          }`}
        >
          Result Verification ({attempts.length})
        </button>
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

      {loading ? (
        <div className="flex items-center justify-center py-12 text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          Loading admin console...
        </div>
      ) : tab === 'exams' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Create & List Exams */}
          <div className="space-y-5 lg:col-span-5">
            <form
              onSubmit={handleCreateExam}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
            >
              <h2 className="text-base font-semibold">Create custom exam</h2>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Exam title (e.g. NEET Grand Mock #1)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
              />
              <input
                type="text"
                value={examDesc}
                onChange={(e) => setExamDesc(e.target.value)}
                placeholder="Short instructions or syllabus scope"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creatingExam || examTitle.trim().length < 3}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-50"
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
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d152a]'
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
                      onClick={() => handleToggleExamStatus(exam)}
                      className="cursor-pointer rounded-lg bg-violet-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-violet-500"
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
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0d152a]">
                <p className="text-sm font-semibold">
                  Select or create an exam to manage its questions
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <form
                  onSubmit={handleAddQuestion}
                  className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold">
                      Add question to {selectedExam.title}
                    </h3>
                    <select
                      value={qSubject}
                      onChange={(e) =>
                        setQSubject(e.target.value as NeetSubject)
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#131d38]"
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    required
                    rows={3}
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder="Question text..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:bg-[#131d38]">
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
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#131d38]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={opt0}
                      onChange={(e) => setOpt0(e.target.value)}
                      placeholder="Option A"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                    />
                    <input
                      type="text"
                      required
                      value={opt1}
                      onChange={(e) => setOpt1(e.target.value)}
                      placeholder="Option B"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                    />
                    <input
                      type="text"
                      required
                      value={opt2}
                      onChange={(e) => setOpt2(e.target.value)}
                      placeholder="Option C"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                    />
                    <input
                      type="text"
                      required
                      value={opt3}
                      onChange={(e) => setOpt3(e.target.value)}
                      placeholder="Option D"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <select
                      value={correctOpt}
                      onChange={(e) => setCorrectOpt(Number(e.target.value))}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                    >
                      <option value={0}>Correct: Option A</option>
                      <option value={1}>Correct: Option B</option>
                      <option value={2}>Correct: Option C</option>
                      <option value={3}>Correct: Option D</option>
                    </select>
                    <input
                      type="text"
                      value={qExplanation}
                      onChange={(e) => setQExplanation(e.target.value)}
                      placeholder="Explanation (optional)"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#131d38]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={addingQ}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{addingQ ? 'Saving...' : 'Add Question'}</span>
                  </button>
                </form>

                {/* Question List */}
                <div className="space-y-3">
                  {questions.map((q, i) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d152a]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium">
                          Q{i + 1} ({q.subject}): {q.question_text}
                        </p>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteExamQuestion(q.id)
                            setQuestions((prev) =>
                              prev.filter((item) => item.id !== q.id),
                            )
                          }}
                          className="cursor-pointer p-1 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      {q.image_url && (
                        <img
                          src={q.image_url}
                          alt={`Question ${i + 1} diagram`}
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
          {attempts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0d152a]">
              <p className="text-sm font-semibold">
                No submitted exam attempts yet
              </p>
            </div>
          ) : (
            attempts.map((attempt) => (
              <article
                key={attempt.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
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
                      className="mt-1 w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-[#131d38]"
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
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-[#131d38]"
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
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-50"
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
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-[#131d38]">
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
    </AppShell>
  )
}
