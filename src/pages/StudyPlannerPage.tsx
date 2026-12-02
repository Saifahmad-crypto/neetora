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
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { NCERT_QUESTION_BANK } from '../data/ncertQuestions'
import { NEET_SYLLABUS } from '../data/neetSyllabus'
import { BIOLOGY_CHAPTER_CATALOG } from '../data/pyqs/biology'
import {
  checkInDailyStreak,
  getStreakState,
  type StreakState,
} from '../services/localStore'
import {
  createStudyTask,
  deleteStudyTask,
  fetchStudyTasks,
  logStudySession,
  updateStudyTaskStatus,
} from '../services/studyService'
import type { NeetSubject, StudyTask } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function StudyPlannerPage() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [streak, setStreak] = useState<StreakState>(() => getStreakState())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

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

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    let active = true
    fetchStudyTasks(user.id)
      .then((data) => {
        if (active) setTasks(data)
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
    if (!user || title.trim().length < 2) return
    setError(null)
    setSaving(true)
    try {
      const created = await createStudyTask(user.id, {
        title: title.trim(),
        subject,
        chapter: chapter.trim(),
        scheduled_date: scheduledDate,
        duration_minutes: durationMinutes,
        priority,
        status: 'pending',
      })
      setTasks((prev) => [created, ...prev])
      setTitle('')
      setChapter('')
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
      await updateStudyTaskStatus(task.id, next)
    } catch (err) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: prevStatus } : t)),
      )
      setError(err instanceof Error ? err.message : 'Failed to update task.')
    }
  }

  const handleDelete = async (id: string) => {
    const previous = tasks
    setTasks((prev) => prev.filter((t) => t.id !== id))
    try {
      await deleteStudyTask(id)
    } catch (err) {
      setTasks(previous)
      setError(err instanceof Error ? err.message : 'Failed to delete task.')
    }
  }

  const handleLogSession = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !sessionTopic.trim()) return
    setError(null)
    setLoggingSession(true)
    setSessionSuccess(false)
    try {
      await logStudySession(user.id, {
        subject: sessionSubject,
        topic: sessionTopic.trim(),
        duration_minutes: sessionMinutes,
        questions_solved: 0,
        session_date: new Date().toISOString().slice(0, 10),
      })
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
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Add Task + Log Study Time */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleAddTask}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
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
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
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
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
                >
                  <option value="">Select chapter (optional)</option>
                  {NEET_SYLLABUS.filter((item) => item.subject === subject).map(
                    (item) => {
                      const hasPyq =
                        item.subject === 'Biology'
                          ? BIOLOGY_CHAPTER_CATALOG.some(
                              (b) =>
                                b.chapter === item.chapter &&
                                b.items.length > 0,
                            )
                          : NCERT_QUESTION_BANK.some(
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="task-duration"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Minutes
                  </label>
                  <input
                    id="task-duration"
                    type="number"
                    min={10}
                    max={300}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || title.trim().length < 2}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Add to Planner</span>
              </button>
            </div>
          </form>

          {/* Log Completed Study Time */}
          <form
            onSubmit={handleLogSession}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={sessionSubject}
                  onChange={(e) =>
                    setSessionSubject(e.target.value as NeetSubject)
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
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
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
                />
              </div>
              {sessionSuccess && (
                <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
                  Session logged! Your dashboard progress has been updated.
                </p>
              )}
              <button
                type="submit"
                disabled={loggingSession || !sessionTopic.trim()}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-50"
              >
                {loggingSession ? 'Logging...' : 'Log Study Time'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Task List */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Scheduled tasks</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium dark:bg-slate-800">
                {tasks.length} total
              </span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Loading tasks...
              </div>
            ) : tasks.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-700">
                <p className="text-sm font-medium">No tasks scheduled yet</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Create your first NEET study block using the form on the left.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {tasks.map((task) => {
                  const done = task.status === 'completed'
                  return (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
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
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
