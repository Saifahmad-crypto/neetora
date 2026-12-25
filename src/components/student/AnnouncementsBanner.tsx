import { useEffect, useState } from 'react'
import { AlertCircle, Bell, ClipboardCheck, X } from 'lucide-react'
import { fetchAnnouncements, type AnnouncementRow } from '../../services/adminService'
import { isSupabaseConfigured } from '../../lib/supabase'

const DISMISSED_KEY = 'neetora_dismissed_announcements_v1'

function loadDismissed(): string[] {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

export function AnnouncementsBanner() {
  const [items, setItems] = useState<AnnouncementRow[]>([])
  const [dismissed, setDismissed] = useState<string[]>(loadDismissed)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    fetchAnnouncements(false)
      .then((rows) => {
        if (active) setItems(rows)
      })
      .catch(() => {
        // Silently ignore if announcements table is not created yet
      })
    return () => {
      active = false
    }
  }, [])

  const visible = items.filter((a) => !dismissed.includes(a.id)).slice(0, 2)
  if (visible.length === 0) return null

  const dismiss = (id: string) => {
    const next = [...dismissed, id].slice(-30)
    setDismissed(next)
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  return (
    <div className="mb-4 space-y-2">
      {visible.map((a) => {
        const isUrgent = a.type === 'urgent'
        const isExam = a.type === 'exam'
        return (
          <div
            key={a.id}
            role="status"
            className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${
              isUrgent
                ? 'border-red-300/70 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200'
                : isExam
                  ? 'border-[#F28C28]/40 bg-[#F28C28]/10 text-[#171B1A] dark:border-[#F0A34A]/40 dark:bg-[#F0A34A]/10 dark:text-[#F1F5F2]'
                  : 'border-[#087F70]/25 bg-[#D9F0E8]/60 text-[#171B1A] dark:border-[#20A889]/30 dark:bg-[#173D33]/60 dark:text-[#F1F5F2]'
            }`}
          >
            <div className="flex min-w-0 items-start gap-2.5">
              {isUrgent ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              ) : isExam ? (
                <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F28C28]" />
              ) : (
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#087F70] dark:text-[#20A889]" />
              )}
              <div className="min-w-0">
                <p className="font-bold">{a.title}</p>
                <p className="mt-0.5 opacity-90">{a.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismiss(a.id)}
              aria-label={`Dismiss ${a.title}`}
              className="shrink-0 cursor-pointer rounded-lg p-1 opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
