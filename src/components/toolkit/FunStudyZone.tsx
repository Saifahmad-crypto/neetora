import { useState } from 'react'
import { Award, Dices, Smile, Sparkles } from 'lucide-react'
import { showToast } from '../ui/Toast'

const MOODS = [
  { emoji: '🔥', label: 'Ready', tip: 'Full Josh! Aaj 50 PYQs + 1 BioHack chapter khatam karo!' },
  { emoji: '😴', label: 'Tired', tip: 'Koi baat nahi — bas 10 min Audio TTS ya 15 BioHack cards kar lo.' },
  { emoji: '😰', label: 'Stressed', tip: 'Deep breath! Sirf apna strongest subject 20 min revise karo, confidence wapas aayega.' },
] as const

const WHEEL_REWARDS = ['+50 Bonus XP', '1 Streak Freeze', '5-Q Bio Sprint', '+100 XP Jackpot!']

export function FunStudyZone() {
  const [moodIdx, setMoodIdx] = useState<number | null>(null)
  const [spinResult, setSpinResult] = useState<string | null>(null)
  const [spinning, setSpinning] = useState(false)

  const spinWheel = () => {
    setSpinning(true)
    setTimeout(() => {
      const reward = WHEEL_REWARDS[Math.floor(Math.random() * WHEEL_REWARDS.length)]
      setSpinResult(reward)
      setSpinning(false)
      showToast(`You won: ${reward}`)
    }, 600)
  }

  return (
    <div className="space-y-4">
      {/* 1. Emoji Mood Check-in */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex items-center gap-2">
          <Smile className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Mood Check-in</h3>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {MOODS.map((m, i) => (
            <button
              key={m.label}
              type="button"
              onClick={() => setMoodIdx(i)}
              className={`rounded-xl px-3 py-1.5 font-semibold transition ${
                moodIdx === i
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
        {moodIdx !== null && (
          <p className="mt-2.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
            {MOODS[moodIdx].tip}
          </p>
        )}
      </div>

      {/* 2. Daily Spin-the-Wheel & Doctor Coat Rank */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="flex items-center gap-2">
            <Dices className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold">Daily Bonus Spin</h3>
          </div>
          <button
            type="button"
            disabled={spinning}
            onClick={spinWheel}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{spinning ? 'Spinning...' : 'Spin the Wheel'}</span>
          </button>
          {spinResult && (
            <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              Reward: {spinResult}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Doctor Coat Rank</h3>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            Aspirant → <strong>Intern (100+ Qs)</strong> → Resident (500+ Qs) → AIIMS Surgeon (1000+ Qs)
          </p>
        </div>
      </div>
    </div>
  )
}
