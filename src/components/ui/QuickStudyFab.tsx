import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookMarked, Bot, Menu, X, Zap } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const FAB_ACTIONS = [
  {
    id: 'sprint',
    label: '5-Min PYQ Sprint',
    to: '/ncert-practice?mode=sprint',
    icon: Zap,
  },
  {
    id: 'tutor',
    label: 'Ask AI Tutor',
    to: '/ai-tutor',
    icon: Bot,
  },
  {
    id: 'notes',
    label: 'Notes & Formulas',
    to: '/notes-bank',
    icon: BookMarked,
  },
] as const

export function QuickStudyFab() {
  const prefersReducedMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const filterId = useId().replace(/:/g, '')

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div
      ref={containerRef}
      className="fixed bottom-20 left-4 z-40 flex flex-col items-center lg:right-20 lg:bottom-6 lg:left-auto"
    >
      {/* Hidden SVG Gooey Filter for liquid droplet cohesion */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id={`goo-${filterId}`}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Stacked Action Buttons */}
      <AnimatePresence>
        {open && (
          <div
            role="menu"
            aria-label="Quick study actions"
            className="mb-3 flex flex-col items-center gap-2.5"
          >
            {FAB_ACTIONS.map((action, idx) => {
              const Icon = action.icon
              const reverseIdx = FAB_ACTIONS.length - 1 - idx
              return (
                <motion.button
                  key={action.id}
                  type="button"
                  role="menuitem"
                  title={action.label}
                  aria-label={action.label}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 18, scale: 0.6 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: 0, y: 14, scale: 0.6 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.08 }
                      : {
                          type: 'spring',
                          stiffness: 420,
                          damping: 24,
                          delay: reverseIdx * 0.045,
                        }
                  }
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  onClick={() => {
                    setOpen(false)
                    navigate(action.to)
                  }}
                  className="group relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E3E9E5] bg-white text-[#171B1A] shadow-[0_8px_20px_-6px_rgba(8,127,112,0.28)] transition-colors hover:border-[#087F70] hover:text-[#087F70] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:border-[#20A889] dark:hover:text-[#20A889]"
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  <span className="pointer-events-none absolute left-13 hidden whitespace-nowrap rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#171B1A] shadow-sm group-hover:block lg:right-13 lg:left-auto dark:border-[#344139] dark:bg-[#222D27] dark:text-[#F1F5F2]">
                    {action.label}
                  </span>
                </motion.button>
              )
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Main Trigger Button with ambient glow & droplet stretch */}
      <motion.button
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Close quick study menu' : 'Open quick study menu'}
        onClick={() => setOpen((prev) => !prev)}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scaleY: open ? [1, 1.14, 1] : 1,
                scaleX: open ? [1, 0.92, 1] : 1,
              }
        }
        transition={{ duration: 0.28, ease: 'easeOut' }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        className={`relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-all ${
          open
            ? 'border-[#087F70] bg-[#087F70] text-white shadow-[0_0_24px_rgba(8,127,112,0.45)] dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815] dark:shadow-[0_0_24px_rgba(32,168,137,0.45)]'
            : 'border-[#E3E9E5] bg-white text-[#171B1A] shadow-[0_8px_24px_-6px_rgba(0,0,0,0.16)] hover:border-[#087F70] hover:text-[#087F70] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2] dark:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)] dark:hover:border-[#20A889] dark:hover:text-[#20A889]'
        }`}
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </motion.button>
    </div>
  )
}
