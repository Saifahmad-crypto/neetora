import { motion, useReducedMotion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

interface OtpCodeInputProps {
  value: string
  onChange: (val: string) => void
  onComplete?: (code: string) => void
  length?: number
  disabled?: boolean
  verifying?: boolean
  hasError?: boolean
  completed?: boolean
}

export function OtpCodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
  verifying = false,
  hasError = false,
  completed = false,
}: OtpCodeInputProps) {
  const prefersReducedMotion = useReducedMotion()
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])
  const lastSubmittedRef = useRef<string>('')

  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (value.length === length && !verifying && !completed) {
      if (lastSubmittedRef.current !== value) {
        lastSubmittedRef.current = value
        onComplete?.(value)
      }
    } else if (value.length < length) {
      lastSubmittedRef.current = ''
    }
  }, [value, length, verifying, completed, onComplete])

  const setDigitAt = (idx: number, char: string) => {
    const next = digits.slice()
    next[idx] = char
    onChange(next.join('').slice(0, length))
  }

  const handleInputChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, '')
    if (!clean) {
      setDigitAt(idx, '')
      return
    }

    if (clean.length > 1) {
      const merged = (value.slice(0, idx) + clean).replace(/\D/g, '').slice(0, length)
      onChange(merged)
      const focusIdx = Math.min(length - 1, merged.length)
      inputRefs.current[focusIdx]?.focus()
      return
    }

    setDigitAt(idx, clean)
    if (idx < length - 1) {
      inputRefs.current[idx + 1]?.focus()
    }
  }

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[idx]) {
        e.preventDefault()
        setDigitAt(idx, '')
      } else if (idx > 0) {
        e.preventDefault()
        setDigitAt(idx - 1, '')
        inputRefs.current[idx - 1]?.focus()
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault()
      inputRefs.current[idx - 1]?.focus()
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault()
      inputRefs.current[idx + 1]?.focus()
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    e.preventDefault()
    onChange(pasted)
    const targetIdx = Math.min(length - 1, pasted.length - 1)
    inputRefs.current[targetIdx]?.focus()
  }

  if (completed) {
    return (
      <div className="flex flex-col items-center justify-center py-4">
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[#087F70] dark:text-[#20A889]"
        >
          <motion.path
            d="M5 13l4 4L19 7"
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </svg>
        <p className="mt-2 text-xs font-semibold text-[#087F70] dark:text-[#20A889]">
          Verified
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      <motion.div
        animate={
          hasError && !prefersReducedMotion
            ? { x: [0, -6, 6, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.32 }}
        className="grid grid-cols-6 gap-2"
        role="group"
        aria-label="6-digit verification code"
      >
        {digits.map((digit, idx) => (
          <motion.div
            key={idx}
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: digit ? 1.03 : 1 }
            }
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          >
            <input
              ref={(el) => {
                inputRefs.current[idx] = el
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={idx === 0 ? length : 1}
              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${idx + 1} of ${length}`}
              disabled={disabled || verifying}
              value={digit}
              onChange={(e) => handleInputChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className={`h-12 w-full rounded-xl text-center font-mono text-lg font-bold transition-all focus:outline-none disabled:opacity-60 ${
                hasError
                  ? 'border border-red-400 bg-red-50/70 text-red-700 ring-2 ring-red-200 dark:border-red-500/70 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900/40'
                  : digit
                    ? 'border border-[#087F70] bg-white text-[#171B1A] shadow-xs ring-2 ring-[#D9F0E8] dark:border-[#20A889] dark:bg-[#222D27] dark:text-[#F1F5F2] dark:ring-[#173D33]'
                    : 'border border-transparent bg-[#EEF2EF] text-[#171B1A] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] focus:border-[#087F70] focus:bg-white focus:ring-2 focus:ring-[#D9F0E8] dark:bg-[#111815] dark:text-[#F1F5F2] dark:focus:border-[#20A889] dark:focus:bg-[#222D27]'
              }`}
            />
          </motion.div>
        ))}
      </motion.div>

      {verifying && (
        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#087F70] dark:text-[#20A889]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          <span>Checking…</span>
        </div>
      )}
    </div>
  )
}
