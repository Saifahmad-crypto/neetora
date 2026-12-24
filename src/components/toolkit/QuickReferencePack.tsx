import { Atom, BookOpen, Shuffle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const CONSTANTS = [
  { name: 'Planck (h)', val: '6.626 Ã— 10â»Â³â´ JÂ·s' },
  { name: 'Speed of Light (c)', val: '3.0 Ã— 10â¸ m/s' },
  { name: 'Avogadro (Nâ‚)', val: '6.022 Ã— 10Â²Â³ molâ»Â¹' },
  { name: 'Gas Constant (R)', val: '8.314 J/molÂ·K' },
  { name: 'Boltzmann (k_B)', val: '1.38 Ã— 10â»Â²Â³ J/K' },
  { name: 'Permittivity (Îµâ‚€)', val: '8.854 Ã— 10â»Â¹Â² F/m' },
]

const TERMS = [
  { term: 'Parthenocarpy', def: 'Fruit formation without fertilization (e.g. Banana).' },
  { term: 'Apomixis', def: 'Seed formation without fertilization (asexual reproduction mimicking sexual).' },
  { term: 'Pleiotropy', def: 'Single gene controlling multiple phenotypic traits (e.g. PKU).' },
]

export function QuickReferencePack() {
  const navigate = useNavigate()

  return (
    <div className="space-y-4">
      {/* 2. Physical Constants Cheat-Sheet */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <Atom className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Physical Constants Cheat-Sheet</h3>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
          {CONSTANTS.map((c) => (
            <div key={c.name} className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#19221E]">
              <p className="text-slate-500">{c.name}</p>
              <p className="mt-0.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                {c.val}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Biology Terminology + 7 & 9. BioHack Randomizer & Revision Nudge */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Key Biology Terminology</h3>
          </div>
          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {TERMS.map((t) => (
              <li key={t.term}>
                <strong>{t.term}:</strong> {t.def}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div>
            <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              Daily Revision Reminder
            </h3>
            <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-300/80">
              Revise 20 random BioHack cards today to keep your NCERT recall sharp!
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/bio-hack')}
            className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Open BioHack Randomizer</span>
          </button>
        </div>
      </div>
    </div>
  )
}
