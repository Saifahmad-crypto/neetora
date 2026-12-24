import { useEffect, useState } from 'react'
import { Play, RotateCcw, Sprout, Trees } from 'lucide-react'
import { showToast } from '../ui/Toast'

const FOREST_KEY = 'neetora_forest_trees_v1'

export function ForestFocusWidget() {
  const [minutes, setMinutes] = useState<15 | 25 | 50>(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [trees, setTrees] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(FOREST_KEY)
      return raw ? Number(raw) : 3
    } catch {
      return 3
    }
  })

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false)
          setTrees((t) => {
            const next = t + 1
            try {
              localStorage.setItem(FOREST_KEY, String(next))
            } catch {}
            return next
          })
          showToast('🌳 Tree planted in your Forest!')
          return minutes * 60
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, minutes])

  const total = minutes * 60
  const pct = Math.round(((total - secondsLeft) / total) * 100)
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const treeEmoji = pct >= 80 ? '🌳' : pct >= 35 ? '🌿' : '🌱'

  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-[#f2f8f4] p-4 text-center dark:border-emerald-900/50 dark:bg-[#0d1c16]">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#144d2b] dark:text-emerald-300">
          <Sprout className="h-4 w-4" />
          <span>Forest Focus</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-[#144d2b] dark:bg-emerald-950/60 dark:text-emerald-300">
          <Trees className="h-3.5 w-3.5" />
          <span>{trees} Trees</span>
        </span>
      </div>

      {/* Circular Ring + Growing Tree */}
      <div className="mx-auto my-3 flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 border-emerald-500/30 bg-white shadow-inner dark:bg-[#0a1510]">
        <span className="text-2xl transition-transform">{treeEmoji}</span>
        <span className="mt-0.5 font-mono text-sm font-bold text-[#144d2b] dark:text-emerald-200">
          {mm}:{ss}
        </span>
      </div>

      {/* Duration Pills */}
      {!running && (
        <div className="mb-4 flex justify-center gap-2 text-xs">
          {([15, 25, 50] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMinutes(m)
                setSecondsLeft(m * 60)
              }}
              className={`rounded-full px-3 py-1 font-semibold transition ${
                minutes === m
                  ? 'bg-[#144d2b] text-white'
                  : 'bg-white text-slate-600 hover:bg-emerald-50 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>
      )}

      {/* Plant / Give Up */}
      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#144d2b] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#185432]"
        >
          <Play className="h-3.5 w-3.5" />
          <span>{running ? 'Pause' : 'Plant Tree'}</span>
        </button>
        {running && (
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              setSecondsLeft(minutes * 60)
              showToast('Session reset — tree withered', 'info')
            }}
            className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-semibold text-rose-600 shadow-xs dark:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Give Up</span>
          </button>
        )}
      </div>
    </div>
  )
}
