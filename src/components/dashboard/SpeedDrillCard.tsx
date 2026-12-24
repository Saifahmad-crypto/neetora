import { useEffect, useState } from 'react'
import { Zap } from 'lucide-react'
import { PHYHACK_CHAPTERS } from '../../data/phyhack/phyhackData'
import { CHEMHACK_CHAPTERS } from '../../data/chemhack/chemhackData'

interface DrillQ {
  id: string
  question: string
  options: readonly string[]
  answerIndex: number
}

function buildDrillPool(): DrillQ[] {
  const pool: DrillQ[] = [
    ...PHYHACK_CHAPTERS.flatMap((c) => c.items),
    ...CHEMHACK_CHAPTERS.flatMap((c) => c.items),
  ]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool
}

export function SpeedDrillCard() {
  const [active, setActive] = useState(false)
  const [pool, setPool] = useState<DrillQ[]>([])
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(60)
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('neetora_speed_best') ?? '0')
    } catch {
      return 0
    }
  })

  useEffect(() => {
    if (!active || secondsLeft <= 0) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setActive(false)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(t)
  }, [active, secondsLeft])

  const start = () => {
    setPool(buildDrillPool())
    setIdx(0)
    setScore(0)
    setSecondsLeft(60)
    setActive(true)
  }

  const pick = (optIdx: number) => {
    const q = pool[idx]
    if (!q) return
    const nextScore = optIdx === q.answerIndex ? score + 1 : score
    setScore(nextScore)
    if (nextScore > best) {
      setBest(nextScore)
      try {
        localStorage.setItem('neetora_speed_best', String(nextScore))
      } catch {
        // ignore
      }
    }
    setIdx((i) => (i + 1) % pool.length)
  }

  if (!active && pool.length === 0) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/20">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
            <Zap className="h-4 w-4 text-amber-600" /> 1-Minute Rapid-Fire Speed Drill
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Solve as many MCQs as possible in 60 seconds! Best Score: {best}
          </p>
        </div>
        <button
          type="button"
          onClick={start}
          className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
        >
          Start 60s Drill
        </button>
      </div>
    )
  }

  if (!active && secondsLeft === 0) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/30">
        <div>
          <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
            Time’s Up! You scored {score} correct in 60s (Best: {best})
          </p>
        </div>
        <button
          type="button"
          onClick={start}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
        >
          Play Again
        </button>
      </div>
    )
  }

  const q = pool[idx]
  if (!q) return null

  return (
    <div className="mb-6 space-y-3 rounded-2xl border border-amber-300 bg-white p-4 shadow-sm dark:border-amber-800 dark:bg-[#19221E]">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-amber-700 dark:text-amber-300">⚡ Score: {score}</span>
        <span className="rounded-lg bg-rose-500/10 px-2.5 py-1 text-rose-700 dark:text-rose-300">
          {secondsLeft}s left
        </span>
      </div>
      <p className="text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">{q.question}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((opt, optIdx) => (
          <button
            key={optIdx}
            type="button"
            onClick={() => pick(optIdx)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm font-medium text-slate-900 hover:border-amber-400 hover:bg-amber-50 active:scale-[0.99] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100"
          >
            ({optIdx + 1}) {opt}
          </button>
        ))}
      </div>
    </div>
  )
}
