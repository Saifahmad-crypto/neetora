import { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, CheckCircle2, Loader2, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  createAcademicTargetAdmin,
  deleteAcademicTargetAdmin,
  fetchAcademicTargetsAdmin,
  fetchBatchesAdmin,
  toggleAcademicTargetAdmin,
  type AcademicTargetCadence,
  type AcademicTargetRow,
  type StudyBatchRow,
} from '../../services/adminService'
import type { NeetSubject } from '../../types/database'
import { showToast } from '../ui/Toast'

export function AdminPlannerPanel() {
  const { user } = useAuth()
  const [targets, setTargets] = useState<AcademicTargetRow[]>([])
  const [batches, setBatches] = useState<StudyBatchRow[]>([])
  const [selectedBatchId, setSelectedBatchId] = useState<string>('global')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [cadence, setCadence] = useState<AcademicTargetCadence>('weekly')
  const [subject, setSubject] = useState<NeetSubject | 'All'>('Biology')
  const [deadline, setDeadline] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchAcademicTargetsAdmin()
      .then((rows) => {
        if (active) setTargets(rows)
      })
      .catch((err) => {
        if (active) showToast(err instanceof Error ? err.message : 'Failed to load targets', 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    fetchBatchesAdmin()
      .then((rows) => {
        if (active) setBatches(rows)
      })
      .catch(() => {
        // Non-blocking
      })
    return () => {
      active = false
    }
  }, [])

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 3) return
    setSaving(true)
    try {
      const batch = selectedBatchId !== 'global'
        ? batches.find((b) => b.id === selectedBatchId)
        : undefined
      if (batch && batch.member_ids.length > 0) {
        const createdRows: AcademicTargetRow[] = []
        for (const uid of batch.member_ids) {
          const row = await createAcademicTargetAdmin(user?.id ?? null, {
            title,
            cadence,
            subject,
            deadline,
            student_id: uid,
          })
          createdRows.push(row)
        }
        setTargets((prev) => [...createdRows, ...prev])
        showToast(`Assigned to ${createdRows.length} student(s) in ${batch.name}`)
      } else {
        const created = await createAcademicTargetAdmin(user?.id ?? null, {
          title,
          cadence,
          subject,
          deadline,
        })
        setTargets((prev) => [created, ...prev])
        showToast('Academic target saved to Supabase')
      }
      setTitle('')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save target', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (t: AcademicTargetRow) => {
    const next = !t.done
    setTargets((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: next } : x)))
    try {
      await toggleAcademicTargetAdmin(t.id, next)
    } catch (err) {
      setTargets((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: t.done } : x)))
      showToast(err instanceof Error ? err.message : 'Update failed', 'error')
    }
  }

  const handleDelete = async (id: string) => {
    const prev = targets
    setTargets((curr) => curr.filter((x) => x.id !== id))
    try {
      await deleteAcademicTargetAdmin(id)
    } catch (err) {
      setTargets(prev)
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error')
    }
  }

  const completed = targets.filter((t) => t.done).length
  const pct = targets.length ? Math.round((completed / targets.length) * 100) : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#434D48] dark:text-[#AAB7AE]">
            Total Targets
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#171B1A] dark:text-[#F1F5F2]">
            {targets.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#434D48] dark:text-[#AAB7AE]">
            Completed
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">
            {completed}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#434D48] dark:text-[#AAB7AE]">
            Completion Rate
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#F28C28]">
            {pct}%
          </p>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]"
      >
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          <CalendarDays className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
          <span>Assign Academic Milestone</span>
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Finish Genetics + 50 PYQs"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          />
          <select
            value={cadence}
            onChange={(e) => setCadence(e.target.value as AcademicTargetCadence)}
            aria-label="Target cadence"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as NeetSubject | 'All')}
            aria-label="Target subject"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          >
            <option value="All">All Subjects</option>
            <option value="Biology">Biology</option>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
          </select>
          {batches.length > 0 && (
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              aria-label="Assign to batch"
              className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            >
              <option value="global">Global (All Students)</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  Batch: {b.name} ({b.member_ids.length})
                </option>
              ))}
            </select>
          )}
          <div className="flex gap-2">
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              aria-label="Deadline date"
              className="flex-1 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-2 text-xs text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-60 dark:bg-[#20A889] dark:text-[#111815]"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
            </button>
          </div>
        </div>
      </form>

      <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <h3 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          Scheduled Targets &amp; Deadlines
        </h3>
        {loading ? (
          <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#D5DFD9] p-6 text-xs text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading academic targets…</span>
          </div>
        ) : targets.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-[#D5DFD9] p-6 text-center text-xs text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]">
            No academic milestones scheduled yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#D5DFD9] dark:divide-[#344139]">
            {targets.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <button
                  type="button"
                  onClick={() => handleToggle(t)}
                  className="flex flex-1 cursor-pointer items-center gap-2.5 text-left"
                >
                  <CheckCircle2
                    className={`h-4.5 w-4.5 shrink-0 ${
                      t.done ? 'text-[#087F70] dark:text-[#20A889]' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                  <div>
                    <p className={`font-semibold text-[#171B1A] dark:text-[#F1F5F2] ${t.done ? 'line-through opacity-60' : ''}`}>
                      {t.title}
                    </p>
                    <p className="text-[11px] capitalize text-[#434D48] dark:text-[#AAB7AE]">
                      {t.cadence} · {t.subject} · Due {t.deadline}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${t.title}`}
                  onClick={() => handleDelete(t.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-[#434D48] hover:bg-red-50 hover:text-red-600 dark:text-[#AAB7AE]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
