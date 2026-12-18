import { useState } from 'react'
import { Check, Share2 } from 'lucide-react'

interface ShareScorecardButtonProps {
  title: string
  correct: number
  attempted: number
  total: number
}

export function ShareScorecardButton({
  title,
  correct,
  attempted,
  total,
}: ShareScorecardButtonProps) {
  const [copied, setCopied] = useState(false)
  if (attempted === 0) return null

  const accuracy = Math.round((correct / attempted) * 100)
  const text = `🎯 Neetoraa Challenge!\n📘 ${title}\n✅ I scored ${correct}/${attempted} (${accuracy}% · ${total} Qs). Can you beat my score?\n${window.location.origin}`

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Neetoraa Scorecard', text })
        return
      }
    } catch {
      // fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? 'Copied!' : 'Share Score'}
    </button>
  )
}
