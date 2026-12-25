import { useEffect, useState, type FormEvent } from 'react'
import { Flag, Loader2, MessageSquareText, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getSupabaseClient } from '../../lib/supabase'
import { submitContentReport } from '../../services/adminService'
import type { ContentReport, NeetSubject } from '../../types/database'
import { showToast } from '../ui/Toast'

interface QuickReportButtonProps {
  referenceId: string
  defaultSubject?: NeetSubject | 'General'
  label?: string
}

export function QuickReportButton({
  referenceId,
  defaultSubject = 'General',
  label = 'Report Issue / Ask Admin',
}: QuickReportButtonProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState<ContentReport['category']>('bug')
  const [subject, setSubject] = useState<NeetSubject | 'General'>(defaultSubject)
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [myReports, setMyReports] = useState<ContentReport[]>([])
  const [loadingMine, setLoadingMine] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open || !user) return
    let active = true
    setLoadingMine(true)
    const load = async () => {
      try {
        const supabase = getSupabaseClient()
        const { data } = await supabase
          .from('content_reports')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10)
        if (active && Array.isArray(data)) {
          setMyReports(data as ContentReport[])
        }
      } finally {
        if (active) setLoadingMine(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [open, user])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) {
      showToast('Please sign in to report an issue to admin', 'info')
      return
    }
    if (description.trim().length < 5) {
      showToast('Please describe the issue (at least 5 characters)', 'info')
      return
    }
    setSubmitting(true)
    try {
      await submitContentReport({
        userId: user.id,
        category,
        subject,
        referenceId,
        description: description.trim(),
      })
      showToast('Report sent to admin moderation queue')
      setDescription('')
      const supabase = getSupabaseClient()
      const { data } = await supabase
        .from('content_reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)
      if (Array.isArray(data)) setMyReports(data as ContentReport[])
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send report', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFD9] bg-white px-3 py-1.5 text-xs font-semibold text-[#434D48] hover:border-[#F28C28] hover:text-[#b45309] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE] dark:hover:text-[#F0A34A]"
      >
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report issue to admin"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#D5DFD9] bg-white shadow-2xl dark:border-[#344139] dark:bg-[#19221E]">
            <div className="flex items-center justify-between border-b border-[#E3E9E5] px-5 py-3.5 dark:border-[#344139]">
              <h3 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                Report Issue / Ask Admin
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close report dialog"
                className="cursor-pointer rounded-lg p-1 text-[#626B67] hover:bg-[#F1F5F2] dark:hover:bg-[#222D27]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ContentReport['category'])}
                    aria-label="Issue category"
                    className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-2 dark:border-[#344139] dark:bg-[#111815]"
                  >
                    <option value="question_error">Question Error</option>
                    <option value="ai_doubt">AI Doubt</option>
                    <option value="bug">Bug / Technical</option>
                    <option value="other">Other</option>
                  </select>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value as NeetSubject | 'General')}
                    aria-label="Subject"
                    className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-2 dark:border-[#344139] dark:bg-[#111815]"
                  >
                    <option value="General">General</option>
                    <option value="Biology">Biology</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Physics">Physics</option>
                  </select>
                </div>

                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue or question for the admin team…"
                  className="w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{submitting ? 'Sending…' : 'Send to Admin'}</span>
                  </button>
                </div>
              </form>

              {user && (
                <div className="border-t border-[#E3E9E5] pt-3 dark:border-[#344139]">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                    <MessageSquareText className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" />
                    <span>My Submitted Reports &amp; Replies ({myReports.length})</span>
                  </h4>
                  {loadingMine ? (
                    <p className="text-[11px] text-[#626B67]">Loading your reports…</p>
                  ) : myReports.length === 0 ? (
                    <p className="text-[11px] text-[#626B67] dark:text-[#849188]">No previous reports yet.</p>
                  ) : (
                    <ul className="space-y-2 text-[11px]">
                      {myReports.map((r) => (
                        <li
                          key={r.id}
                          className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                              {r.category.replace('_', ' ')} · {r.subject}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                                r.status === 'resolved'
                                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                                  : 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                              }`}
                            >
                              {r.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[#434D48] dark:text-[#AAB7AE]">{r.description}</p>
                          {r.admin_note && (
                            <p className="mt-1.5 rounded-lg bg-[#D9F0E8]/60 px-2 py-1 text-[#087F70] dark:bg-[#173D33]/60 dark:text-[#20A889]">
                              <strong>Admin Reply:</strong> {r.admin_note}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
