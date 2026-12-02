import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'

export function SignUpPage() {
  const { signUp, isConfigured } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmationSent, setConfirmationSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!isConfigured) {
      setError('Supabase credentials are missing. Please configure .env.local.')
      return
    }

    if (!email.trim()) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    const { error: authError, needsEmailConfirmation } = await signUp(
      email,
      password,
    )
    setSubmitting(false)

    if (authError) {
      setError(authError.message)
      return
    }

    if (needsEmailConfirmation) {
      setConfirmationSent(true)
      return
    }

    navigate('/onboarding', { replace: true })
  }

  if (confirmationSent) {
    return (
      <AuthLayout
        badge="Verify Email"
        title="Check your inbox"
        subtitle="We sent a confirmation link to activate your NEETORA account."
      >
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#144d2b]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Confirmation email sent</p>
            <p className="mt-1 text-emerald-800">
              Open the link sent to <strong>{email}</strong> to complete your
              signup and start onboarding.
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="text-sm font-semibold text-[#144d2b] hover:underline"
          >
            Go to Log in
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      badge="Get Started"
      title="Create your NEETORA account"
      subtitle="Set up your account in seconds, then personalize your study profile."
    >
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
            htmlFor="signup-email"
            className="block text-sm font-medium text-[#111315]"
          >
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 block w-full rounded-xl border border-[#111315]/15 bg-[#f6f7f8] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5f666d]/60 focus:border-[#144d2b] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-[#111315]"
          >
            Password
          </label>
          <p id="signup-password-hint" className="mt-0.5 text-xs text-[#5f666d]">
            Must be at least 8 characters.
          </p>
          <div className="relative mt-1.5">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              aria-describedby="signup-password-hint"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="block w-full rounded-xl border border-[#111315]/15 bg-[#f6f7f8] py-2.5 pr-11 pl-3.5 text-sm text-[#111315] placeholder:text-[#5f666d]/60 focus:border-[#144d2b] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-1 flex w-9 items-center justify-center rounded-lg text-[#5f666d] hover:text-[#111315]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-confirm-password"
            className="block text-sm font-medium text-[#111315]"
          >
            Confirm password
          </label>
          <input
            id="signup-confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter your password"
            className="mt-1.5 block w-full rounded-xl border border-[#111315]/15 bg-[#f6f7f8] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5f666d]/60 focus:border-[#144d2b] focus:bg-white focus:outline-none"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="mt-2 w-full"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <span>Sign up free</span>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#5f666d]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#144d2b] hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
