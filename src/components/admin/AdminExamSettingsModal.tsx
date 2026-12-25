import { useEffect, useState, type FormEvent } from 'react'
import { Loader2, Save, Users, X } from 'lucide-react'
import { fetchBatchesAdmin, type StudyBatchRow } from '../../services/adminService'
import {
  fetchExamAssignments,
  saveExamAssignments,
  updateExamMetadata,
} from '../../services/examService'
import type { Exam, StudentProfile } from '../../types/database'
import { showToast } from '../ui/Toast'

interface AdminExamSettingsModalProps {
  exam: Exam
  students: StudentProfile[]
  onClose: () => void
  onSaved: (updated: Exam) => void
  onError: (msg: string | null) => void
}

function toLocalInput(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function AdminExamSettingsModal({
  exam,
  students,
  onClose,
  onSaved,
  onError,
}: AdminExamSettingsModalProps) {
  const [title, setTitle] = useState(exam.title)
  const [description, setDescription] = useState(exam.description)
  const [duration, setDuration] = useState(exam.duration_minutes)
  const [totalMarks, setTotalMarks] = useState(exam.total_marks)
  const [negativeMarking, setNegativeMarking] = useState(exam.negative_marking)
  const [startsAt, setStartsAt] = useState(() => toLocalInput(exam.starts_at))
  const [endsAt, setEndsAt] = useState(() => toLocalInput(exam.ends_at))
  const [isSurprise, setIsSurprise] = useState(Boolean(exam.is_surprise))
  const [targetMode, setTargetMode] = useState<'all' | 'selected'>(
    exam.target_mode === 'selected' ? 'selected' : 'all',
  )
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [batches, setBatches] = useState<StudyBatchRow[]>([])
  const [loadingAssign, setLoadingAssign] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    let active = true
    setLoadingAssign(true)
    fetchExamAssignments(exam.id)
      .then((ids) => {
        if (active) setSelectedIds(ids)
      })
      .catch(() => {
        // Table may not exist yet before exam_scheduling_v1.sql runs
      })
      .finally(() => {
        if (active) setLoadingAssign(false)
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
  }, [exam.id])

  const filteredStudents = students
    .filter((s) => s.role === 'student')
    .filter((s) =>
      !search.trim()
        ? true
        : s.full_name.toLowerCase().includes(search.trim().toLowerCase()),
    )

  const toggleStudent = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 3) return
    setSaving(true)
    onError(null)
    try {
      const updated = await updateExamMetadata(exam.id, {
        title: title.trim(),
        description: description.trim(),
        duration_minutes: Math.max(5, Number(duration) || 60),
        total_marks: Math.max(4, Number(totalMarks) || 180),
        negative_marking: Math.max(0, Number(negativeMarking) || 0),
        starts_at: startsAt ? new Date(startsAt).toISOString() : null,
        ends_at: endsAt ? new Date(endsAt).toISOString() : null,
        is_surprise: isSurprise,
        target_mode: targetMode,
      })

      if (targetMode === 'selected') {
        await saveExamAssignments(exam.id, selectedIds)
      }

      showToast('Exam settings & schedule updated')
      onSaved(updated)
      onClose()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update exam settings.')
    } finally {
      setSaving(false)
    }
  }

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
      aria-label="Edit exam settings and schedule"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D5DFD9] bg-white shadow-2xl dark:border-[#344139] dark:bg-[#19221E]"
      >
        <div className="flex items-center justify-between border-b border-[#E3E9E5] px-5 py-4 dark:border-[#344139]">
          <h3 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            Edit Exam Settings, Schedule &amp; Assignment
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exam settings"
            className="cursor-pointer rounded-lg p-1 text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          <div>
            <label className="block font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Exam Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-sm text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Description / Instructions
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Duration (min)</span>
              <input
                type="number"
                min={5}
                max={240}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Total Marks</span>
              <input
                type="number"
                min={4}
                max={720}
                value={totalMarks}
                onChange={(e) => setTotalMarks(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Negative Mark</span>
              <input
                type="number"
                min={0}
                max={10}
                value={negativeMarking}
                onChange={(e) => setNegativeMarking(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Start Date &amp; Time (Optional)</span>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">End Date &amp; Time (Optional)</span>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]"
              />
            </label>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 dark:border-[#344139] dark:bg-[#111815]">
            <input
              type="checkbox"
              checked={isSurprise}
              onChange={(e) => setIsSurprise(e.target.checked)}
              className="accent-[#087F70]"
            />
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Mark as Surprise Test
            </span>
          </label>

          {/* Target Assignment */}
          <div className="rounded-xl border border-[#E3E9E5] p-3.5 dark:border-[#344139]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                <Users className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" />
                Assign Test To
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setTargetMode('all')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-semibold ${
                    targetMode === 'all'
                      ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                      : 'bg-[#F1F5F2] text-[#434D48] dark:bg-[#222D27] dark:text-[#AAB7AE]'
                  }`}
                >
                  All Students
                </button>
                <button
                  type="button"
                  onClick={() => setTargetMode('selected')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-semibold ${
                    targetMode === 'selected'
                      ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                      : 'bg-[#F1F5F2] text-[#434D48] dark:bg-[#222D27] dark:text-[#AAB7AE]'
                  }`}
                >
                  Selected ({selectedIds.length})
                </button>
              </div>
            </div>

            {targetMode === 'selected' && (
              <div className="mt-3 space-y-2">
                {batches.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pb-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#626B67] dark:text-[#849188]">
                      Quick Batch:
                    </span>
                    {batches.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedIds((prev) =>
                            Array.from(new Set([...prev, ...b.member_ids])),
                          )
                          showToast(`Added ${b.member_ids.length} student(s) from ${b.name}`)
                        }}
                        className="cursor-pointer rounded-full bg-[#D9F0E8] px-2.5 py-0.5 text-[10px] font-semibold text-[#087F70] hover:bg-[#087F70] hover:text-white dark:bg-[#173D33] dark:text-[#20A889]"
                      >
                        + {b.name} ({b.member_ids.length})
                      </button>
                    ))}
                  </div>
                )}
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search students…"
                  className="w-full rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 dark:border-[#344139] dark:bg-[#111815]"
                />
                {loadingAssign ? (
                  <p className="py-2 text-[#626B67]">Loading assignments…</p>
                ) : (
                  <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                    {filteredStudents.map((s) => (
                      <label
                        key={s.id}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#F1F5F2] dark:hover:bg-[#222D27]"
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(s.id)}
                          onChange={() => toggleStudent(s.id)}
                          className="accent-[#087F70]"
                        />
                        <span className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">
                          {s.full_name}
                        </span>
                        <span className="ml-auto text-[10px] text-[#626B67]">
                          NEET {s.neet_attempt_year}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E3E9E5] px-5 py-3 dark:border-[#344139]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>{saving ? 'Saving…' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
