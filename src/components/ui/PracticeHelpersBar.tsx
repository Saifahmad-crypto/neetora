import { useEffect, useState } from 'react'
import { Clock, HelpCircle, ShieldCheck } from 'lucide-react'

interface PracticeHelpersBarProps {
  questionId: string
}

export function PracticeHelpersBar({ questionId }: PracticeHelpersBarProps) {
  const [seconds, setSeconds] = useState(0)
  const [confidence, setConfidence] = useState<'sure' | 'guess' | null>(null)
  const [fiftyFifty, setFiftyFifty] = useState(false)

  useEffect(() => {
    setSeconds(0)
    setConfidence(null)
    setFiftyFifty(false)
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [questionId])

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')

  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px]">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono font-semibold ${
          seconds > 90
            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        <Clock className="h-3 w-3" />
        <span>
          {mins}:{secs}
        </span>
      </span>

      <button
        type="button"
        onClick={() => setConfidence((c) => (c === 'sure' ? null : 'sure'))}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold transition ${
          confidence === 'sure'
            ? 'bg-emerald-600 text-white'
            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        <ShieldCheck className="h-3 w-3" />
        <span>Sure</span>
      </button>

      <button
        type="button"
        onClick={() => setConfidence((c) => (c === 'guess' ? null : 'guess'))}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold transition ${
          confidence === 'guess'
            ? 'bg-amber-500 text-white'
            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        <HelpCircle className="h-3 w-3" />
        <span>Guess</span>
      </button>

      <button
        type="button"
        onClick={() => setFiftyFifty((v) => !v)}
        className={`rounded-full px-2.5 py-0.5 font-semibold transition ${
          fiftyFifty
            ? 'bg-sky-600 text-white'
            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        50-50
      </button>
    </div>
  )
}
