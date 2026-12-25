import { useEffect, useState, type FormEvent } from 'react'
import { Loader2, Plus, Trash2, Users } from 'lucide-react'
import {
  createBatchAdmin,
  deleteBatchAdmin,
  fetchBatchesAdmin,
  saveBatchMembersAdmin,
  type StudyBatchRow,
} from '../../services/adminService'
import type { StudentProfile } from '../../types/database'
import { showToast } from '../ui/Toast'

interface AdminBatchesPanelProps {
  currentUserId: string
  users: StudentProfile[]
  onError: (msg: string | null) => void
}

export function AdminBatchesPanel({
  currentUserId,
  users,
  onError,
}: AdminBatchesPanelProps) {
  const [batches, setBatches] = useState<StudyBatchRow[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null)
  const [savingMembers, setSavingMembers] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchBatchesAdmin()
      .then((rows) => {
        if (active) setBatches(rows)
      })
      .catch((err) => {
        if (active) onError(err instanceof Error ? err.message : 'Run supabase/batches_v1.sql to enable Batches.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [onError])

  const students = users.filter((u) => u.role === 'student')

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) return
    setCreating(true)
    onError(null)
    try {
      const created = await createBatchAdmin(currentUserId, { name, description })
      setBatches((prev) => [created, ...prev])
      setName('')
      setDescription('')
      setActiveBatchId(created.id)
      showToast('Batch created')
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not create batch.')
    } finally {
      setCreating(false)
    }
  }

  const toggleMember = async (batch: StudyBatchRow, userId: string) => {
    const nextIds = batch.member_ids.includes(userId)
      ? batch.member_ids.filter((id) => id !== userId)
      : [...batch.member_ids, userId]
    setBatches((prev) => prev.map((b) => (b.id === batch.id ? { ...b, member_ids: nextIds } : b)))
    setSavingMembers(true)
    try {
      await saveBatchMembersAdmin(batch.id, nextIds)
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update batch members.')
    } finally {
      setSavingMembers(false)
    }
  }

  const handleDelete = async (batch: StudyBatchRow) => {
    if (!window.confirm(`Delete batch "${batch.name}"?`)) return
    try {
      await deleteBatchAdmin(batch.id)
      setBatches((prev) => prev.filter((b) => b.id !== batch.id))
      if (activeBatchId === batch.id) setActiveBatchId(null)
      showToast('Batch deleted', 'info')
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not delete batch.')
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]"
      >
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          <Users className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
          Create Study Batch / Group
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Batch name (e.g. Dropper Morning)"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs dark:border-[#344139] dark:bg-[#111815]"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs dark:border-[#344139] dark:bg-[#111815]"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
          >
            {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            <span>Create Batch</span>
          </button>
        </div>
      </form>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#D5DFD9] bg-white py-10 text-xs text-[#626B67] dark:border-[#344139] dark:bg-[#19221E]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading batches…
        </div>
      ) : batches.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#D5DFD9] bg-white p-8 text-center text-xs text-[#626B67] dark:border-[#344139] dark:bg-[#19221E]">
          No batches created yet. Create your first batch above to group students.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {batches.map((b) => {
            const expanded = activeBatchId === b.id
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">{b.name}</h3>
                    {b.description && <p className="mt-0.5 text-[11px] text-[#626B67] dark:text-[#849188]">{b.description}</p>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-bold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                      {b.member_ids.length} members
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleDelete(b)}
                      aria-label={`Delete batch ${b.name}`}
                      className="cursor-pointer rounded p-1 text-[#626B67] hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBatchId(expanded ? null : b.id)}
                  className="mt-3 cursor-pointer text-[11px] font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
                >
                  {expanded ? 'Hide Members' : 'Manage Members'} {savingMembers && expanded ? '(saving…)' : ''}
                </button>
                {expanded && (
                  <div className="mt-2 max-h-40 space-y-1 overflow-y-auto border-t border-[#E3E9E5] pt-2 text-xs dark:border-[#344139]">
                    {students.map((s) => (
                      <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#F1F5F2] dark:hover:bg-[#222D27]">
                        <input
                          type="checkbox"
                          checked={b.member_ids.includes(s.id)}
                          onChange={() => void toggleMember(b, s.id)}
                          className="accent-[#087F70]"
                        />
                        <span>{s.full_name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
