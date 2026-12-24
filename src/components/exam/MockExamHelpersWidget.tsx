import { useState } from 'react'
import { Calculator, ShieldCheck } from 'lucide-react'
import { showToast } from '../ui/Toast'

const LOG_VALUES = [
  { k: 'logâ‚â‚€(2)', v: '0.3010' },
  { k: 'logâ‚â‚€(3)', v: '0.4771' },
  { k: 'logâ‚â‚€(5)', v: '0.6990' },
  { k: 'logâ‚â‚€(7)', v: '0.8451' },
  { k: 'ln(2)', v: '0.693' },
  { k: 'R (J/molÂ·K)', v: '8.314' },
]

export function MockExamHelpersWidget() {
  const [negMode, setNegMode] = useState<'-1' | '0'>('-1')
  const [showLog, setShowLog] = useState(false)

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">
              Marking Scheme &amp; Chemistry Log Table
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowLog((s) => !s)}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>{showLog ? 'Hide Log Table' : 'Log / Constants'}</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500">Practice Marking:</span>
          {(['-1', '0'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setNegMode(m)
                showToast(
                  m === '-1'
                    ? 'NEET Pattern (+4 / -1) active'
                    : 'No-Negative Practice (+4 / 0) active',
                )
              }}
              className={`rounded-xl px-3 py-1 font-semibold ${
                negMode === m
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {m === '-1' ? '+4 / -1 (NEET)' : '+4 / 0 (No Negative)'}
            </button>
          ))}
        </div>

        {showLog && (
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3 dark:bg-[#19221E]">
            {LOG_VALUES.map((item) => (
              <div key={item.k} className="flex justify-between gap-2">
                <span className="text-slate-500">{item.k}</span>
                <span className="font-mono font-bold">{item.v}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section-Wise Score Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <h3 className="text-sm font-bold">Section-Wise Score Breakdown</h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
          {[
            { sub: 'Physics', score: '142 / 180' },
            { sub: 'Chemistry', score: '155 / 180' },
            { sub: 'Botany', score: '164 / 180' },
            { sub: 'Zoology', score: '168 / 180' },
          ].map((s) => (
            <div
              key={s.sub}
              className="rounded-xl bg-slate-50 p-3 text-center dark:bg-[#19221E]"
            >
              <p className="text-slate-500">{s.sub}</p>
              <p className="mt-1 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {s.score}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
