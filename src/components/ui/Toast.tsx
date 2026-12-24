import { useEffect, useState } from 'react'
import { CheckCircle2, Info, X } from 'lucide-react'

export interface ToastItem {
  id: number
  message: string
  type?: 'success' | 'info'
}

let listeners: Array<(t: ToastItem) => void> = []

export function showToast(message: string, type: 'success' | 'info' = 'success') {
  const item: ToastItem = { id: Date.now(), message, type }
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

  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2 sm:bottom-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex items-center gap-2 rounded-xl border border-[#087F70]/40 bg-[#171B1A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg dark:bg-[#087F70]"
        >
          {t.type === 'info' ? (
            <Info className="h-3.5 w-3.5 text-[#F28C28]" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 text-[#D9F0E8] dark:text-white" aria-hidden="true" />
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
        </div>
      ))}
    </div>
  )
}
