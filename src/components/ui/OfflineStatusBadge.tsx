import { useEffect, useState } from 'react'
import { WifiOff } from 'lucide-react'

export function OfflineStatusBadge() {
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )

  useEffect(() => {
    const onOffline = () => setOffline(true)
    const onOnline = () => setOffline(false)
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  if (!offline) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-3 bottom-20 z-50 flex items-center gap-2 rounded-full border border-[#F28C28]/40 bg-[#171B1A] px-3.5 py-2 text-[11px] font-semibold text-white shadow-lg sm:bottom-4 dark:bg-[#222D27]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#F28C28]" aria-hidden="true" />
      <span>Offline Mode — Mistake Notebook, BioHack &amp; saved notes work offline</span>
    </div>
  )
}
