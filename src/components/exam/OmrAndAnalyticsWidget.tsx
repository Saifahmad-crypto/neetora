import { useState } from 'react'
import { BarChart3, CheckCircle2, Timer } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const MOCK_TREND = [
  { label: 'Mock 1', score: 495 },
  { label: 'Mock 2', score: 520 },
  { label: 'Mock 3', score: 548 },
  { label: 'Mock 4', score: 575 },
  { label: 'Mock 5', score: 610 },
]

export function OmrAndAnalyticsWidget() {
  const navigate = useNavigate()
  const [omr, setOmr] = useState<Record<number, string>>({})

  return (
    <div className="space-y-4">
      {/* OMR Bubble Sheet View */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">OMR Bubble Sheet Practice</h3>
          </div>
          <button
            type="button"
            onClick={() => setOmr({})}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            Clear OMR
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
          {Array.from({ length: 10 }, (_, idx) => {
            const qNum = idx + 1
            return (
              <div
                key={qNum}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-2.5 py-1.5 dark:border-slate-800"
              >
                <span className="font-mono font-bold text-slate-500">
                  Q{qNum}
                </span>
                <div className="flex gap-1">
                  {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setOmr((p) => ({ ...p, [qNum]: opt }))}
                      className={`h-5 w-5 rounded-full text-[10px] font-bold transition ${
                        omr[qNum] === opt
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Score Improvement Graph + 20-Min Power Sprint */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Score Improvement (Last 5 Mocks)</h3>
          </div>
          <button
            type="button"
            onClick={() => navigate('/ncert-practice?mode=sprint')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Timer className="h-3.5 w-3.5" />
            <span>20-Min Power Sprint</span>
          </button>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2 h-28">
          {MOCK_TREND.map((m) => (
            <div key={m.label} className="flex flex-1 flex-col items-center gap-1">
              <span className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                {m.score}
              </span>
              <div
                className="w-full max-w-[36px] rounded-t-lg bg-emerald-500 transition-all"
                style={{ height: `${Math.round((m.score / 720) * 80)}px` }}
              />
              <span className="text-[10px] text-slate-500">{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
