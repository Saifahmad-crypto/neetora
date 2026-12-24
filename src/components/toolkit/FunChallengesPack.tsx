import { useState } from 'react'
import { Flame, GraduationCap, HelpCircle, Shuffle, Zap } from 'lucide-react'
import { NCERT_QUESTION_BANK } from '../../data/ncertQuestions'
import { showToast } from '../ui/Toast'

const MYTHS = [
  { s: 'RuBisCO is the most abundant protein in the whole biosphere.', ans: 'Truth' },
  { s: 'Humans use only 10% of their brain.', ans: 'Myth' },
  { s: 'ATP is synthesized only in mitochondria.', ans: 'Myth' },
] as const

const ROARS = [
  'Ek din ki mehnat se kuch nahi hota, par roz ki 1% mehnat AIIMS dilati hai!',
  'Aaj thak gaye ho to bas 10 BioHack cards aur — haar mat maano, Future Doctor!',
  'Jo chapter aaj mushkil lag raha hai, kal wahi tumhara +4 banega!',
]

const COLLEGES = ['AIIMS Delhi', 'MAMC New Delhi', 'JIPMER Puducherry', 'KGMU Lucknow']

export function FunChallengesPack() {
  const [mythIdx, setMythIdx] = useState(0)
  const [mythAns, setMythAns] = useState<string | null>(null)
  const [college, setCollege] = useState(COLLEGES[0])
  const [roar, setRoar] = useState<string | null>(null)
  const [rouletteQ, setRouletteQ] = useState<typeof NCERT_QUESTION_BANK[number] | null>(null)

  const currentMyth = MYTHS[mythIdx]

  return (
    <div className="space-y-4">
      {/* 1. NEET Truth or Myth */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">NEET Truth or Myth</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setMythIdx((i) => (i + 1) % MYTHS.length)
              setMythAns(null)
            }}
            className="text-xs font-semibold text-emerald-600 hover:underline"
          >
            Next →
          </button>
        </div>
        <p className="mt-2 text-xs font-medium text-slate-800 dark:text-slate-200">
          {currentMyth.s}
        </p>
        <div className="mt-2.5 flex gap-2 text-xs">
          {(['Truth', 'Myth'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setMythAns(opt)}
              className={`rounded-xl px-3.5 py-1.5 font-semibold ${
                mythAns
                  ? opt === currentMyth.ans
                    ? 'bg-emerald-600 text-white'
                    : mythAns === opt
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* 2 & 3. Daily Topper Dare + 1-Tap Motivational Roar */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold">Daily Topper Dare</h3>
          </div>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
            Dare: Solve 15 BioHack cards in under 3 minutes!
          </p>
          <button
            type="button"
            onClick={() => showToast('Dare Accepted! +25 XP on completion')}
            className="mt-3 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Accept Dare
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold">Low Feel Ho Raha Hai?</h3>
          </div>
          <button
            type="button"
            onClick={() =>
              setRoar(ROARS[Math.floor(Math.random() * ROARS.length)])
            }
            className="mt-3 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
          >
            1-Tap Motivational Roar
          </button>
          {roar && (
            <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {roar}
            </p>
          )}
        </div>
      </div>

      {/* 4 & 5. Medical College Dream Wall + Random PYQ Roulette */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Medical College Dream Wall</h3>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
            {COLLEGES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCollege(c)
                  showToast(`Target set: ${c}`)
                }}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  college === c
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Shuffle className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Random PYQ Roulette</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              const q =
                NCERT_QUESTION_BANK[
                  Math.floor(Math.random() * NCERT_QUESTION_BANK.length)
                ]
              setRouletteQ(q)
            }}
            className="mt-2.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Spin Random PYQ
          </button>
          {rouletteQ && (
            <p className="mt-2 line-clamp-2 text-xs text-slate-700 dark:text-slate-200">
              <strong>{rouletteQ.subject}:</strong> {rouletteQ.question}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
