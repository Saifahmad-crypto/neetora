import { useState } from 'react'
import { ArrowUpRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

interface SamplePyq {
  id: string
  year: number
  ncertRef: string
  chapter: string
  subject: 'Biology' | 'Physics' | 'Chemistry'
  question: string
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
}

const SAMPLE_PYQS: SamplePyq[] = [
  {
    id: 'phy-emw-1',
    year: 2023,
    ncertRef: 'Class 12 Physics Â· Ch 8 (EM Waves)',
    chapter: 'Electromagnetic Waves',
    subject: 'Physics',
    question: 'In a plane electromagnetic wave, the average energy density of the electric field (u_E) and magnetic field (u_B) satisfy:',
    options: ['u_E < u_B', 'u_E = Â½ u_B', 'u_E = u_B', 'u_E > u_B'],
    correctIndex: 2,
    explanation: 'In an electromagnetic wave, energy is equally shared between the electric and magnetic fields: u_E = u_B.',
  },
  {
    id: 'chem-goc-1',
    year: 2022,
    ncertRef: 'Class 11 Chemistry Â· Organic Chemistry',
    chapter: 'GOC & Hydrocarbons',
    subject: 'Chemistry',
    question: 'Which of the following carbocations is the most stable?',
    options: ['(CHâ‚ƒ)â‚ƒCâº', '(CHâ‚ƒ)â‚‚CHâº', 'CHâ‚ƒCHâ‚‚âº', 'CHâ‚ƒâº'],
    correctIndex: 0,
    explanation: 'Tertiary butyl carbocation (CHâ‚ƒ)â‚ƒCâº has 9 Î±-hydrogens for hyperconjugation and +I effect from three methyl groups, making it the most stable.',
  },
  {
    id: 'bio-cell-1',
    year: 2024,
    ncertRef: 'Class 11 Biology Â· Ch 8 (Cell)',
    chapter: 'Cell: The Unit of Life',
    subject: 'Biology',
    question: 'Which of the following organelles is NOT bound by a membrane?',
    options: ['Lysosome', 'Ribosome', 'Peroxisome', 'Vacuole'],
    correctIndex: 1,
    explanation: 'Ribosomes are non-membrane bound organelles found in both prokaryotic and eukaryotic cells.',
  },
  {
    id: 'phy-ce-1',
    year: 2024,
    ncertRef: 'Class 12 Physics Â· Ch 3 (Current Electricity)',
    chapter: 'Current Electricity',
    subject: 'Physics',
    question: 'A 10 V battery with internal resistance 1 Î© is connected across a 4 Î© external resistor. The terminal voltage of the battery is:',
    options: ['4 V', '6 V', '8 V', '10 V'],
    correctIndex: 2,
    explanation: 'I = E / (R + r) = 10 / (4 + 1) = 2 A. Terminal voltage V = E - Ir = 10 - 2(1) = 8 V.',
  },
  {
    id: 'bio-lw-2',
    year: 2021,
    ncertRef: 'Class 11 Biology Â· Ch 1 (Table 1.1)',
    chapter: 'The Living World',
    subject: 'Biology',
    question: 'Which one of the following belongs to the family Muscidae?',
    options: ['Fire fly', 'Grasshopper', 'Cockroach', 'House fly'],
    correctIndex: 3,
    explanation:
      'As per NCERT Table 1.1 (Taxonomic Categories), Housefly (Musca domestica) belongs to family Muscidae, order Diptera, class Insecta.',
  },
  {
    id: 'bio-lw-1',
    year: 2019,
    ncertRef: 'Class 11 Biology Â· Ch 1 (Binomial Nomenclature)',
    chapter: 'The Living World',
    subject: 'Biology',
    question:
      'Select the correctly written scientific name of Mango which was first described by Carolus Linnaeus:',
    options: [
      'Mangifera indica Car. Linn.',
      'Mangifera indica Linn.',
      'Mangifera indica',
      'Mangifera Indica',
    ],
    correctIndex: 1,
    explanation:
      "Under NCERT binomial nomenclature rules, the specific epithet starts with a lowercase letter and the author's abbreviated name follows: Mangifera indica Linn.",
  },
  {
    id: 'bio-lw-3',
    year: 2022,
    ncertRef: 'Class 11 Biology Â· Ch 1 (Taxonomic Hierarchy)',
    chapter: 'The Living World',
    subject: 'Biology',
    question:
      'Which of the following is the correct ascending order of taxonomic categories?',
    options: [
      'Species â†’ Genus â†’ Order â†’ Family â†’ Class â†’ Phylum â†’ Kingdom',
      'Species â†’ Genus â†’ Family â†’ Order â†’ Class â†’ Phylum â†’ Kingdom',
      'Genus â†’ Species â†’ Family â†’ Order â†’ Class â†’ Phylum â†’ Kingdom',
      'Species â†’ Family â†’ Genus â†’ Order â†’ Class â†’ Phylum â†’ Kingdom',
    ],
    correctIndex: 1,
    explanation:
      'The ascending NCERT taxonomic hierarchy is: Species â†’ Genus â†’ Family â†’ Order â†’ Class â†’ Phylum (or Division) â†’ Kingdom.',
  },
]

export function QuickPyqPreview() {
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * SAMPLE_PYQS.length),
  )
  const [selected, setSelected] = useState<number | null>(null)

  const q = SAMPLE_PYQS[index]
  const isAnswered = selected !== null
  const isCorrect = selected === q.correctIndex

  const handleNext = () => {
    setSelected(null)
    setIndex((prev) => (prev + 1) % SAMPLE_PYQS.length)
  }

  return (
    <section className="rounded-[22px] border border-black/[0.08] bg-white p-6 dark:border-slate-800 dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[#111111] px-2 py-0.5 text-[11px] font-bold text-white dark:bg-teal-600">
            NEET {q.year}
          </span>
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
            {q.ncertRef}
          </span>
        </div>
        <span className="rounded-md border border-black/[0.08] px-2 py-0.5 text-[11px] font-semibold text-[#52525b] dark:border-slate-700 dark:text-slate-300">
          NTA +4 / -1
        </span>
      </div>

      <h2 className="mt-3 text-base font-bold leading-snug text-[#111111] dark:text-white">
        {q.question}
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {q.options.map((opt, idx) => {
          const picked = selected === idx
          const right = idx === q.correctIndex
          let btnClass =
            'border-black/[0.08] bg-[#f8f9fa] text-[#111111] hover:border-slate-400 dark:border-slate-800 dark:bg-[#19221E]/60 dark:text-slate-100'
          if (isAnswered) {
            if (right) {
              btnClass =
                'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200'
            } else if (picked) {
              btnClass =
                'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-200'
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => setSelected(idx)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors disabled:cursor-default ${btnClass}`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/20 text-[11px] font-bold">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="flex-1">{opt}</span>
            </button>
          )
        })}
      </div>

      {isAnswered && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-[#f8f9fa] p-3.5 text-xs dark:border-slate-800 dark:bg-[#19221E]/60">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 font-bold ${
                isCorrect
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Correct (+4 Marks)</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  <span>
                    Incorrect (-1 Mark) Â· Answer: Option{' '}
                    {String.fromCharCode(65 + q.correctIndex)}
                  </span>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline dark:text-teal-300"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Try another</span>
            </button>
          </div>
          <p className="mt-1.5 leading-relaxed text-[#52525b] dark:text-slate-300">
            {q.explanation}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
        <span className="text-[11px] text-[#6b7280] dark:text-slate-400">
          Sample PYQ {index + 1} of {SAMPLE_PYQS.length} Â· Instant NCERT check
        </span>
        <Link
          to={`/ncert-practice?subject=${q.subject}&chapter=${encodeURIComponent(q.chapter)}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline dark:text-teal-300"
        >
          <span>Practice all 50+ PYQs in {q.chapter}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
