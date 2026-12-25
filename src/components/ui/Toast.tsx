import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, Info, X } from 'lucide-react'

export interface ToastAction {
  label: string
  onClick: () => void
}

export type ToastType = 'success' | 'info' | 'error'

export interface ToastItem {
  id: number
  message: string
  type: ToastType
  durationMs: number
  remainingMs: number
  count: number
  persistent: boolean
  action?: ToastAction
}

let listeners: Array<(t: Omit<ToastItem, 'id' | 'count' | 'remainingMs'>) => void> = []

export function showToast(
  message: string,
  type: ToastType = 'success',
  options?: { durationMs?: number; action?: ToastAction },
) {
  const computedDuration =
    options?.durationMs ??
    (options?.action
      ? 4500
      : Math.min(7000, Math.max(2800, message.length * 65)))

  listeners.forEach((fn) =>
    fn({
      message,
      type,
      durationMs: computedDuration,
      persistent: type === 'error',
      action: options?.action,
    }),
  )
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
  const [hovered, setHovered] = useState(false)
  const hoveredRef = useRef(false)
  hoveredRef.current = hovered

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // Rule 4: Repeats get a count instead of duplicate stacking
  useEffect(() => {
    const handler = (incoming: Omit<ToastItem, 'id' | 'count' | 'remainingMs'>) => {
      setToasts((prev) => {
        const existingIdx = prev.findIndex(
          (x) =>
            x.message === incoming.message &&
            x.type === incoming.type &&
            !x.action &&
            !incoming.action,
        )
        if (existingIdx !== -1) {
          const next = [...prev]
          const existing = next[existingIdx]
          next[existingIdx] = {
            ...existing,
            count: existing.count + 1,
            remainingMs: incoming.durationMs,
            durationMs: incoming.durationMs,
          }
          return next
        }
        const item: ToastItem = {
          ...incoming,
          id: Date.now() + Math.random(),
          count: 1,
          remainingMs: incoming.durationMs,
        }
        return [...prev.slice(-3), item]
      })
    }
    listeners.push(handler)
    return () => {
      listeners = listeners.filter((fn) => fn !== handler)
    }
  }, [])

  // Rule 1 & Rule 5: Hover pauses timers; error toasts stay until closed
  useEffect(() => {
    if (toasts.length === 0) return
    const interval = window.setInterval(() => {
      if (hoveredRef.current) return
      setToasts((prev) =>
        prev
          .map((t) =>
            t.persistent ? t : { ...t, remainingMs: t.remainingMs - 200 },
          )
          .filter((t) => t.persistent || t.remainingMs > 0),
      )
    }, 200)
    return () => window.clearInterval(interval)
  }, [toasts.length])

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center sm:bottom-6"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t, idx) => {
          const isError = t.type === 'error'
          const stackOffset = toasts.length - 1 - idx
          const compactMargin =
            !hovered && toasts.length > 1 && idx > 0 ? -28 : idx > 0 ? 8 : 0

          return (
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
              animate={{
                opacity: hovered || stackOffset === 0 ? 1 : Math.max(0.7, 1 - stackOffset * 0.14),
                y: 0,
                scale: hovered || stackOffset === 0 ? 1 : Math.max(0.92, 1 - stackOffset * 0.04),
                marginTop: compactMargin,
              }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.94 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: idx + 1 }}
              role={isError ? 'alert' : 'status'}
              aria-live={isError ? 'assertive' : 'polite'}
              className={`pointer-events-auto flex cursor-grab items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold text-white shadow-lg active:cursor-grabbing ${
                isError
                  ? 'border-[#EF7777]/60 bg-[#2A1618] dark:border-[#EF7777]/60 dark:bg-[#2A1618]'
                  : 'border-[#087F70]/40 bg-[#171B1A] dark:border-[#344139] dark:bg-[#19221E]'
              }`}
            >
              {isError ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#EF7777]" aria-hidden="true" />
              ) : t.type === 'info' ? (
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

              {t.count > 1 && (
                <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">
                  ×{t.count}
                </span>
              )}

              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action?.onClick()
                    dismiss(t.id)
                  }}
                  className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-2 py-0.5 text-[11px] font-bold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
                >
                  <UndoCountdownRing durationMs={t.durationMs} />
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
          )
        })}
      </AnimatePresence>
    </div>
  )
}
