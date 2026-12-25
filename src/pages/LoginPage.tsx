import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton'
import { DisabledHint } from '../components/ui/UiStates'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { signIn, signInWithGoogle, isConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const prefersReducedMotion = useReducedMotion()
  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? '/dashboard'

  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [completed, setCompleted] = useState(false)

  const handleGoogleLogin = async () => {
    setError(null)
    if (!isConfigured) {
      setError('Supabase credentials are missing. Please configure .env.local.')
      return
    }
    setGoogleLoading(true)
    const { error: oauthErr } = await signInWithGoogle(redirectTo)
    if (oauthErr) {
      setGoogleLoading(false)
      setError(oauthErr.message)
    }
  }

  const ringProgress = completed
    ? 1
    : step === 1
      ? email.trim()
        ? 0.45
        : 0.15
      : password.length > 0
        ? 0.85
        : 0.55

  const handleNextStep = () => {
    setError(null)
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    setStep(2)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (step === 1) {
      handleNextStep()
      return
    }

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

    setCompleted(true)
    window.setTimeout(() => {
      navigate(redirectTo, { replace: true })
    }, prefersReducedMotion ? 100 : 520)
  }

  return (
    <AuthLayout
      badge="Welcome Back"
      mode="login"
      ringProgress={ringProgress}
      completed={completed}
      title={completed ? "You're in" : 'Welcome back'}
      subtitle={
        completed
          ? 'Signed in securely. Opening your study space…'
          : 'Sign in to your NEETORA study space'
      }
    >
      <div className="mb-4">
        <GoogleSignInButton
          onClick={handleGoogleLogin}
          loading={googleLoading}
          disabled={submitting || completed}
          label="Continue with Google"
        />
        <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-[#626B67] dark:text-[#849188]">
          <span className="h-px flex-1 bg-[#E3E9E5] dark:bg-[#344139]" />
          <span>or with email</span>
          <span className="h-px flex-1 bg-[#E3E9E5] dark:bg-[#344139]" />
        </div>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        animate={
          error && !prefersReducedMotion
            ? { x: [0, -6, 6, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.32 }}
        className="space-y-4"
        noValidate
      >
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="login-step-1"
              initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: 10 }}
              transition={{ duration: 0.16 }}
            >
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#626B67] dark:text-[#AAB7AE]"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="block w-full rounded-2xl border border-[#E3E9E5] bg-[#F8FAF8] py-3 pr-3.5 pl-10 text-sm text-[#171B1A] shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188] dark:focus:border-[#20A889] dark:focus:bg-[#111815] dark:focus:ring-[#173D33]"
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="login-step-2"
              initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
              transition={{ duration: 0.16 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-1.5 text-xs dark:border-[#344139] dark:bg-[#111815]">
                <span className="truncate font-medium text-[#171B1A] dark:text-[#F1F5F2]">
                  {email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setStep(1)
                  }}
                  className="shrink-0 cursor-pointer font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
                >
                  Change
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#087F70] hover:underline dark:text-[#20A889]"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#626B67] dark:text-[#AAB7AE]"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoFocus
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="block w-full rounded-2xl border border-[#E3E9E5] bg-[#F8FAF8] py-3 pr-11 pl-10 text-sm text-[#171B1A] shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188] dark:focus:border-[#20A889] dark:focus:bg-[#111815] dark:focus:ring-[#173D33]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-1.5 flex w-9 cursor-pointer items-center justify-center rounded-lg text-[#626B67] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress Dots */}
        <div className="flex items-center justify-center gap-1.5 pt-1" aria-hidden="true">
          {[1, 2].map((s) => (
            <span
              key={s}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                step === s || completed
                  ? 'w-5 bg-[#087F70] dark:bg-[#20A889]'
                  : 'w-1.5 bg-[#D1DBD6] dark:bg-[#344139]'
              }`}
            />
          ))}
        </div>

        {/* Circular Action Button */}
        <div className="flex flex-col items-center gap-1 pt-1">
          <button
            type="submit"
            disabled={submitting || completed}
            aria-label={step === 1 ? 'Continue to password' : 'Log in'}
            className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#087F70] text-white shadow-[0_8px_20px_-6px_rgba(8,127,112,0.55)] transition-all hover:scale-105 hover:bg-[#06695C] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#20A889] dark:text-[#111815] dark:hover:bg-[#1b9377]"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          {!submitting && !completed && step === 1 && !email.trim() && (
            <DisabledHint message="Enter your email to continue." />
          )}
          {!submitting && !completed && step === 2 && !password && (
            <DisabledHint message="Enter your password to sign in." />
          )}
        </div>
      </motion.form>

      <p className="mt-5 text-center text-xs text-[#626B67] dark:text-[#AAB7AE]">
        New to NEETORA?{' '}
        <Link
          to="/signup"
          className="font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
