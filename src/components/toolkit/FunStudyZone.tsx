import { useState } from 'react'
import { Award, Dices, GraduationCap, Shuffle, Smile, Sparkles } from 'lucide-react'
import { showToast } from '../ui/Toast'
import { FunChallengesPack } from './FunChallengesPack'

const MOODS = [
  { emoji: '🔥', label: 'Ready', tip: 'Full Josh! Aaj 50 PYQs + 1 BioHack chapter khatam karo!' },
  { emoji: '😴', label: 'Tired', tip: 'Koi baat nahi — bas 10 min Audio TTS ya 15 BioHack cards kar lo.' },
  { emoji: '😰', label: 'Stressed', tip: 'Deep breath! Sirf apna strongest subject 20 min revise karo, confidence wapas aayega.' },
] as const

const WHEEL_REWARDS = ['+50 Bonus XP', '1 Streak Freeze', '5-Q Bio Sprint', '+100 XP Jackpot!']
const LUCKY_CHAPTERS = [
  'Cell: The Unit of Life',
  'Genetics & Inheritance',
  'Human Reproduction',
  'Electrostatics',
  'Chemical Bonding',
  'Plant Kingdom',
]
const MEMORY_PAIRS = ['🧬', '🫀', '🧠', '🦠', '🧬', '🫀', '🧠', '🦠']

export function FunStudyZone() {
  const [moodIdx, setMoodIdx] = useState<number | null>(null)
  const [spinResult, setSpinResult] = useState<string | null>(null)
  const [spinning, setSpinning] = useState(false)
  const [luckyChapter, setLuckyChapter] = useState<string | null>(null)
  const [flipped, setFlipped] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [drName, setDrName] = useState('Saif')
  const [hallSound, setHallSound] = useState(false)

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

      {/* 3. Lucky Chapter Picker & Dream College Card */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="flex items-center gap-2">
            <Shuffle className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Lucky Chapter Picker</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              const ch =
                LUCKY_CHAPTERS[Math.floor(Math.random() * LUCKY_CHAPTERS.length)]
              setLuckyChapter(ch)
              showToast(`Today's pick: ${ch}`)
            }}
            className="mt-3 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Pick Random Chapter
          </button>
          {luckyChapter && (
            <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              Study Now: {luckyChapter}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-sm font-bold">Dream College Card</h3>
          </div>
          <p className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            🏥 Target: AIIMS Delhi · Future Doctor 🩺
          </p>
        </div>
      </div>

      {/* 4. Bio Emoji Memory-Flip Break Game */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">1-Min Bio Memory Break</h3>
          <button
            type="button"
            onClick={() => {
              setFlipped([])
              setMatched([])
            }}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            Reset
          </button>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {MEMORY_PAIRS.map((emoji, idx) => {
            const isOpen = flipped.includes(idx) || matched.includes(idx)
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (isOpen || flipped.length >= 2) return
                  const next = [...flipped, idx]
                  setFlipped(next)
                  if (next.length === 2) {
                    if (MEMORY_PAIRS[next[0]] === MEMORY_PAIRS[next[1]]) {
                      setMatched((m) => [...m, next[0], next[1]])
                      setFlipped([])
                    } else {
                      setTimeout(() => setFlipped([]), 600)
                    }
                  }
                }}
                className="flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-lg font-bold dark:border-slate-700 dark:bg-slate-900"
              >
                {isOpen ? emoji : '?'}
              </button>
            )
          })}
        </div>
      </div>

      {/* 5 & 6. Future Doctor Badge + Exam Hall Ambiance */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <h3 className="text-sm font-bold">Future Doctor Badge</h3>
          <div className="mt-2.5 flex gap-2 text-xs">
            <input
              type="text"
              value={drName}
              onChange={(e) => setDrName(e.target.value)}
              placeholder="Your Name"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 outline-none dark:border-slate-700 dark:bg-slate-900"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  `🩺 Dr. ${drName || 'Aspirant'} · NEET 2026 Future Doctor`,
                )
                showToast('Future Doctor badge copied!')
              }}
              className="rounded-xl bg-emerald-600 px-3 py-1.5 font-semibold text-white"
            >
              Copy
            </button>
          </div>
          <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            🩺 Dr. {drName || 'Aspirant'} · NEET 2026
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
          <h3 className="text-sm font-bold">Exam Hall Ambiance</h3>
          <p className="mt-1 text-xs text-slate-500">
            Simulate real exam-hall focus mode during practice.
          </p>
          <button
            type="button"
            onClick={() => {
              setHallSound((s) => !s)
              showToast(hallSound ? 'Exam Hall Mode Off' : 'Exam Hall Mode On')
            }}
            className={`mt-3 rounded-xl px-4 py-1.5 text-xs font-semibold ${
              hallSound
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {hallSound ? 'Exam Hall Mode: ON' : 'Exam Hall Mode: OFF'}
          </button>
        </div>
      </div>

      <FunChallengesPack />
    </div>
  )
}
