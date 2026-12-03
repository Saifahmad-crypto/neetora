import { useState, type FormEvent } from 'react'
import { CheckCircle2, Loader2, MessageSquarePlus, Star, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase'

interface FeedbackModalProps {
  onClose: () => void
}

export function FeedbackModal({ onClose }: FeedbackModalProps) {
  const { user, profile } = useAuth()
  const location = useLocation()
  const [name, setName] = useState(profile?.full_name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [category, setCategory] = useState<'general' | 'bug' | 'feature' | 'content'>('general')
  const [rating, setRating] = useState(5)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (message.trim().length < 5) {
      setError('Please write at least 5 characters.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      if (!isSupabaseConfigured) {
        throw new Error('Feedback service is not configured right now.')
      }
      const supabase = getSupabaseClient()
      const { error: insertErr } = await supabase.from('site_feedback').insert({
        user_id: user?.id ?? null,
        name: name.trim() || 'Guest',
        email: email.trim(),
        category,
        rating,
        message: message.trim(),
        page_path: location.pathname,
      })
      if (insertErr) throw insertErr
      setDone(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not send feedback. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Send Feedback"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Share Feedback
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback form"
            className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              Thank you for your feedback!
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Saif &amp; the NEETORA team read every message.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 cursor-pointer rounded-xl bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-500"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Experience
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="cursor-pointer p-0.5"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38] dark:text-slate-100"
              />
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as 'general' | 'bug' | 'feature' | 'content')
                }
                aria-label="Feedback category"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38] dark:text-slate-100"
              >
                <option value="general">General Feedback</option>
                <option value="feature">Feature Request</option>
                <option value="content">PYQ / Notes Request</option>
                <option value="bug">Report a Bug</option>
              </select>
            </div>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optional, for reply)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38] dark:text-slate-100"
            />

            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What do you like, or what should we improve?"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38] dark:text-slate-100"
            />

            {error && (
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Submit Feedback</span>
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
