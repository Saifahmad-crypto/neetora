import { Share2, Trophy } from 'lucide-react'
import { CopyButton } from './CopyButton'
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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3E9E5] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
          <Trophy className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            Share Your Rank Card
          </p>
          <p className="text-[11px] text-[#626B67] dark:text-[#AAB7AE]">
            Rank #{rank} · {score}/720 · {accuracy}% accuracy
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <CopyButton
          text={shareText}
          label="Copy"
          copiedLabel="Copied"
          onCopied={() => showToast('Rank card copied for WhatsApp/Instagram!')}
          className="py-1.5"
        />
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <button
            type="button"
            onClick={() => {
              navigator.share({ title: 'NEETORA Rank', text: shareText }).catch(() => {})
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E9E5] px-3 py-1.5 text-xs font-semibold text-[#171B1A] dark:border-[#344139] dark:text-[#F1F5F2]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </button>
        )}
      </div>
    </div>
  )
}
