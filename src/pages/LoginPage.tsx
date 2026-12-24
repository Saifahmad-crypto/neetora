import { useState, type FormEvent } from 'react'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { signIn, isConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!isConfigured) {
      setError('Supabase credentials are missing. Please configure .env.local.')
      return
    }

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      return
    }

    setSubmitting(true)
    const { error: authError } = await signIn(email, password)
    setSubmitting(false)

    if (authError) {
      setError(authError.message)
      return
    }

    navigate(redirectTo, { replace: true })
  }

  return (
    <AuthLayout
      badge="Welcome Back"
      title="Log in to NEETORA"
      subtitle="Continue your NEET preparation right where you left off."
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
            htmlFor="login-email"
            className="block text-sm font-medium text-[#171B1A]"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 block w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#171B1A]"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#087F70] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="block w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] py-2.5 pr-11 pl-3.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-1 flex w-9 items-center justify-center rounded-lg text-[#626B67] hover:text-[#171B1A]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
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
              <span>Logging in...</span>
            </>
          ) : (
            <span>Log in</span>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#626B67]">
        New to NEETORA?{' '}
        <Link
          to="/signup"
          className="font-semibold text-[#087F70] hover:underline"
        >
          Create an account
        </Link>
      </p>
      <p className="mt-2 text-center text-xs text-[#6b7280]">
        <Link to="/dashboard" className="hover:underline">
          Continue free without login →
        </Link>
      </p>
    </AuthLayout>
  )
}
