import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton'
import { OtpCodeInput } from '../components/auth/OtpCodeInput'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'

export function SignUpPage() {
  const { signUp, signInWithGoogle, verifySignUpOtp, resendSignUpOtp, isConfigured } = useAuth()
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()

  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState('')
  const [age, setAge] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmationSent, setConfirmationSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [completed, setCompleted] = useState(false)

  const handleGoogleSignUp = async () => {
    setError(null)
    if (!isConfigured) {
      setError('Supabase credentials are missing. Please configure .env.local.')
      return
    }
    setGoogleLoading(true)
    const { error: oauthErr } = await signInWithGoogle('/onboarding')
    if (oauthErr) {
      setGoogleLoading(false)
      setError(oauthErr.message)
    }
  }

  const [otp, setOtp] = useState('')
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [otpMessage, setOtpMessage] = useState<string | null>(null)

  useEffect(() => {
    if (resendCooldown <= 0) return
    const id = window.setInterval(() => {
      setResendCooldown((c) => Math.max(0, c - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [resendCooldown])

  const ringProgress = completed
    ? 1
    : confirmationSent
      ? 0.9
      : step === 1
        ? email.trim() && age.trim()
          ? 0.45
          : 0.2
        : password.length >= 8 && confirmPassword === password
          ? 0.85
          : 0.6

  const handleNextStep = () => {
    setError(null)
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    const parsedAge = Number(age)
    if (!age.trim() || !Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 45) {
      setError('Please enter a valid age between 13 and 45.')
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

    if (!email.trim()) {
      setError('Please enter a valid email address.')
      return
    }

    const parsedAge = Number(age)
    if (!age.trim() || !Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 45) {
      setError('Please enter a valid age between 13 and 45.')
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
      parsedAge,
    )
    setSubmitting(false)

    if (authError) {
      setError(authError.message)
      return
    }

    try {
      window.localStorage.setItem('neetora-user-age', String(parsedAge))
    } catch {
      // ignore
    }

    if (needsEmailConfirmation) {
      setConfirmationSent(true)
      setResendCooldown(30)
      return
    }

    setCompleted(true)
    window.setTimeout(() => {
      navigate('/onboarding', { replace: true })
    }, prefersReducedMotion ? 100 : 520)
  }

  const submitOtp = async (code: string) => {
    setError(null)
    setOtpMessage(null)

    const cleanOtp = code.replace(/\D/g, '')
    if (cleanOtp.length < 6 || cleanOtp.length > 8) {
      setError('Please enter the 6-digit OTP sent to your email.')
      return
    }

    setVerifyingOtp(true)
    const { error: verifyError } = await verifySignUpOtp(email, cleanOtp)
    setVerifyingOtp(false)

    if (verifyError) {
      setError(verifyError.message)
      return
    }

    setCompleted(true)
    window.setTimeout(() => {
      navigate('/onboarding', { replace: true })
    }, prefersReducedMotion ? 100 : 520)
  }

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault()
    await submitOtp(otp)
  }

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return
    setError(null)
    setOtpMessage(null)
    setResending(true)
    const { error: resendErr } = await resendSignUpOtp(email)
    setResending(false)

    if (resendErr) {
      setError(resendErr.message)
      return
    }
    setResendCooldown(30)
    setOtpMessage('A new verification OTP has been sent to your email.')
  }

  if (confirmationSent) {
    return (
      <AuthLayout
        badge="Verify Email OTP"
        mode="signup"
        ringProgress={ringProgress}
        completed={completed}
        title={completed ? 'Verified' : 'Enter the code'}
        subtitle={
          completed
            ? 'Email verified. Setting up your study profile…'
            : `Sent to ${email}`
        }
      >
        <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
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

          {otpMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-[#173D33] dark:text-[#F1F5F2]"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#087F70] dark:text-[#20A889]"
                aria-hidden="true"
              />
              <span>{otpMessage}</span>
            </div>
          )}

          <OtpCodeInput
            value={otp}
            onChange={(val) => {
              if (error) setError(null)
              setOtp(val)
            }}
            onComplete={(code) => {
              void submitOtp(code)
            }}
            verifying={verifyingOtp}
            hasError={Boolean(error)}
            completed={completed}
          />

          {!completed && (
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={verifyingOtp || otp.length < 6}
              className="w-full"
            >
              {verifyingOtp ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Checking…</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Verify Code</span>
                </>
              )}
            </Button>
          )}
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-[#626B67] dark:text-[#AAB7AE]">
          <button
            type="button"
            disabled={resendCooldown > 0 || resending}
            onClick={handleResendOtp}
            className="cursor-pointer font-semibold text-[#087F70] hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#20A889]"
          >
            {resending
              ? 'Sending...'
              : resendCooldown > 0
                ? `Resend OTP in ${resendCooldown}s`
                : 'Resend OTP'}
          </button>
          <Link to="/login" className="font-semibold text-[#087F70] hover:underline dark:text-[#20A889]">
            Go to Log in
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      badge="Get Started"
      mode="signup"
      ringProgress={ringProgress}
      completed={completed}
      title={completed ? "You're in" : 'Create account'}
      subtitle={
        completed
          ? 'Account ready. Personalizing your study plan…'
          : 'It takes ten seconds to get started'
      }
    >
      <div className="mb-4">
        <GoogleSignInButton
          onClick={handleGoogleSignUp}
          loading={googleLoading}
          disabled={submitting || completed}
          label="Sign up with Google (No OTP)"
        />
        <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-[#626B67] dark:text-[#849188]">
          <span className="h-px flex-1 bg-[#E3E9E5] dark:bg-[#344139]" />
          <span>or with email &amp; OTP</span>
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
              key="signup-step-1"
              initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: 10 }}
              transition={{ duration: 0.16 }}
              className="grid grid-cols-1 gap-3.5 sm:grid-cols-3"
            >
              <div className="sm:col-span-2">
                <label
                  htmlFor="signup-email"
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
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="block w-full rounded-2xl border border-[#E3E9E5] bg-[#F8FAF8] py-3 pr-3.5 pl-10 text-sm text-[#171B1A] shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188] dark:focus:border-[#20A889]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-age"
                  className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]"
                >
                  Age
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#626B67] dark:text-[#AAB7AE]"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-age"
                    type="number"
                    min={13}
                    max={45}
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="18"
                    className="block w-full rounded-2xl border border-[#E3E9E5] bg-[#F8FAF8] py-3 pr-3 pl-9 text-sm text-[#171B1A] shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188] dark:focus:border-[#20A889]"
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="signup-step-2"
              initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
              transition={{ duration: 0.16 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-1.5 text-xs dark:border-[#344139] dark:bg-[#111815]">
                <span className="truncate font-medium text-[#171B1A] dark:text-[#F1F5F2]">
                  {email} · Age {age}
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
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]"
                >
                  Password
                </label>
                <p id="signup-password-hint" className="mt-0.5 text-[11px] text-[#626B67] dark:text-[#AAB7AE]">
                  Must be at least 8 characters.
                </p>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#626B67] dark:text-[#AAB7AE]"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    aria-describedby="signup-password-hint"
                    autoFocus
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="block w-full rounded-2xl border border-[#E3E9E5] bg-[#F8FAF8] py-3 pr-11 pl-10 text-sm text-[#171B1A] shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188] dark:focus:border-[#20A889]"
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

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]"
                >
                  Confirm password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#626B67] dark:text-[#AAB7AE]"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="block w-full rounded-2xl border border-[#E3E9E5] bg-[#F8FAF8] py-3 pr-3.5 pl-10 text-sm text-[#171B1A] shadow-[inset_0_2px_4px_rgba(0,0,0,0.04)] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188] dark:focus:border-[#20A889]"
                  />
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
        <div className="flex justify-center pt-1">
          <button
            type="submit"
            disabled={submitting || completed}
            aria-label={step === 1 ? 'Continue to password' : 'Create account'}
            className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#087F70] text-white shadow-[0_8px_20px_-6px_rgba(8,127,112,0.55)] transition-all hover:scale-105 hover:bg-[#06695C] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#20A889] dark:text-[#111815] dark:hover:bg-[#1b9377]"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </motion.form>

      <p className="mt-5 text-center text-xs text-[#626B67] dark:text-[#AAB7AE]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
        >
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
