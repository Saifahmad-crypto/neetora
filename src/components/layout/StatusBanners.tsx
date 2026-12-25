import { useEffect, useState } from 'react'
import { Megaphone, WifiOff, X } from 'lucide-react'

const ANNOUNCEMENT_KEY = 'neetora_global_announcement'

export function StatusBanners() {
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )
  const [announcement, setAnnouncement] = useState<string>(() => {
    try {
      return localStorage.getItem(ANNOUNCEMENT_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const onOnline = () => setOffline(false)
    const onOffline = () => setOffline(true)
    const onUpdate = () => {
      try {
        setAnnouncement(localStorage.getItem(ANNOUNCEMENT_KEY) ?? '')
        setDismissed(false)
      } catch {
        // ignore
      }
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('neetora-announcement-updated', onUpdate)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('neetora-announcement-updated', onUpdate)
    }
  }, [])

  return (
    <>
      {offline && (
        <div className="flex items-center justify-center gap-2 bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Offline Mode — BioHack &amp; saved notes are available</span>
        </div>
      )}
      {announcement && !dismissed && (
        <div className="flex items-center justify-between gap-2 bg-emerald-700 px-4 py-1.5 text-xs font-medium text-white">
          <div className="flex items-center gap-2">
            <Megaphone className="h-3.5 w-3.5 shrink-0" />
            <span>{announcement}</span>
          </div>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            className="rounded p-0.5 hover:bg-white/20 dark:hover:bg-[#222D27]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  )
}
