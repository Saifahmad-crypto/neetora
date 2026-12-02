import { useMemo, useState } from 'react'
import { Search, Shield, ShieldCheck, UserCheck, Users } from 'lucide-react'
import { updateUserRoleAdmin } from '../../services/adminService'
import type { StudentProfile, UserRole } from '../../types/database'

interface AdminUsersPanelProps {
  currentUserId: string
  users: StudentProfile[]
  onUsersChange: (next: StudentProfile[]) => void
  onError: (msg: string | null) => void
}

export function AdminUsersPanel({
  currentUserId,
  users,
  onUsersChange,
  onError,
}: AdminUsersPanelProps) {
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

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
      <div className="flex flex-col gap-3 rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/80">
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
          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#6b7280]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, year, ID..."
              className="rounded-full border border-black/10 bg-[#f8f9fa] py-1.5 pr-3 pl-8 text-xs outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
            aria-label="Filter users by role"
            className="rounded-full border border-black/10 bg-[#f8f9fa] px-3 py-1.5 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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

      <div className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white/90 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-black/[0.06] bg-[#f8f9fa] text-[11px] font-semibold uppercase tracking-wide text-[#6b7280] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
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
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
