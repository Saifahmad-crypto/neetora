import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  Bot,
  BookOpen,
  ClipboardCheck,
  Loader2,
  MessageSquare,
  RefreshCw,
  Star,
  UserPlus,
} from 'lucide-react'
import {
  fetchAdminActivityFeed,
  updateFeedbackStatus,
  type AdminActivityFeed,
  type SiteFeedbackItem,
} from '../../services/adminService'

export function AdminActivityPanel() {
  const [feed, setFeed] = useState<AdminActivityFeed | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAdminActivityFeed()
      setFeed(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load activity feed.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => load())
  }, [load])

  const handleFeedbackStatus = async (
    id: string,
    status: SiteFeedbackItem['status'],
  ) => {
    setUpdatingId(id)
    try {
      await updateFeedbackStatus(id, status)
      setFeed((prev) =>
        prev
          ? {
              ...prev,
              feedback: prev.feedback.map((f) =>
                f.id === id ? { ...f, status } : f,
              ),
            }
          : prev,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Live Student Activity &amp; Feedback
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track signups, PYQ solves, AI doubts, mock exam attempts, and student feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {feed && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Recent PYQ Solves</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{feed.counts.practice}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">AI Doubts Asked</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{feed.counts.aiDoubts}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Mock Exam Attempts</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{feed.counts.exams}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">New Feedback</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-teal-600 dark:text-teal-400">
              {feed.counts.feedbackNew}
            </p>
          </div>
        </div>
      )}

      {loading && !feed ? (
        <div className="flex items-center justify-center py-12 text-xs text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading activity...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Student Feedback Inbox */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="mb-4 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-teal-600" />
              <h3 className="text-sm font-bold">Student Feedback Inbox</h3>
            </div>
            {!feed || feed.feedback.length === 0 ? (
              <p className="text-xs text-slate-500">
                No feedback submitted yet. Run the updated SQL in Supabase if you haven&apos;t created `site_feedback`.
              </p>
            ) : (
              <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                {feed.feedback.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#222D27]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase dark:bg-slate-700">
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          <Star className="h-3 w-3 fill-amber-400" />
                          {item.rating}
                        </span>
                      </div>
                      <select
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={(e) =>
                          handleFeedbackStatus(
                            item.id,
                            e.target.value as SiteFeedbackItem['status'],
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium dark:border-slate-700 dark:bg-[#19221E]"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-slate-700 dark:text-slate-200">
                      {item.message}
                    </p>
                    <p className="mt-1.5 text-[10px] text-slate-400">
                      {item.email ? `${item.email} · ` : ''}
                      Page: {item.page_path} ·{' '}
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Live Activity Timeline */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
              <h3 className="text-sm font-bold">Recent Student Activity</h3>
            </div>
            {!feed || feed.events.length === 0 ? (
              <p className="text-xs text-slate-500">No recent activity found.</p>
            ) : (
              <div className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
                {feed.events.map((ev) => {
                  const Icon =
                    ev.type === 'signup'
                      ? UserPlus
                      : ev.type === 'ai_doubt'
                        ? Bot
                        : ev.type === 'exam_attempt'
                          ? ClipboardCheck
                          : BookOpen
                  return (
                    <div
                      key={ev.id}
                      className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 text-xs dark:border-slate-800 dark:bg-[#222D27]"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {ev.title}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {ev.detail}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-slate-400">
                        {new Date(ev.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
