import { useState } from 'react'
import { Flame, Gauge, Target } from 'lucide-react'

function estimateRankRange(score: number): string {
  if (score >= 700) return 'AIR 1 – 250'
  if (score >= 670) return 'AIR 250 – 2,500'
  if (score >= 640) return 'AIR 2,500 – 8,000'
  if (score >= 600) return 'AIR 8,000 – 25,000'
  if (score >= 550) return 'AIR 25,000 – 65,000'
  if (score >= 480) return 'AIR 65,000 – 1,50,000'
  return 'AIR 1,50,000+'
}

export function SubjectAccuracyAndRankWidget() {
  const [rankScore, setRankScore] = useState(615)

  const subjects = [
    { name: 'Biology', acc: 91, avgSec: 28 },
    { name: 'Chemistry', acc: 82, avgSec: 44 },
    { name: 'Physics', acc: 76, avgSec: 62 },
  ]

  return (
    <div className="space-y-4">
      {/* Subject Accuracy & Time Average + Daily Goal Streak */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">
              Subject Accuracy &amp; Avg Time/Q
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
            <Flame className="h-3.5 w-3.5" />
            <span>5-Day Goal Streak</span>
          </span>
        </div>

        <div className="mt-3 space-y-2.5 text-xs">
          {subjects.map((s) => (
            <div key={s.name}>
              <div className="flex justify-between font-semibold">
                <span>{s.name}</span>
                <span>
                  {s.acc}% · {s.avgSec}s/Q
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${s.acc}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NEET Rank Range Estimator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">NEET Rank Range Estimator</h3>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
          <input
            type="range"
            min={300}
            max={720}
            step={5}
            value={rankScore}
            onChange={(e) => setRankScore(Number(e.target.value))}
            className="flex-1 accent-emerald-600"
          />
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {rankScore} / 720
          </span>
        </div>
        <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
          Estimated Rank: {estimateRankRange(rankScore)}
        </p>
      </div>
    </div>
  )
}
