import { motion, useReducedMotion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { NumberOdometer } from './NumberOdometer'

interface TactileStepperProps {
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  decreaseLabel?: string
  increaseLabel?: string
  compact?: boolean
}

export function TactileStepper({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  suffix = '',
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  compact = false,
}: TactileStepperProps) {
  const prefersReducedMotion = useReducedMotion()
  const canDec = value - step >= min
  const canInc = value + step <= max

  return (
    <div
      className={`inline-flex items-center rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] dark:border-[#344139] dark:bg-[#111815] ${
        compact ? 'gap-1 p-0.5' : 'gap-2 p-1'
      }`}
    >
      <motion.button
        type="button"
        disabled={!canDec}
        aria-label={decreaseLabel}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.86 }}
        transition={{ type: 'spring', stiffness: 500, damping: 24 }}
        onClick={() => onChange(Math.max(min, value - step))}
        className={`inline-flex cursor-pointer items-center justify-center rounded-lg bg-white text-[#171B1A] shadow-2xs transition-colors hover:border-[#087F70] hover:text-[#087F70] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:text-[#20A889] ${
          compact ? 'h-6 w-6' : 'h-8 w-8'
        }`}
      >
        <Minus className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      </motion.button>

      <span
        className={`text-center font-semibold tabular-nums text-[#171B1A] dark:text-[#F1F5F2] ${
          compact ? 'min-w-[42px] text-xs' : 'min-w-[56px] text-sm'
        }`}
      >
        <NumberOdometer value={value} suffix={suffix} />
      </span>

      <motion.button
        type="button"
        disabled={!canInc}
        aria-label={increaseLabel}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.86 }}
        transition={{ type: 'spring', stiffness: 500, damping: 24 }}
        onClick={() => onChange(Math.min(max, value + step))}
        className={`inline-flex cursor-pointer items-center justify-center rounded-lg bg-white text-[#171B1A] shadow-2xs transition-colors hover:border-[#087F70] hover:text-[#087F70] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:text-[#20A889] ${
          compact ? 'h-6 w-6' : 'h-8 w-8'
        }`}
      >
        <Plus className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      </motion.button>
    </div>
  )
}
