import { useState } from 'react'
import { ArrowRightLeft, Calculator, FlaskConical, Headphones } from 'lucide-react'
import { showToast } from '../ui/Toast'

const REACTIONS = [
  {
    name: 'Aldol Condensation',
    steps: [
      'Step 1: Dilute NaOH abstracts Î±-H to form an enolate ion.',
      'Step 2: Enolate attacks another aldehyde/ketone carbonyl carbon.',
      'Product: Î²-hydroxy aldehyde (Aldol) â†’ Î±,Î²-unsaturated carbonyl on heating.',
    ],
  },
  {
    name: 'Cannizzaro Reaction',
    steps: [
      'Step 1: Conc. NaOH attacks aldehyde with NO Î±-hydrogen (e.g. HCHO, PhCHO).',
      'Step 2: Hydride (Hâ») transfer occurs to second aldehyde molecule.',
      'Product: One Alcohol + One Carboxylic Acid Salt (disproportionation).',
    ],
  },
]

export function ScienceAndOmrTools() {
  // 2. Unit Converter
  const [unitVal, setUnitVal] = useState(1)
  const [unitType, setUnitType] = useState<'eV' | 'atm' | 'cal' | 'cm'>('eV')

  // 3. Reaction Step-Player
  const [rxnIdx, setRxnIdx] = useState(0)
  const [stepIdx, setStepIdx] = useState(0)

  // 4. Audio Podcast
  const [playing, setPlaying] = useState(false)

  // 5. Offline OMR Score Calculator
  const [correct, setCorrect] = useState(145)
  const [wrong, setWrong] = useState(20)

  const converted =
    unitType === 'eV'
      ? `${(unitVal * 1.602e-19).toExponential(3)} J`
      : unitType === 'atm'
        ? `${(unitVal * 1.013e5).toExponential(3)} Pa`
        : unitType === 'cal'
          ? `${(unitVal * 4.184).toFixed(3)} J`
          : `${(unitVal / 100).toFixed(4)} m`

  const omrScore = correct * 4 - wrong
  const rxn = REACTIONS[rxnIdx]

  return (
    <div className="space-y-4">
      {/* 2. Physics Unit Converter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">Physics Unit Converter</h3>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <input
            type="number"
            value={unitVal}
            onChange={(e) => setUnitVal(Number(e.target.value) || 0)}
            className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-[#19221E]"
          />
          <select
            value={unitType}
            onChange={(e) => setUnitType(e.target.value as 'eV' | 'atm' | 'cal' | 'cm')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-[#19221E]"
          >
            <option value="eV">eV â†’ Joule</option>
            <option value="atm">atm â†’ Pascal</option>
            <option value="cal">cal â†’ Joule</option>
            <option value="cm">cm â†’ meter</option>
          </select>
          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
            = {converted}
          </span>
        </div>
      </div>

      {/* 3. Organic Reaction Mechanism Step-Player */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Reaction Mechanism Player: {rxn.name}</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setRxnIdx((i) => (i + 1) % REACTIONS.length)
              setStepIdx(0)
            }}
            className="text-xs font-semibold text-emerald-600 hover:underline"
          >
            Switch Reaction
          </button>
        </div>
        <p className="mt-2.5 rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-800 dark:bg-[#19221E] dark:text-slate-200">
          {rxn.steps[stepIdx]}
        </p>
        <div className="mt-2.5 flex gap-2 text-xs">
          {rxn.steps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStepIdx(i)}
              className={`rounded-lg px-3 py-1 font-semibold ${
                stepIdx === i
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Step {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* 4 & 5. NCERT Audio Podcast + Offline OMR Score Calculator */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Headphones className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">NCERT Audio Summary</h3>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Listen to a quick 1-min audio summary of Cell Cycle &amp; Division.
          </p>
          <button
            type="button"
            onClick={() => {
              if (!('speechSynthesis' in window)) {
                showToast('Audio not supported', 'info')
                return
              }
              if (playing) {
                window.speechSynthesis.cancel()
                setPlaying(false)
                return
              }
              const u = new SpeechSynthesisUtterance(
                'Cell cycle has two main phases: Interphase and M phase. Interphase includes G1, S where DNA replicates, and G2 phase.',
              )
              u.onend = () => setPlaying(false)
              setPlaying(true)
              window.speechSynthesis.speak(u)
            }}
            className="mt-3 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            {playing ? 'Stop Audio' : 'Play Summary'}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Offline OMR Score Calculator</h3>
          </div>
          <div className="mt-2.5 flex gap-2 text-xs">
            <label className="flex-1">
              <span className="text-slate-500">Correct</span>
              <input
                type="number"
                min={0}
                max={180}
                value={correct}
                onChange={(e) => setCorrect(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-slate-700 dark:bg-[#19221E]"
              />
            </label>
            <label className="flex-1">
              <span className="text-slate-500">Wrong</span>
              <input
                type="number"
                min={0}
                max={180}
                value={wrong}
                onChange={(e) => setWrong(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-slate-700 dark:bg-[#19221E]"
              />
            </label>
          </div>
          <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            NEET Score: {omrScore} / 720
          </p>
        </div>
      </div>
    </div>
  )
}
