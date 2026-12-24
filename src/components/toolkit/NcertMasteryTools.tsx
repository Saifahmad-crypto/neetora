import { useState } from 'react'
import { BookOpen, FlaskConical, Printer, Sparkles, ZoomIn } from 'lucide-react'

const SCIENTISTS_QUIZ = [
  { q: 'Who proposed the Five Kingdom Classification (1969)?', a: 'R.H. Whittaker', opts: ['R.H. Whittaker', 'Carolus Linnaeus', 'Ernst Haeckel'] },
  { q: 'Who discovered the Nucleus in 1831?', a: 'Robert Brown', opts: ['Robert Hooke', 'Robert Brown', 'Rudolf Virchow'] },
  { q: 'Who gave "Omnis cellula-e cellula" (1855)?', a: 'Rudolf Virchow', opts: ['Schleiden', 'Schwann', 'Rudolf Virchow'] },
  { q: 'Who discovered Penicillin (1928)?', a: 'Alexander Fleming', opts: ['Louis Pasteur', 'Alexander Fleming', 'Edward Jenner'] },
]

export function NcertMasteryTools() {
  const [qIdx, setQIdx] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)

  const currentQ = SCIENTISTS_QUIZ[qIdx]

  return (
    <div className="space-y-4">
      {/* 1. NCERT Summary Boxes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold">NCERT Summary Boxes (Quick View)</h3>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <strong>Cell Cycle:</strong> Interphase (Gâ‚ â†’ S â†’ Gâ‚‚) takes &gt;95% of cycle duration. DNA replicates in S-phase; centriole duplicates in cytoplasm. M-phase starts with karyokinesis and ends with cytokinesis.
        </p>
      </div>

      {/* 2. Biology Scientists Quiz */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold">
              Biology Scientists Quiz ({qIdx + 1}/{SCIENTISTS_QUIZ.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setQIdx((i) => (i + 1) % SCIENTISTS_QUIZ.length)
              setSelectedOpt(null)
            }}
            className="text-xs font-semibold text-emerald-600 hover:underline"
          >
            Next â†’
          </button>
        </div>
        <p className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
          {currentQ.q}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {currentQ.opts.map((opt) => {
            const isCorrect = opt === currentQ.a
            const picked = selectedOpt === opt
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedOpt(opt)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedOpt
                    ? isCorrect
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : picked
                        ? 'border-rose-500 bg-rose-50 text-rose-700'
                        : 'border-slate-200 text-slate-500 dark:border-slate-700'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                {opt}
              </button>
            )
          })}
        </div>
      </div>

      {/* 3 & 4. Chemistry Formula Sheet PDF & Physics Derivations */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold">Physical Chem Formula Sheet</h3>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold dark:bg-slate-800"
            >
              <Printer className="h-3 w-3" />
              <span>PDF</span>
            </button>
          </div>
          <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
            <li>â€¢ Ideal Gas: PV = nRT</li>
            <li>â€¢ First Law: Î”U = q + w</li>
            <li>â€¢ Nernst Eq: E = EÂ° âˆ’ (0.0591/n) log Q</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <h3 className="text-sm font-bold">Physics Derivations Quick View</h3>
          <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
            <li>â€¢ Escape Velocity: vâ‚‘ = âˆš(2gR) = 11.2 km/s</li>
            <li>â€¢ Lens Maker: 1/f = (Î¼ âˆ’ 1)(1/Râ‚ âˆ’ 1/Râ‚‚)</li>
            <li>â€¢ de Broglie: Î» = h / mv</li>
          </ul>
        </div>
      </div>

      {/* 5. Diagram Zoom & Pan */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ZoomIn className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Diagram Zoom &amp; Pan ({Math.round(zoom * 100)}%)</h3>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, z - 0.25))}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold dark:bg-slate-800"
            >
              âˆ’
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold dark:bg-slate-800"
            >
              +
            </button>
          </div>
        </div>
        <div className="mt-3 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs dark:border-slate-700 dark:bg-[#19221E]">
          <div
            className="inline-block transition-transform"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
          >
            ðŸ§¬ DNA Double Helix (3.4 nm/turn Â· 10 bp/turn Â· 0.34 nm pitch)
          </div>
        </div>
      </div>
    </div>
  )
}
