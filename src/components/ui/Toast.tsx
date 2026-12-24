import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Info, X } from 'lucide-react'

export interface ToastItem {
  id: number
  message: string
  type?: 'success' | 'info'
}

let listeners: Array<(t: ToastItem) => void> = []

export function showToast(message: string, type: 'success' | 'info' = 'success') {
  const item: ToastItem = { id: Date.now() + Math.random(), message, type }
  listeners.forEach((fn) => fn(item))
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    const handler = (t: ToastItem) => {
      setToasts((prev) => [...prev.slice(-2), t])
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id))
      }, 2800)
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
            layout
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center gap-2 rounded-xl border border-[#087F70]/40 bg-[#171B1A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg dark:border-[#344139] dark:bg-[#19221E]"
          >
            {t.type === 'info' ? (
              <Info className="h-3.5 w-3.5 text-[#F28C28]" aria-hidden="true" />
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
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() =>
                setToasts((prev) => prev.filter((x) => x.id !== t.id))
              }
              className="ml-1 rounded p-0.5 opacity-80 hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
