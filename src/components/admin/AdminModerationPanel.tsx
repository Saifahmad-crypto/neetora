import { useState } from 'react'
import { CheckCircle2, Flag, MessageSquareWarning } from 'lucide-react'
import { resolveContentReportAdmin } from '../../services/adminService'
import { NCERT_QUESTION_BANK } from '../../data/ncertQuestions'
import type { ContentReport } from '../../types/database'

interface AdminModerationPanelProps {
  currentUserId: string
  reports: ContentReport[]
  onReportsChange: (next: ContentReport[]) => void
  onError: (msg: string | null) => void
}

export function AdminModerationPanel({
  currentUserId,
  reports,
  onReportsChange,
  onError,
}: AdminModerationPanelProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | ContentReport['status']>('all')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [savingId, setSavingId] = useState<string | null>(null)

  const filtered = reports.filter((r) =>
    statusFilter === 'all' ? true : r.status === statusFilter,
  )

  const handleUpdate = async (
    report: ContentReport,
    nextStatus: ContentReport['status'],
  ) => {
    setSavingId(report.id)
    onError(null)
    const note = notes[report.id] ?? report.admin_note ?? ''
    try {
      await resolveContentReportAdmin(currentUserId, report.id, nextStatus, note)
      onReportsChange(
        reports.map((r) =>
          r.id === report.id
            ? { ...r, status: nextStatus, admin_note: note, reviewed_by: currentUserId }
            : r,
        ),
      )
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update report.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <Flag className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#111111] dark:text-slate-50">
              Question &amp; Doubt Moderation Queue
            </h2>
            <p className="text-xs text-[#6b7280] dark:text-slate-400">
              Review flagged PYQ errors, AI tutor doubt reports, and student bug submissions.
            </p>
          </div>
        </div>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | ContentReport['status'])
          }
          aria-label="Filter reports by status"
          className="rounded-full border border-black/10 bg-[#f8f9fa] px-3 py-1.5 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="all">All Reports ({reports.length})</option>
          <option value="open">
            Open ({reports.filter((r) => r.status === 'open').length})
          </option>
          <option value="reviewing">
            Reviewing ({reports.filter((r) => r.status === 'reviewing').length})
          </option>
          <option value="resolved">
            Resolved ({reports.filter((r) => r.status === 'resolved').length})
          </option>
          <option value="dismissed">
            Dismissed ({reports.filter((r) => r.status === 'dismissed').length})
          </option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-black/[0.06] bg-white/90 p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
          <MessageSquareWarning className="mx-auto h-7 w-7 text-[#6b7280]" />
          <p className="mt-2 text-sm font-semibold text-[#111111] dark:text-slate-100">
            No reports in this queue
          </p>
          <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
            Student-submitted question flags and doubt reports appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {r.category.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                    {r.subject}
                  </span>
                  {r.reference_id && (
                    <span className="font-mono text-[11px] text-[#6b7280] dark:text-slate-400">
                      Ref: {r.reference_id}
                    </span>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    r.status === 'resolved'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : r.status === 'open'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {r.status}
                </span>
              </div>

              <p className="mt-2.5 text-xs text-[#111111] dark:text-slate-100">
                {r.description}
              </p>

              {(() => {
                const matchedQ = NCERT_QUESTION_BANK.find(
                  (q) => q.id === r.reference_id,
                )
                if (!matchedQ) return null
                return (
                  <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <span>{matchedQ.subject}</span>
                      <span>•</span>
                      <span>{matchedQ.chapter}</span>
                    </div>
                    <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                      {matchedQ.question}
                    </p>
                    {matchedQ.correctIndex !== null && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Answer:{' '}
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {matchedQ.options[matchedQ.correctIndex]}
                        </span>
                      </p>
                    )}
                  </div>
                )
              })()}

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={notes[r.id] ?? r.admin_note ?? ''}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                  }
                  placeholder="Add admin resolution note..."
                  className="flex-1 rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={savingId === r.id}
                    onClick={() => handleUpdate(r, 'reviewing')}
                    className="cursor-pointer rounded-full border border-black/10 px-3 py-1.5 text-[11px] font-semibold hover:bg-black/5 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Reviewing
                  </button>
                  <button
                    type="button"
                    disabled={savingId === r.id}
                    onClick={() => handleUpdate(r, 'resolved')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-teal-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-teal-700"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Resolve
                  </button>
                  <button
                    type="button"
                    disabled={savingId === r.id}
                    onClick={() => handleUpdate(r, 'dismissed')}
                    className="cursor-pointer rounded-full border border-rose-200 px-3 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
