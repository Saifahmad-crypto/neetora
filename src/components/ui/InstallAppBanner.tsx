import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallAppBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!deferred || dismissed) return null

  return (
    <div className="fixed top-16 right-4 left-4 z-40 ml-auto flex max-w-sm items-center justify-between gap-3 rounded-xl border border-[#E3E9E5] bg-white p-3.5 shadow-lg sm:left-auto dark:border-slate-800 dark:bg-[#19221E]">
      <div>
        <p className="text-xs font-bold text-slate-900 dark:text-white">
          Install NEETORA App
        </p>
        <p className="text-[11px] text-slate-600 dark:text-slate-300">
          Faster access &amp; offline BioHack revision
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={async () => {
            await deferred.prompt()
            await deferred.userChoice
            setDeferred(null)
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-[#144d2b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#185432]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Install</span>
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install prompt"
          className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:hover:text-[#F1F5F2] dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
