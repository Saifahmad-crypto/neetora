import { useEffect, useMemo, useState } from 'react'
import { Download, Eye, Search, Shield, ShieldCheck, StickyNote, Trash2, UserCheck, Users, X } from 'lucide-react'
import {
  createStudentNoteAdmin,
  deleteStudentNoteAdmin,
  fetchStudentNotesAdmin,
  updateUserRoleAdmin,
  type AdminStudentNoteRow,
} from '../../services/adminService'
import type { AdminAttemptRow } from '../../services/examService'
import type { AdminAuditLog, ContentReport, StudentProfile, UserRole } from '../../types/database'

interface AdminUsersPanelProps {
  currentUserId: string
  users: StudentProfile[]
  attempts?: AdminAttemptRow[]
  reports?: ContentReport[]
  auditLogs?: AdminAuditLog[]
  onUsersChange: (next: StudentProfile[]) => void
  onError: (msg: string | null) => void
}

export function AdminUsersPanel({
  currentUserId,
  users,
  attempts = [],
  reports = [],
  auditLogs = [],
  onUsersChange,
  onError,
}: AdminUsersPanelProps) {
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [inspectUser, setInspectUser] = useState<StudentProfile | null>(null)
  const [studentNotes, setStudentNotes] = useState<AdminStudentNoteRow[]>([])
  const [newNote, setNewNote] = useState('')
  const [notesLoading, setNotesLoading] = useState(false)
  const [savingNote, setSavingNote] = useState(false)

  useEffect(() => {
    if (!inspectUser) {
      setStudentNotes([])
      setNewNote('')
      return
    }
    let active = true
    setNotesLoading(true)
    fetchStudentNotesAdmin(inspectUser.id)
      .then((rows) => {
        if (active) setStudentNotes(rows)
      })
      .catch((err) => {
        if (active) onError(err instanceof Error ? err.message : 'Failed to load private admin notes.')
      })
      .finally(() => {
        if (active) setNotesLoading(false)
      })
    return () => {
      active = false
    }
  }, [inspectUser, onError])

  const handleAddNote = async () => {
    if (!inspectUser || newNote.trim().length < 2) return
    setSavingNote(true)
    onError(null)
    try {
      const created = await createStudentNoteAdmin(currentUserId, inspectUser.id, newNote)
      setStudentNotes((prev) => [created, ...prev])
      setNewNote('')
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not save admin note.')
    } finally {
      setSavingNote(false)
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    const prev = studentNotes
    setStudentNotes((curr) => curr.filter((n) => n.id !== noteId))
    try {
      await deleteStudentNoteAdmin(noteId)
    } catch (err) {
      setStudentNotes(prev)
      onError(err instanceof Error ? err.message : 'Could not delete admin note.')
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (!q) return true
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        String(u.neet_attempt_year).includes(q) ||
        u.preparation_mode.toLowerCase().includes(q)
      )
    })
  }, [users, query, roleFilter])

  const handleToggleRole = async (target: StudentProfile) => {
    const nextRole: UserRole = target.role === 'admin' ? 'student' : 'admin'
    const actionLabel =
      nextRole === 'admin'
        ? `Promote "${target.full_name}" to Admin? They will get full Admin Portal access.`
        : `Demote "${target.full_name}" back to Student?`

    if (!window.confirm(actionLabel)) return

    setUpdatingId(target.id)
    onError(null)
    try {
      await updateUserRoleAdmin(currentUserId, target.id, nextRole)
      onUsersChange(
        users.map((u) => (u.id === target.id ? { ...u, role: nextRole } : u)),
      )
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update user role.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/95 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-[#19221E]/80">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Users className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#111111] dark:text-slate-50">
              Users & Role Management
            </h2>
            <p className="text-xs text-[#6b7280] dark:text-slate-400">
              Role updates are enforced server-side via trigger &amp; logged to audit logs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const header = [
                'ID',
                'Name',
                'Role',
                'NEET Year',
                'Prep Mode',
                'Language',
                'Daily Hours',
                'Attempts',
                'Best Score',
                'Avg Score',
                'Reports',
                'Joined',
              ].join(',')
              const rows = filtered.map((u) => {
                const ua = attempts.filter((a) => a.user_id === u.id)
                const scores = ua.map((a) => a.raw_score ?? 0)
                const best = scores.length ? Math.max(...scores) : 0
                const avg = scores.length
                  ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length)
                  : 0
                const ur = reports.filter((r) => r.user_id === u.id).length
                return [
                  u.id,
                  `"${u.full_name.replace(/"/g, '""')}"`,
                  u.role,
                  u.neet_attempt_year,
                  u.preparation_mode,
                  u.preferred_language,
                  u.daily_study_hours,
                  ua.length,
                  best,
                  avg,
                  ur,
                  new Date(u.created_at).toISOString().slice(0, 10),
                ].join(',')
              })
              const blob = new Blob([[header, ...rows].join('\n')], {
                type: 'text/csv;charset=utf-8;',
              })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'neetora-users-report.csv'
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#6b7280]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, year, ID..."
              className="rounded-full border border-black/10 bg-[#f8f9fa] py-1.5 pr-3 pl-8 text-xs outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
            />
          </label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
            aria-label="Filter users by role"
            className="rounded-full border border-black/10 bg-[#f8f9fa] px-3 py-1.5 text-xs font-medium outline-none dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
          >
            <option value="all">All Roles ({users.length})</option>
            <option value="student">
              Students ({users.filter((u) => u.role === 'student').length})
            </option>
            <option value="admin">
              Admins ({users.filter((u) => u.role === 'admin').length})
            </option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white/95 shadow-xs dark:border-slate-800 dark:bg-[#19221E]/80">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-black/[0.06] bg-[#f8f9fa] text-[11px] font-semibold uppercase tracking-wide text-[#6b7280] dark:border-slate-800 dark:bg-[#111815]/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">NEET Year</th>
                <th className="px-4 py-3">Mode &amp; Lang</th>
                <th className="px-4 py-3">Daily Target</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-xs text-[#6b7280] dark:text-slate-400"
                  >
                    No matching users found.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const isSelf = u.id === currentUserId
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-black/[0.015] dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#111111] dark:text-slate-100">
                          {u.full_name} {isSelf && <span className="text-[10px] text-teal-600">(You)</span>}
                        </p>
                        <p className="font-mono text-[10px] text-[#6b7280] dark:text-slate-400">
                          {u.id.slice(0, 8)}...
                        </p>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#3f3f46] dark:text-slate-300">
                        {u.neet_attempt_year}
                      </td>
                      <td className="px-4 py-3 text-[#52525b] dark:text-slate-300">
                        {u.preparation_mode} · {u.preferred_language}
                      </td>
                      <td className="px-4 py-3 text-[#52525b] dark:text-slate-300">
                        {u.daily_study_hours}h/day
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            u.role === 'admin'
                              ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {u.role === 'admin' ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <UserCheck className="h-3 w-3" />
                          )}
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInspectUser(u)}
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                          >
                            <Eye className="h-3 w-3" />
                            <span>360°</span>
                          </button>
                          <button
                            type="button"
                            disabled={isSelf || updatingId === u.id}
                            onClick={() => handleToggleRole(u)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-[11px] font-semibold text-[#111111] transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Shield className="h-3 w-3" />
                            {updatingId === u.id
                              ? 'Updating...'
                              : u.role === 'admin'
                                ? 'Demote'
                                : 'Make Admin'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {inspectUser && (() => {
        const userAttempts = attempts.filter((a) => a.user_id === inspectUser.id)
        const userReports = reports.filter((r) => r.user_id === inspectUser.id)
        const userLogs = auditLogs.filter(
          (l) => l.actor_id === inspectUser.id || l.target_id === inspectUser.id,
        )
        const scores = userAttempts.map((a) => a.raw_score ?? 0)
        const bestScore = scores.length ? Math.max(...scores) : 0
        const avgScore = scores.length
          ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length)
          : 0
        const exportUserJson = () => {
          const blob = new Blob(
            [
              JSON.stringify(
                {
                  profile: inspectUser,
                  summary: {
                    attemptsCount: userAttempts.length,
                    bestScore,
                    avgScore,
                    reportsCount: userReports.length,
                  },
                  attempts: userAttempts,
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
          a.download = `neetora-user-${inspectUser.id.slice(0, 8)}.json`
          a.click()
          URL.revokeObjectURL(url)
        }
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#19221E]">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {inspectUser.full_name} — User 360°
                  </h3>
                  <p className="font-mono text-[11px] text-slate-500">
                    ID: {inspectUser.id} • Role: {inspectUser.role}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportUserJson}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectUser(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
                <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 dark:bg-[#222D27] sm:grid-cols-3">
                  <div>
                    <span className="text-slate-500">NEET Year</span>
                    <p className="font-semibold">{inspectUser.neet_attempt_year}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Prep Mode</span>
                    <p className="font-semibold capitalize">{inspectUser.preparation_mode}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Language</span>
                    <p className="font-semibold">{inspectUser.preferred_language}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Daily Hours</span>
                    <p className="font-semibold">{inspectUser.daily_study_hours} hrs/day</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Joined</span>
                    <p className="font-semibold">
                      {new Date(inspectUser.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Attempts / Reports</span>
                    <p className="font-semibold">
                      {userAttempts.length} tests • {userReports.length} reports
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Best / Avg Score</span>
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {bestScore} / {avgScore} marks
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Study Stats (Synced)</span>
                    <p className="font-semibold">
                      {Number((inspectUser as unknown as Record<string, unknown>).questions_solved ?? 0)} Qs · Drill{' '}
                      {Number((inspectUser as unknown as Record<string, unknown>).drill_best ?? 0)}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 font-semibold text-slate-800 dark:text-slate-200">
                    Mock Test Attempts ({userAttempts.length})
                  </h4>
                  {userAttempts.length === 0 ? (
                    <p className="text-slate-500">No mock test attempts yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {userAttempts.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800"
                        >
                          <div>
                            <p className="font-semibold">
                              {a.exams?.title ?? `Exam ${a.exam_id.slice(0, 6)}`}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {new Date(a.started_at).toLocaleString()} • {a.status}
                            </p>
                          </div>
                          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {a.raw_score ?? 0} marks
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="mb-2 font-semibold text-slate-800 dark:text-slate-200">
                    Submitted Reports ({userReports.length})
                  </h4>
                  {userReports.length === 0 ? (
                    <p className="text-slate-500">No reports submitted.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {userReports.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800"
                        >
                          <p className="font-semibold">{r.description}</p>
                          <p className="text-[11px] text-slate-500">
                            Status: {r.status} • {new Date(r.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="mb-2 flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                    <StickyNote className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" />
                    <span>Private Admin Notes ({studentNotes.length})</span>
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
                      placeholder="Add private note (visible only to admins)…"
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-[#087F70] focus:outline-none dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
                    />
                    <button
                      type="button"
                      disabled={savingNote || newNote.trim().length < 2}
                      onClick={() => void handleAddNote()}
                      className="cursor-pointer rounded-xl bg-[#087F70] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
                    >
                      {savingNote ? 'Saving…' : 'Add'}
                    </button>
                  </div>
                  {notesLoading ? (
                    <p className="text-slate-500">Loading notes…</p>
                  ) : studentNotes.length === 0 ? (
                    <p className="text-slate-500">No private admin notes yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {studentNotes.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#222D27]/60"
                        >
                          <div>
                            <p className="text-slate-800 dark:text-slate-100">{n.note}</p>
                            <p className="mt-0.5 text-[10px] text-slate-500">
                              {new Date(n.created_at).toLocaleString()}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label="Delete note"
                            onClick={() => void handleDeleteNote(n.id)}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="mb-2 font-semibold text-slate-800 dark:text-slate-200">
                    Activity & Audit Timeline ({userLogs.length})
                  </h4>
                  {userLogs.length === 0 ? (
                    <p className="text-slate-500">No audit activity recorded.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {userLogs.slice(0, 15).map((l) => (
                        <div
                          key={l.id}
                          className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800"
                        >
                          <p className="font-mono text-[11px] font-semibold">
                            {l.action}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {new Date(l.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
