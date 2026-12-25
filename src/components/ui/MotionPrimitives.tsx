import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/* ── 1. Toggle Squash ───────────────────────────────────────────── */
interface SquashToggleProps {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
}

export function SquashToggle({
  checked,
  onChange,
  label,
  disabled = false,
}: SquashToggleProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:ring-2 focus-visible:ring-[#087F70] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
        checked
          ? 'bg-[#087F70] dark:bg-[#20A889]'
          : 'bg-[#D1DBD6] dark:bg-[#344139]'
      }`}
    >
      <motion.span
        layout
        animate={
          prefersReducedMotion
            ? { x: checked ? 20 : 0 }
            : {
                x: checked ? 20 : 0,
                scaleX: [1, 1.24, 1],
                scaleY: [1, 0.84, 1],
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.08 }
            : { type: 'spring', stiffness: 460, damping: 28 }
        }
        className="block h-5 w-5 rounded-full bg-white shadow-xs dark:bg-[#111815]"
      />
    </button>
  )
}

/* ── 2. Button to Progress Morph ────────────────────────────────── */
interface ProgressMorphButtonProps {
  loading: boolean
  disabled?: boolean
  children: ReactNode
  loadingLabel?: string
  type?: 'button' | 'submit'
  onClick?: () => void
  className?: string
}

export function ProgressMorphButton({
  loading,
  disabled = false,
  children,
  loadingLabel = 'Saving…',
  type = 'submit',
  onClick,
  className = '',
}: ProgressMorphButtonProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.button
      layout={!prefersReducedMotion}
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#087F70] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#20A889] dark:text-[#111815] dark:hover:bg-[#1b9377] ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.span
            key="loading"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-1.5"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>{loadingLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-1.5"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

/* ── 3. Hold to Confirm ─────────────────────────────────────────── */
interface HoldToConfirmButtonProps {
  onConfirm: () => void
  durationMs?: number
  label?: string
  holdingLabel?: string
  className?: string
}

export function HoldToConfirmButton({
  onConfirm,
  durationMs = 1100,
  label = 'Hold to Reset',
  holdingLabel = 'Keep holding…',
  className = '',
}: HoldToConfirmButtonProps) {
  const prefersReducedMotion = useReducedMotion()
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number>(0)
  const firedRef = useRef(false)

  const stopHold = () => {
    setHolding(false)
    setProgress(0)
    firedRef.current = false
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const startHold = () => {
    if (prefersReducedMotion) {
      onConfirm()
      return
    }
    firedRef.current = false
    setHolding(true)
    startRef.current = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startRef.current
      const pct = Math.min(1, elapsed / durationMs)
      setProgress(pct)
      if (pct >= 1) {
        if (!firedRef.current) {
          firedRef.current = true
          stopHold()
          onConfirm()
        }
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault()
          startHold()
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          stopHold()
        }
      }}
      className={`relative overflow-hidden rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white select-none transition-colors hover:bg-rose-700 ${className}`}
    >
      <span
        aria-hidden="true"
        style={{ transform: `scaleX(${progress})` }}
        className="pointer-events-none absolute inset-0 origin-left bg-rose-900/55 transition-none"
      />
      <span className="relative z-10">
        {holding ? holdingLabel : label}
      </span>
    </button>
  )
}
