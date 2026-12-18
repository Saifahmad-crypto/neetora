import { useEffect, useState } from 'react'
import { Eye, Pause, Play, RotateCcw, Timer } from 'lucide-react'

const DEFAULT_SECONDS = 25 * 60

export function StudyTimerPill() {
  const [seconds, setSeconds] = useState(DEFAULT_SECONDS)
  const [running, setRunning] = useState(false)
  const [sepia, setSepia] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')

  return (
    <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <Timer className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
      <span className="tabular-nums">{mins}:{secs}</span>
      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        aria-label={running ? 'Pause study timer' : 'Start study timer'}
        className="rounded-full p-0.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
      </button>
      <button
        type="button"
        onClick={() => {
          setRunning(false)
          setSeconds(DEFAULT_SECONDS)
        }}
        aria-label="Reset study timer"
        className="rounded-full p-0.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
      >
        <RotateCcw className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => {
          const next = !sepia
          setSepia(next)
          document.documentElement.style.filter = next ? 'sepia(0.22)' : ''
        }}
        aria-label="Toggle warm eye-care mode"
        title="Warm Eye-Care Mode"
        className={`rounded-full p-0.5 ${sepia ? 'bg-amber-500/20 text-amber-600' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}
      >
        <Eye className="h-3 w-3" />
      </button>
    </div>
  )
}
