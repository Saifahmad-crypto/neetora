import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react'
import { StudyForestSection } from '../components/forest/StudyForestSection'
import { AssignedTargetsCard } from '../components/student/AssignedTargetsCard'
import { AppShell } from '../components/layout/AppShell'
import { TactileStepper } from '../components/ui/TactileStepper'
import { CopyButton } from '../components/ui/CopyButton'
import { showToast } from '../components/ui/Toast'
import { DisabledHint, EmptyStateCard, SkeletonList, SuccessInlineNotice } from '../components/ui/UiStates'
import { useAuth } from '../context/AuthContext'
import { NCERT_QUESTION_BANK } from '../data/ncertQuestions'
import { NEET_SYLLABUS } from '../data/neetSyllabus'
import { hasChapterPyqs } from '../data/pyqs/lazyCatalog'
import {
  checkInDailyStreak,
  deleteLocalStudyTask,
  getStreakState,
  saveLocalStudySession,
  saveLocalStudyTask,
  updateLocalStudyTaskStatus,
  type StreakState,
} from '../services/localStore'
import {
  createStudyTask,
  deleteStudyTask,
  fetchStudySessions,
  fetchStudyTasks,
  logStudySession,
  updateStudyTaskStatus,
} from '../services/studyService'
import type { NeetSubject, StudySession, StudyTask } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function StudyPlannerPage() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [streak, setStreak] = useState<StreakState>(() => getStreakState())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [taskAddedSuccess, setTaskAddedSuccess] = useState(false)

  // New task form
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState<NeetSubject>('Biology')
  const [chapter, setChapter] = useState('')
  const [scheduledDate, setScheduledDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  )
  const [durationMinutes, setDurationMinutes] = useState(45)
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium')

  // Quick session log
  const [sessionMinutes, setSessionMinutes] = useState(45)
  const [sessionTopic, setSessionTopic] = useState('')
  const [sessionSubject, setSessionSubject] = useState<NeetSubject>('Physics')
  const [loggingSession, setLoggingSession] = useState(false)
  const [sessionSuccess, setSessionSuccess] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({})

  const selectedCount = Object.values(selectedIds).filter(Boolean).length

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleBulkComplete = async () => {
    const ids = Object.keys(selectedIds).filter((id) => selectedIds[id])
    if (ids.length === 0) return
    setTasks((prev) =>
      prev.map((t) => (ids.includes(t.id) ? { ...t, status: 'completed' } : t)),
    )
    setSelectedIds({})
    for (const id of ids) {
      if (user) {
        updateStudyTaskStatus(id, 'completed').catch(() => {})
      } else {
        updateLocalStudyTaskStatus(id, 'completed')
      }
    }
  }

  const handleBulkDelete = async () => {
    const ids = Object.keys(selectedIds).filter((id) => selectedIds[id])
    if (ids.length === 0) return
    setTasks((prev) => prev.filter((t) => !ids.includes(t.id)))
    setSelectedIds({})
    for (const id of ids) {
      if (user) {
        deleteStudyTask(id).catch(() => {})
      } else {
        deleteLocalStudyTask(id)
      }
    }
  }

  useEffect(() => {
    if (!user) {
      return
    }
    let active = true
    Promise.all([fetchStudyTasks(user.id), fetchStudySessions(user.id)])
      .then(([taskData, sessionData]) => {
        if (active) {
          setTasks(taskData)
          setSessions(sessionData)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Could not load study tasks.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) return
    setError(null)
    setSaving(true)
    const safeMinutes = Number.isFinite(durationMinutes)
      ? Math.min(300, Math.max(10, Math.round(durationMinutes)))
      : 45
    const payload = {
      title: title.trim(),
      subject,
      chapter: chapter.trim(),
      scheduled_date: scheduledDate || new Date().toISOString().slice(0, 10),
      duration_minutes: safeMinutes,
      priority,
      status: 'pending' as const,
    }
    try {
      const created = user
        ? await createStudyTask(user.id, payload)
        : saveLocalStudyTask(payload)
      setTasks((prev) => [created, ...prev])
      setTitle('')
      setChapter('')
      setTaskAddedSuccess(true)
      window.setTimeout(() => setTaskAddedSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (task: StudyTask) => {
    const prevStatus = task.status
    const next: StudyTask['status'] =
      task.status === 'completed' ? 'pending' : 'completed'
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: next } : t)),
    )
    try {
      if (user && !task.id.startsWith('local-task-')) {
        await updateStudyTaskStatus(task.id, next)
      } else {
        updateLocalStudyTaskStatus(task.id, next)
      }
    } catch (err) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: prevStatus } : t)),
      )
      setError(err instanceof Error ? err.message : 'Failed to update task.')
    }
  }

  const handleDelete = async (id: string) => {
    const deletedTask = tasks.find((t) => t.id === id)
    const previous = tasks
    setTasks((prev) => prev.filter((t) => t.id !== id))
    try {
      if (user && !id.startsWith('local-task-')) {
        await deleteStudyTask(id)
      } else {
        deleteLocalStudyTask(id)
      }
      if (deletedTask) {
        showToast('Task removed', 'info', {
          durationMs: 4500,
          action: {
            label: 'Undo',
            onClick: () => {
              if (user && !deletedTask.id.startsWith('local-task-')) {
                void createStudyTask(user.id, {
                  title: deletedTask.title,
                  subject: deletedTask.subject,
                  chapter: deletedTask.chapter,
                  scheduled_date: deletedTask.scheduled_date,
                  duration_minutes: deletedTask.duration_minutes,
                  priority: deletedTask.priority,
                  status: deletedTask.status,
                }).then((restored) => {
                  setTasks((prev) => [restored, ...prev])
                })
              } else {
                const restored = saveLocalStudyTask({
                  title: deletedTask.title,
                  subject: deletedTask.subject,
                  chapter: deletedTask.chapter,
                  scheduled_date: deletedTask.scheduled_date,
                  duration_minutes: deletedTask.duration_minutes,
                  priority: deletedTask.priority,
                  status: deletedTask.status,
                })
                setTasks((prev) => [restored, ...prev])
              }
            },
          },
        })
      }
    } catch (err) {
      setTasks(previous)
      setError(err instanceof Error ? err.message : 'Failed to delete task.')
    }
  }

  const handleLogSession = async (e: FormEvent) => {
    e.preventDefault()
    if (!sessionTopic.trim()) return
    setError(null)
    setLoggingSession(true)
    setSessionSuccess(false)
    const safeMinutes = Number.isFinite(sessionMinutes)
      ? Math.min(480, Math.max(5, Math.round(sessionMinutes)))
      : 45
    const payload = {
      subject: sessionSubject,
      topic: sessionTopic.trim(),
      duration_minutes: safeMinutes,
      questions_solved: 0,
      session_date: new Date().toISOString().slice(0, 10),
    }
    try {
      const created = user
        ? await logStudySession(user.id, payload)
        : saveLocalStudySession(payload)
      setSessions((prev) => [created, ...prev].slice(0, 50))
      setSessionTopic('')
      setSessionSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log session.')
    } finally {
      setLoggingSession(false)
    }
  }

  return (
    <AppShell
      title="Smart Study Planner"
      subtitle="Plan daily NEET chapters, log study blocks & maintain your daily streak"
      actions={
        <button
          type="button"
          onClick={() => setStreak(checkInDailyStreak())}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
        >
          <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
          <span>{streak.streakDays} day streak</span>
        </button>
      }
    >
      <AssignedTargetsCard userId={user?.id} />
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mb-6">
        <StudyForestSection />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Add Task + Log Study Time */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleAddTask}
            className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
          >
            <h2 className="text-base font-semibold">Add study task</h2>
            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="task-title"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Task title
                </label>
                <input
                  id="task-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Revise Human Physiology NCERT"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="task-subject"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Subject
                  </label>
                  <select
                    id="task-subject"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value as NeetSubject)
                      setChapter('')
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="task-priority"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as 'high' | 'medium' | 'low')
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="task-chapter"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  NCERT Chapter
                </label>
                <select
                  id="task-chapter"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
                >
                  <option value="">Select chapter (optional)</option>
                  {NEET_SYLLABUS.filter((item) => item.subject === subject).map(
                    (item) => {
                      const hasPyq =
                        hasChapterPyqs(item.subject, item.chapter) ||
                        NCERT_QUESTION_BANK.some(
                          (q) =>
                            q.subject === item.subject &&
                            q.chapter === item.chapter,
                        )
                      return (
                        <option key={item.chapter} value={item.chapter}>
                          Class {item.classLevel} · {item.chapter}
                          {hasPyq ? '' : ' (PYQs coming soon)'}
                        </option>
                      )
                    },
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="task-date"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Date
                  </label>
                  <input
                    id="task-date"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
                  />
                </div>
                <div>
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Duration
                  </span>
                  <div className="mt-1">
                    <TactileStepper
                      value={durationMinutes}
                      onChange={setDurationMinutes}
                      min={15}
                      max={240}
                      step={15}
                      suffix="m"
                      decreaseLabel="Decrease task duration"
                      increaseLabel="Increase task duration"
                    />
                  </div>
                </div>
              </div>

              {taskAddedSuccess && (
                <SuccessInlineNotice
                  title="Task added to your planner!"
                  detail="Your scheduled list is updated."
                />
              )}
              <button
                type="submit"
                disabled={saving || title.trim().length < 2}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#087F70] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#06695C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Add to Planner</span>
              </button>
              {!saving && title.trim().length < 2 && (
                <DisabledHint message="Enter a task title (at least 2 letters) to add." />
              )}
            </div>
          </form>

          {/* Log Completed Study Time */}
          <form
            onSubmit={handleLogSession}
            className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Clock className="h-4 w-4 text-teal-500" aria-hidden="true" />
              <span>Log study session</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Updates your Daily Goal Tracker on the dashboard
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={sessionTopic}
                onChange={(e) => setSessionTopic(e.target.value)}
                placeholder="Topic studied (e.g. Electrostatics)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={sessionSubject}
                  onChange={(e) =>
                    setSessionSubject(e.target.value as NeetSubject)
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={5}
                  max={480}
                  value={sessionMinutes}
                  onChange={(e) => setSessionMinutes(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
                />
              </div>
              {sessionSuccess && (
                <SuccessInlineNotice
                  title="Session logged!"
                  detail="Your dashboard progress has been updated."
                />
              )}
              <button
                type="submit"
                disabled={loggingSession || !sessionTopic.trim()}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-[#087F70] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#06695C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loggingSession ? 'Logging...' : 'Log Study Time'}
              </button>
              {!loggingSession && !sessionTopic.trim() && (
                <DisabledHint message="Enter the topic you studied to log your time." />
              )}
            </div>
          </form>
        </div>

        {/* Right: Task List & Recent Sessions */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Scheduled tasks</h2>
              <div className="flex items-center gap-2">
                {tasks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedCount === tasks.length) {
                        setSelectedIds({})
                      } else {
                        const next: Record<string, boolean> = {}
                        tasks.forEach((t) => {
                          next[t.id] = true
                        })
                        setSelectedIds(next)
                      }
                    }}
                    className="cursor-pointer rounded-lg border border-[#E3E9E5] px-2.5 py-1 text-[11px] font-semibold text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:border-slate-700 dark:text-slate-300"
                  >
                    {selectedCount === tasks.length && tasks.length > 0 ? 'Unselect all' : 'Select all'}
                  </button>
                )}
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium dark:bg-slate-800">
                  {tasks.length} total
                </span>
              </div>
            </div>

            {selectedCount > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#087F70]/30 bg-[#D9F0E8]/60 px-3.5 py-2 text-xs dark:border-emerald-800 dark:bg-emerald-950/40">
                <span className="font-semibold text-[#171B1A] dark:text-white">
                  {selectedCount} selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleBulkComplete}
                    className="cursor-pointer rounded-lg bg-[#087F70] px-2.5 py-1 font-semibold text-white hover:bg-[#06695C]"
                  >
                    Mark Done
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkDelete}
                    className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds({})}
                    className="cursor-pointer px-2 py-1 font-medium text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:text-slate-300"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="mt-4">
                <SkeletonList rows={3} />
              </div>
            ) : tasks.length === 0 ? (
              <div className="mt-4">
                <EmptyStateCard
                  icon={Plus}
                  title="No tasks scheduled yet"
                  description="Create your first NEET study block using the form on the left."
                />
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                <AnimatePresence initial={false}>
                  {tasks.map((task) => {
                    const done = task.status === 'completed'
                    return (
                      <motion.li
                        key={task.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }}
                        transition={{ duration: 0.2 }}
                        drag="x"
                        dragConstraints={{ left: -90, right: 0 }}
                        dragElastic={0.2}
                        whileDrag={{ scale: 1.015 }}
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -75) handleDelete(task.id)
                        }}
                        className="flex items-center justify-between gap-3 py-3.5"
                      >
                      <input
                        type="checkbox"
                        checked={Boolean(selectedIds[task.id])}
                        onChange={() => toggleSelect(task.id)}
                        aria-label={`Select ${task.title}`}
                        className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#087F70]"
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(task)}
                        className="flex flex-1 cursor-pointer items-start gap-3 text-left"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            done
                              ? 'text-teal-500'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              done ? 'line-through opacity-55' : ''
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {task.subject} · {task.duration_minutes} min ·{' '}
                            {task.scheduled_date} ·{' '}
                            <span className="capitalize">{task.priority}</span>
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      </motion.li>
                    )
                  })}
                </AnimatePresence>
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Recent study sessions</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium dark:bg-slate-800">
                {sessions.length} logged
              </span>
            </div>
            {sessions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                No study sessions logged yet. Use &ldquo;Log study session&rdquo; on the left to record your study blocks.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {sessions.slice(0, 8).map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{s.topic}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {s.subject} · {s.session_date}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-teal-500/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-teal-700 dark:text-teal-300">
                      {s.duration_minutes} min
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <h3 className="text-sm font-semibold text-[#171B1A] dark:text-white">
            Daily Revision Reminder &amp; Study Partner
          </h3>
          <p className="mt-1.5 text-xs text-[#626B67] dark:text-slate-300">
            Read every NCERT diagram caption &amp; summary box — 15+ NEET Bio Qs come directly from there.
          </p>
          <CopyButton
            text="Join me for a 45-min NEET Biology PYQ sprint on NEETORA!"
            label="Invite Study Partner (Copy Link)"
            copiedLabel="Invite Copied"
            className="mt-3"
          />
        </div>

        <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <h3 className="text-sm font-semibold text-[#171B1A] dark:text-white">
            Exam-Day Readiness Checklist
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs text-[#626B67] dark:text-slate-300">
            <li>• NTA Admit Card + 2 Passport Photos</li>
            <li>• Original Govt Photo ID (Aadhaar / PAN)</li>
            <li>• Transparent Water Bottle &amp; Light Dress Code</li>
          </ul>
        </div>
      </div>
    </AppShell>
  )
}
