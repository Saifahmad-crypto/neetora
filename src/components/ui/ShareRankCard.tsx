import { Copy, Share2, Trophy } from 'lucide-react'
import { showToast } from './Toast'

interface ShareRankCardProps {
  name: string
  rank: number
  score: number
  accuracy: number
}

export function ShareRankCard({ name, rank, score, accuracy }: ShareRankCardProps) {
  const shareText = `🏆 NEETORA Rank #${rank} | ${name}\n📊 Best Score: ${score}/720 · 🎯 Accuracy: ${accuracy}%\nPrepare smarter on NEETORA!`

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d152a]">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
          <Trophy className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">
            Share Your Rank Card
          </p>
          <p className="text-[11px] text-slate-500">
            Rank #{rank} · {score}/720 · {accuracy}% accuracy
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(shareText)
            showToast('Rank card copied for WhatsApp/Instagram!')
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>Copy</span>
        </button>
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <button
            type="button"
            onClick={() => {
              navigator.share({ title: 'NEETORA Rank', text: shareText }).catch(() => {})
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </button>
        )}
      </div>
    </div>
  )
}
