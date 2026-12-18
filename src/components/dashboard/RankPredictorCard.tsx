import { useState } from 'react'
import { Trophy } from 'lucide-react'
import { estimateNeetRank } from '../../services/neetRank'

export function RankPredictorCard() {
  const [score, setScore] = useState(625)
  const estimate = estimateNeetRank(score)

  return (
    <div className="mb-6 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-emerald-50 p-4 shadow-sm dark:border-indigo-900/50 dark:from-indigo-950/30 dark:via-[#0d152a] dark:to-emerald-950/20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
            <Trophy className="h-3.5 w-3.5" /> NEET Rank Predictor (720 Marks)
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {estimate.rankBand} · <span className="text-emerald-600 dark:text-emerald-400">{estimate.percentile}</span>
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">{estimate.seatOutlook}</p>
          <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
            Probable Colleges:{' '}
            {score >= 685
              ? 'AIIMS Delhi, VMMC, MAMC, JIPMER'
              : score >= 640
                ? 'KGMU Lucknow, BHU, Seth GS, Top State GMCs'
                : score >= 590
                  ? 'State Quota GMCs, ESIC Medical Colleges'
                  : 'Private / Deemed / State Mop-up Rounds'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={720}
            step={5}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            aria-label="Expected NEET Score"
            className="w-36 accent-indigo-600"
          />
          <span className="w-16 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-center text-xs font-extrabold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            {score}/720
          </span>
        </div>
      </div>
    </div>
  )
}
