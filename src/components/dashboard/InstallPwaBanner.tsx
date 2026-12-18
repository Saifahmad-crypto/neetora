import { useEffect, useState } from 'react'
import { Download, RefreshCw, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallPwaBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [updateWaiting, setUpdateWaiting] = useState<ServiceWorker | null>(null)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (!reg) return
        if (reg.waiting) setUpdateWaiting(reg.waiting)
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing
          if (!nw) return
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateWaiting(nw)
            }
          })
        })
      }).catch(() => {})
    }

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
  }

  const handleUpdate = () => {
    updateWaiting?.postMessage({ type: 'SKIP_WAITING' })
    window.location.reload()
  }

  if (updateWaiting) {
    return (
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-900 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-200">
        <span>New Neetoraa update available!</span>
        <button
          type="button"
          onClick={handleUpdate}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Update Now
        </button>
      </div>
    )
  }

  if (!deferredPrompt || dismissed) return null

  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-semibold text-teal-900 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-200">
      <span>Install Neetoraa App for faster offline-ready NEET prep!</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleInstall}
          className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1 text-xs font-bold text-white hover:bg-teal-700"
        >
          <Download className="h-3.5 w-3.5" /> Install App
        </button>
        <button type="button" onClick={() => setDismissed(true)} aria-label="Dismiss install banner">
          <X className="h-4 w-4 text-teal-700 dark:text-teal-300" />
        </button>
      </div>
    </div>
  )
}
