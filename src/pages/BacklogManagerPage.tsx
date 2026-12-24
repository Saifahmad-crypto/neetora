import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Archive,
  CalendarPlus,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import {
  createBacklogItem,
  createStudyTask,
  deleteBacklogItem,
  fetchBacklogItems,
  updateBacklogStatus,
} from '../services/studyService'
import type { BacklogItem, NeetSubject } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function BacklogManagerPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<BacklogItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [subject, setSubject] = useState<NeetSubject>('Physics')
  const [chapter, setChapter] = useState('')
  const [reason, setReason] = useState('')
  const [estimatedHours, setEstimatedHours] = useState(3)
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('high')

  useEffect(() => {
    if (!user) {
      return
    }
    let active = true
    fetchBacklogItems(user.id)
      .then((rows) => {
        if (active) setItems(rows)
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load backlog.',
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

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || chapter.trim().length < 2) return
    setError(null)
    setSaving(true)
    try {
      const created = await createBacklogItem(user.id, {
        subject,
        chapter: chapter.trim(),
        reason: reason.trim(),
        estimated_hours: estimatedHours,
        priority,
      })
      setItems((prev) => [created, ...prev])
      setChapter('')
      setReason('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add backlog.')
    } finally {
      setSaving(false)
    }
  }

  const handleScheduleToPlanner = async (item: BacklogItem) => {
    if (!user) return
    setError(null)
    try {
      await createStudyTask(user.id, {
        title: `Clear backlog: ${item.chapter}`,
        subject: item.subject,
        chapter: item.chapter,
        scheduled_date: new Date().toISOString().slice(0, 10),
        duration_minutes: Math.min(240, Math.round(item.estimated_hours * 60)),
        priority: item.priority,
        status: 'pending',
      })
      await updateBacklogStatus(item.id, 'scheduled')
      setItems((prev) =>
        prev.map((b) => (b.id === item.id ? { ...b, status: 'scheduled' } : b)),
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not schedule backlog.',
      )
    }
  }

  const handleClear = async (id: string) => {
    try {
      await updateBacklogStatus(id, 'cleared')
      setItems((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'cleared' } : b)),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteBacklogItem(id)
      setItems((prev) => prev.filter((b) => b.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete item.')
    }
  }

  return (
    <AppShell
      title="Backlog Manager"
      subtitle="Track pending chapters and schedule them directly into your Study Planner"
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
        <form
          onSubmit={handleAdd}
          className="h-fit space-y-3.5 rounded-xl border border-[#E3E9E5] bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#19221E]"
        >
          <h2 className="text-base font-semibold">Add backlog chapter</h2>
          <div className="grid grid-cols-2 gap-3">
            <select
              aria-label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as NeetSubject)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as 'high' | 'medium' | 'low')
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
            >
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
          </div>
          <input
            type="text"
            required
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="Chapter name (e.g. Rotational Motion)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
          />
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="What's pending? (e.g. Missed PYQs + numericals)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
          />
          <div>
            <label
              htmlFor="backlog-hours"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Estimated hours to clear
            </label>
            <input
              id="backlog-hours"
              type="number"
              min={0.5}
              max={50}
              step={0.5}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
            />
          </div>
          <button
            type="submit"
            disabled={saving || chapter.trim().length < 2}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#087F70] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#06695C] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Add to Backlog</span>
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Loading backlog...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E3E9E5] bg-white p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
              <Archive
                className="mx-auto h-7 w-7 text-teal-500"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold">Zero backlog right now</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Any skipped chapters or pending PYQ sets can be tracked and
                scheduled from here.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }}
                  transition={{ duration: 0.22 }}
                  className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
                >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#D9F0E8] px-2.5 py-0.5 text-xs font-medium text-[#087F70] dark:text-violet-300">
                        {item.subject}
                      </span>
                      <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
                        {item.priority} · {item.estimated_hours}h
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold">
                      {item.chapter}
                    </h3>
                    {item.reason && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {item.reason}
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      item.status === 'cleared'
                        ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                        : item.status === 'scheduled'
                          ? 'bg-[#D9F0E8] text-[#087F70] dark:text-violet-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {item.status === 'open' && (
                    <button
                      type="button"
                      onClick={() => handleScheduleToPlanner(item)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#06695C]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Schedule to Planner</span>
                    </button>
                  )}
                  {item.status !== 'cleared' && (
                    <button
                      type="button"
                      onClick={() => handleClear(item.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#06695C]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Cleared</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete ${item.chapter}`}
                    className="ml-auto cursor-pointer rounded-xl border border-slate-200 p-1.5 text-slate-400 hover:text-red-500 dark:border-slate-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </AppShell>
  )
}
