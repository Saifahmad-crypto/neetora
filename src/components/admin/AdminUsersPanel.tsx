import { useMemo, useState } from 'react'
import { Download, Eye, Search, Shield, ShieldCheck, UserCheck, Users } from 'lucide-react'
import { updateStudentActiveStatusAdmin, updateUserRoleAdmin } from '../../services/adminService'
import type { AdminAttemptRow } from '../../services/examService'
import type { AdminAuditLog, ContentReport, StudentProfile, UserRole } from '../../types/database'
import { AdminStudent360Modal } from './AdminStudent360Modal'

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

  const handleToggleActive = async (target: StudentProfile) => {
    const nextActive = target.is_active === false
    const msg = nextActive
      ? `Reactivate "${target.full_name}"?`
      : `Suspend "${target.full_name}"?`
    if (!window.confirm(msg)) return

    setUpdatingId(target.id)
    onError(null)
    try {
      await updateStudentActiveStatusAdmin(currentUserId, target.id, nextActive)
      onUsersChange(
        users.map((u) => (u.id === target.id ? { ...u, is_active: nextActive } : u)),
      )
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update account status.')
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
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200"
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
                            onClick={() => void handleToggleActive(u)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                              u.is_active === false
                                ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                                : 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                            }`}
                          >
                            {u.is_active === false ? 'Reactivate' : 'Suspend'}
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

      {inspectUser && (
        <AdminStudent360Modal
          currentUserId={currentUserId}
          student={inspectUser}
          attempts={attempts}
          reports={reports}
          auditLogs={auditLogs}
          onClose={() => setInspectUser(null)}
          onError={onError}
        />
      )}
    </div>
  )
}
