import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'

export function SignUpPage() {
  const { signUp, verifySignUpOtp, resendSignUpOtp, isConfigured } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [age, setAge] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmationSent, setConfirmationSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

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

    navigate('/onboarding', { replace: true })
  }

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setOtpMessage(null)

    const cleanOtp = otp.replace(/\D/g, '')
    if (cleanOtp.length < 6 || cleanOtp.length > 8) {
      setError('Please enter the 6 to 8-digit OTP sent to your email.')
      return
    }

    setVerifyingOtp(true)
    const { error: verifyError } = await verifySignUpOtp(email, cleanOtp)
    setVerifyingOtp(false)

    if (verifyError) {
      setError(verifyError.message)
      return
    }

    navigate('/onboarding', { replace: true })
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
        title="Enter Verification OTP"
        subtitle={`We sent a verification code to ${email}`}
      >
        <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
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

          {otpMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#087F70]"
                aria-hidden="true"
              />
              <span>{otpMessage}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="signup-otp"
              className="block text-sm font-medium text-[#171B1A]"
            >
              Email Verification Code
            </label>
            <input
              id="signup-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
              placeholder="000000"
              className="mt-1.5 block w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.45em] text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-[#626B67]">
              Check your inbox/spam for the 6–8 digit OTP (or click the confirmation link if shown).
            </p>
          </div>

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
                <span>Verifying OTP...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Verify OTP</span>
              </>
            )}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-[#626B67]">
          <button
            type="button"
            disabled={resendCooldown > 0 || resending}
            onClick={handleResendOtp}
            className="cursor-pointer font-semibold text-[#087F70] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resending
              ? 'Sending...'
              : resendCooldown > 0
                ? `Resend OTP in ${resendCooldown}s`
                : 'Resend OTP'}
          </button>
          <Link to="/login" className="font-semibold text-[#087F70] hover:underline">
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="signup-email"
              className="block text-sm font-medium text-[#171B1A]"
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
              className="mt-1.5 block w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-age"
              className="block text-sm font-medium text-[#171B1A]"
            >
              Age
            </label>
            <input
              id="signup-age"
              type="number"
              min={13}
              max={45}
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="18"
              className="mt-1.5 block w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-[#171B1A]"
          >
            Password
          </label>
          <p id="signup-password-hint" className="mt-0.5 text-xs text-[#626B67]">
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

        <div>
          <label
            htmlFor="signup-confirm-password"
            className="block text-sm font-medium text-[#171B1A]"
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
            className="mt-1.5 block w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none"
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

      <p className="mt-6 text-center text-sm text-[#626B67]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#087F70] hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
