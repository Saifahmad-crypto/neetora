import { useState } from 'react'
import { CircleDot, RotateCcw } from 'lucide-react'

export function DigitalOmrCard() {
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(45)
  const [bubbles, setBubbles] = useState<Record<number, number>>({})

  if (!open) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d152a]">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
            <CircleDot className="h-4 w-4 text-teal-600" /> Digital OMR Bubble Sheet
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Solving from an offline book or PDF? Mark your 1/2/3/4 bubbles here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
        >
          Open OMR Sheet
        </button>
      </div>
    )
  }

  return (
    <div className="mb-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d152a]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          Digital OMR ({Object.keys(bubbles).length}/{count} marked)
        </span>
        <div className="flex items-center gap-2">
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            aria-label="OMR Question Count"
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value={45}>45 Qs</option>
            <option value={90}>90 Qs</option>
            <option value={180}>180 Qs</option>
          </select>
          <button
            type="button"
            onClick={() => setBubbles({})}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            <RotateCcw className="h-3 w-3" /> Clear
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            Close
          </button>
        </div>
      </div>
      <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-5">
        {Array.from({ length: count }, (_, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-lg border border-slate-100 px-2.5 py-1.5 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{idx + 1}.</span>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setBubbles((p) => ({ ...p, [idx]: opt }))}
                  className={`h-6 w-6 rounded-full border text-[11px] font-bold transition ${
                    bubbles[idx] === opt
                      ? 'border-teal-600 bg-teal-600 text-white'
                      : 'border-slate-300 text-slate-600 hover:border-teal-400 dark:border-slate-600 dark:text-slate-300'
                  }`}
                >
                  {opt + 1}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
