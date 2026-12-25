import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Info, X } from 'lucide-react'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastItem {
  id: number
  message: string
  type?: 'success' | 'info'
  durationMs?: number
  action?: ToastAction
}

let listeners: Array<(t: ToastItem) => void> = []

export function showToast(
  message: string,
  type: 'success' | 'info' = 'success',
  options?: { durationMs?: number; action?: ToastAction },
) {
  const item: ToastItem = {
    id: Date.now() + Math.random(),
    message,
    type,
    durationMs: options?.durationMs ?? (options?.action ? 4500 : 2800),
    action: options?.action,
  }
  listeners.forEach((fn) => fn(item))
}

function UndoCountdownRing({ durationMs }: { durationMs: number }) {
  const prefersReducedMotion = useReducedMotion()
  const r = 6
  const c = 2 * Math.PI * r

  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="-rotate-90" aria-hidden="true">
      <circle cx="8" cy="8" r={r} fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.25" />
      <motion.circle
        cx="8"
        cy="8"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: 0 }}
        animate={prefersReducedMotion ? undefined : { strokeDashoffset: c }}
        transition={{ duration: durationMs / 1000, ease: 'linear' }}
      />
    </svg>
  )
}

export function ToastContainer() {
  const prefersReducedMotion = useReducedMotion()
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = (id: number) => {
    setToasts((prev) => prev.filter((x) => x.id !== id))
  }

  useEffect(() => {
    const handler = (t: ToastItem) => {
      setToasts((prev) => [...prev.slice(-2), t])
      window.setTimeout(() => {
        dismiss(t.id)
      }, t.durationMs ?? 2800)
    }
    listeners.push(handler)
    return () => {
      listeners = listeners.filter((fn) => fn !== handler)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2 sm:bottom-6">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout={!prefersReducedMotion}
            drag={prefersReducedMotion ? false : 'x'}
            dragConstraints={{ left: -120, right: 160 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 65 || Math.abs(info.velocity.x) > 350) {
                dismiss(t.id)
              }
            }}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex cursor-grab items-center gap-2 rounded-xl border border-[#087F70]/40 bg-[#171B1A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg active:cursor-grabbing dark:border-[#344139] dark:bg-[#19221E]"
          >
            {t.type === 'info' ? (
              <Info className="h-3.5 w-3.5 shrink-0 text-[#F28C28]" aria-hidden="true" />
            ) : (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4 shrink-0 text-[#42B883]"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
                <path
                  d="M4.5 8.2L7 10.6L11.5 5.6"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-check-draw"
                />
              </svg>
            )}
            <span>{t.message}</span>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action?.onClick()
                  dismiss(t.id)
                }}
                className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-2 py-0.5 text-[11px] font-bold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
              >
                <UndoCountdownRing durationMs={t.durationMs ?? 4500} />
                <span>{t.action.label}</span>
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismiss(t.id)}
              className="ml-1 cursor-pointer rounded p-0.5 opacity-80 hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
