import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, Check, Loader2, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import {
  createRevisionItem,
  deleteRevisionItem,
  fetchRevisionItems,
  markRevisionReviewed,
} from '../services/studyService'
import type { NeetSubject, RevisionItem } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function RevisionCentrePage() {
  const { user } = useAuth()
  const [items, setItems] = useState<RevisionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [subject, setSubject] = useState<NeetSubject>('Biology')
  const [topic, setTopic] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    let active = true
    fetchRevisionItems(user.id)
      .then((rows) => {
        if (active) setItems(rows)
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load revisions.',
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
    if (!user || topic.trim().length < 2) return
    setError(null)
    setSaving(true)
    try {
      const created = await createRevisionItem(user.id, subject, topic)
      setItems((prev) => [created, ...prev])
      setTopic('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add topic.')
    } finally {
      setSaving(false)
    }
  }

  const handleReview = async (item: RevisionItem) => {
    try {
      const updated = await markRevisionReviewed(item)
      setItems((prev) => prev.map((r) => (r.id === item.id ? updated : r)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update review.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteRevisionItem(id)
      setItems((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete topic.')
    }
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <AppShell
      title="Revision Centre"
      subtitle="Spaced-repetition recall queue across Physics, Chemistry & Biology"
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

      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0d152a]"
      >
        <select
          aria-label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value as NeetSubject)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
        >
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="text"
          required
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Add topic for spaced revision (e.g. Aldol Condensation)"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
        />
        <button
          type="submit"
          disabled={saving || topic.trim().length < 2}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Add Topic</span>
        </button>
      </form>

      <div className="mt-6">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            Loading revision queue...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0d152a]">
            <RotateCcw
              className="mx-auto h-7 w-7 text-teal-500"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold">
              Your revision queue is empty
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Add high-yield NCERT topics above to schedule spaced-repetition
              reviews.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const due = item.next_review_date <= today
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300">
                        {item.subject}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          due
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                        }`}
                      >
                        {due ? 'Due now' : `Next: ${item.next_review_date}`}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold">
                      {item.topic}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Mastery {item.mastery_level}/5 · Reviewed{' '}
                      {item.review_count} times
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => handleReview(item)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-500"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Reviewed</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.topic}`}
                      className="cursor-pointer rounded-xl border border-slate-200 p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}
