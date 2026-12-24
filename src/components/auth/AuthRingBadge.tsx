import { motion, useReducedMotion } from 'framer-motion'
import { Fingerprint } from 'lucide-react'

interface AuthRingBadgeProps {
  /** Progress from 0 to 1 */
  progress: number
  /** When true, morphs icon into an animated checkmark draw */
  completed?: boolean
}

export function AuthRingBadge({ progress, completed = false }: AuthRingBadgeProps) {
  const prefersReducedMotion = useReducedMotion()
  const clamped = Math.max(0, Math.min(1, completed ? 1 : progress))
  const size = 68
  const strokeWidth = 3
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - clamped)

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#F8FAF8] shadow-[inset_0_2px_6px_rgba(0,0,0,0.06),0_6px_16px_-6px_rgba(8,127,112,0.22)] dark:bg-[#222D27] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.4),0_8px_20px_-6px_rgba(0,0,0,0.5)]"
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#E3E9E5] dark:text-[#344139]"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset: dashOffset }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 220, damping: 26 }
          }
          className="text-[#087F70] dark:text-[#20A889]"
        />
      </svg>

      {completed ? (
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative z-10 text-[#087F70] dark:text-[#20A889]"
        >
          <motion.path
            d="M5 13l4 4L19 7"
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </svg>
      ) : (
        <Fingerprint className="relative z-10 h-7 w-7 text-[#087F70] dark:text-[#20A889]" />
      )}
    </div>
  )
}
