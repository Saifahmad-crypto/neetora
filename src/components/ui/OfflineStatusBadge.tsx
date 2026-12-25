import { useEffect, useState } from 'react'
import { RefreshCw, Wifi, WifiOff } from 'lucide-react'

export function OfflineStatusBadge() {
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )
  const [reconnected, setReconnected] = useState(false)

  useEffect(() => {
    let timer: number | undefined
    const onOffline = () => {
      setReconnected(false)
      setOffline(true)
    }
    const onOnline = () => {
      setOffline(false)
      setReconnected(true)
      timer = window.setTimeout(() => setReconnected(false), 3000)
    }
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      if (timer) window.clearTimeout(timer)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  if (!offline && !reconnected) return null

  if (reconnected) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed right-3 bottom-20 z-50 flex items-center gap-2 rounded-full border border-emerald-500/40 bg-[#087F70] px-3.5 py-2 text-[11px] font-semibold text-white shadow-lg sm:bottom-4"
      >
        <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back online — syncing works again</span>
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-3 bottom-20 z-50 flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-full border border-[#F28C28]/40 bg-[#171B1A] px-3.5 py-2 text-[11px] font-semibold text-white shadow-lg sm:bottom-4 dark:bg-[#222D27]"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#F28C28]" aria-hidden="true" />
      <span className="truncate">
        You&apos;re offline · Showing saved data (BioHack &amp; Notes still work)
      </span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/25"
      >
        <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
        <span>Retry</span>
      </button>
    </div>
  )
}
