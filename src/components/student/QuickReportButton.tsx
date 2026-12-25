import { useEffect, useState, type FormEvent } from 'react'
import { Flag, Loader2, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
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

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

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
      setOpen(false)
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
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md space-y-3.5 rounded-2xl border border-[#D5DFD9] bg-white p-5 shadow-2xl dark:border-[#344139] dark:bg-[#19221E]"
          >
            <div className="flex items-center justify-between">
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
                Cancel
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
        </div>
      )}
    </>
  )
}
