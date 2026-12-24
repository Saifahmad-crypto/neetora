import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'

export function ForgotPasswordPage() {
  const { sendPasswordReset, isConfigured } = useAuth()

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!isConfigured) {
      setError('Supabase credentials are missing. Please configure .env.local.')
      return
    }

    if (!email.trim()) {
      setError('Please enter your registered email address.')
      return
    }

    setSubmitting(true)
    const { error: resetError } = await sendPasswordReset(email)
    setSubmitting(false)

    if (resetError) {
      setError(resetError.message)
      return
    }

    setSent(true)
  }

  return (
    <AuthLayout
      badge="Account Recovery"
      title="Reset your password"
      subtitle="Enter your email and we will send you a secure reset link."
    >
      {sent ? (
        <div className="space-y-5">
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[#087F70]"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Reset link sent</p>
              <p className="mt-1 text-emerald-800">
                If an account exists for <strong>{email}</strong>, you will
                receive a password reset email shortly.
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="block text-center text-sm font-semibold text-[#087F70] hover:underline"
          >
            Return to Log in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reset-email"
              className="block text-sm font-medium text-[#171B1A]"
            >
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 block w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Sending reset link...</span>
              </>
            ) : (
              <span>Send reset link</span>
            )}
          </Button>

          <p className="pt-2 text-center text-sm text-[#626B67]">
            Remembered your password?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#087F70] hover:underline"
            >
              Log in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
