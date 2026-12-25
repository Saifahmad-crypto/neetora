import { useMemo, useState } from 'react'
import { CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { recordDailyActivity } from '../services/dailyActivityLog'

interface Hotspot {
  id: number
  label: string
  x: number
  y: number
  note: string
}

interface DiagramDef {
  id: string
  title: string
  chapter: string
  hotspots: Hotspot[]
}

const DIAGRAMS: DiagramDef[] = [
  {
    id: 'heart',
    title: 'Human Heart',
    chapter: 'Body Fluids & Circulation',
    hotspots: [
      { id: 1, label: 'Aorta', x: 205, y: 42, note: 'Carries oxygenated blood from left ventricle to the body.' },
      { id: 2, label: 'Vena Cava', x: 112, y: 68, note: 'Brings deoxygenated blood from body to right atrium.' },
      { id: 3, label: 'Pulmonary Artery', x: 238, y: 74, note: 'Carries deoxygenated blood from right ventricle to lungs.' },
      { id: 4, label: 'Right Atrium', x: 132, y: 122, note: 'Receives deoxygenated blood; houses the SA node.' },
      { id: 5, label: 'Left Atrium', x: 222, y: 122, note: 'Receives oxygenated blood from pulmonary veins.' },
      { id: 6, label: 'Right Ventricle', x: 140, y: 196, note: 'Pumps blood to lungs via pulmonary artery.' },
      { id: 7, label: 'Left Ventricle', x: 214, y: 196, note: 'Thickest muscular wall; pumps blood into the aorta.' },
    ],
  },
  {
    id: 'nephron',
    title: 'Nephron',
    chapter: 'Excretory Products & Elimination',
    hotspots: [
      { id: 1, label: "Bowman's Capsule", x: 76, y: 92, note: 'Double-walled cup surrounding the glomerulus.' },
      { id: 2, label: 'Glomerulus', x: 76, y: 66, note: 'Tuft of capillaries performing ultrafiltration.' },
      { id: 3, label: 'PCT', x: 142, y: 80, note: 'Reabsorbs ~70-80% of electrolytes & water.' },
      { id: 4, label: 'Loop of Henle', x: 165, y: 208, note: 'Maintains high osmolarity in medullary interstitium.' },
      { id: 5, label: 'DCT', x: 236, y: 86, note: 'Conditional reabsorption of Na+ and water (ADH/aldosterone).' },
      { id: 6, label: 'Collecting Duct', x: 290, y: 170, note: 'Concentrates urine; allows passage of small urea amounts.' },
    ],
  },
  {
    id: 'neuron',
    title: 'Multipolar Neuron',
    chapter: 'Neural Control & Coordination',
    hotspots: [
      { id: 1, label: 'Dendrite', x: 64, y: 74, note: 'Receives impulses and transmits toward cell body.' },
      { id: 2, label: 'Cell Body (Soma)', x: 108, y: 130, note: 'Contains cytoplasm, nucleus & Nissl granules.' },
      { id: 3, label: 'Nucleus', x: 108, y: 106, note: 'Controls metabolic activity of the neuron.' },
      { id: 4, label: 'Myelin Sheath', x: 212, y: 130, note: 'Insulating layer formed by Schwann cells.' },
      { id: 5, label: 'Node of Ranvier', x: 256, y: 130, note: 'Gaps allowing saltatory conduction of impulses.' },
      { id: 6, label: 'Axon Terminal', x: 312, y: 130, note: 'Contains synaptic vesicles with neurotransmitters.' },
    ],
  },
  {
    id: 'chloroplast',
    title: 'Chloroplast',
    chapter: 'Photosynthesis in Higher Plants',
    hotspots: [
      { id: 1, label: 'Outer Membrane', x: 175, y: 42, note: 'Permeable envelope surrounding the organelle.' },
      { id: 2, label: 'Inner Membrane', x: 175, y: 62, note: 'Less permeable; encloses the stroma.' },
      { id: 3, label: 'Grana (Thylakoid stack)', x: 122, y: 134, note: 'Site of light reaction (ATP & NADPH formation).' },
      { id: 4, label: 'Stroma Lamella', x: 196, y: 134, note: 'Membrane connecting thylakoids of different grana.' },
      { id: 5, label: 'Stroma', x: 258, y: 162, note: 'Contains enzymes for Calvin cycle (dark reaction).' },
    ],
  },
]

function DiagramSvg({ id }: { id: string }) {
  if (id === 'heart') {
    return (
      <>
        <path d="M180 65 C150 28, 92 52, 96 122 C100 185, 152 225, 178 242 C204 225, 256 185, 260 122 C264 52, 206 28, 180 65 Z" fill="currentColor" className="text-[#D9F0E8] dark:text-[#173D33]" stroke="#087F70" strokeWidth="3" />
        <line x1="178" y1="88" x2="178" y2="238" stroke="#087F70" strokeWidth="2.5" strokeDasharray="4 4" />
        <line x1="100" y1="152" x2="256" y2="152" stroke="#087F70" strokeWidth="2.5" />
        <path d="M196 60 L196 28 L216 28 L216 58" fill="none" stroke="#F28C28" strokeWidth="5" strokeLinecap="round" />
        <path d="M126 78 L108 50" fill="none" stroke="#087F70" strokeWidth="5" strokeLinecap="round" />
        <path d="M222 72 L248 64" fill="none" stroke="#F28C28" strokeWidth="4" strokeLinecap="round" />
      </>
    )
  }
  if (id === 'nephron') {
    return (
      <>
        <circle cx="76" cy="82" r="26" fill="currentColor" className="text-[#D9F0E8] dark:text-[#173D33]" stroke="#087F70" strokeWidth="3" />
        <circle cx="76" cy="82" r="11" fill="#F28C28" fillOpacity="0.35" stroke="#F28C28" strokeWidth="2" />
        <path d="M102 82 C130 58, 145 104, 152 104 L152 195 C152 224, 184 224, 184 195 L184 102 C192 78, 224 72, 246 92 L290 92 L290 226" fill="none" stroke="#087F70" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="290" y1="60" x2="290" y2="232" stroke="#087F70" strokeWidth="10" strokeLinecap="round" strokeOpacity="0.35" />
      </>
    )
  }
  if (id === 'neuron') {
    return (
      <>
        <path d="M62 72 L96 112 M54 114 L92 128 M62 168 L98 144 M88 76 L104 108" stroke="#087F70" strokeWidth="3" strokeLinecap="round" />
        <circle cx="108" cy="130" r="28" fill="currentColor" className="text-[#D9F0E8] dark:text-[#173D33]" stroke="#087F70" strokeWidth="3" />
        <circle cx="108" cy="122" r="9" fill="#F28C28" fillOpacity="0.45" stroke="#F28C28" strokeWidth="2" />
        <line x1="136" y1="130" x2="298" y2="130" stroke="#087F70" strokeWidth="4" />
        <rect x="150" y="118" width="38" height="24" rx="10" fill="#D9F0E8" stroke="#087F70" strokeWidth="2" />
        <rect x="196" y="118" width="38" height="24" rx="10" fill="#D9F0E8" stroke="#087F70" strokeWidth="2" />
        <rect x="242" y="118" width="38" height="24" rx="10" fill="#D9F0E8" stroke="#087F70" strokeWidth="2" />
        <path d="M298 130 L322 108 M298 130 L326 130 M298 130 L322 152" stroke="#F28C28" strokeWidth="3" strokeLinecap="round" />
      </>
    )
  }
  return (
    <>
      <ellipse cx="180" cy="132" rx="140" ry="86" fill="currentColor" className="text-[#D9F0E8] dark:text-[#173D33]" stroke="#087F70" strokeWidth="4" />
      <ellipse cx="180" cy="132" rx="124" ry="70" fill="none" stroke="#087F70" strokeWidth="2" strokeDasharray="5 3" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`a${i}`} x="98" y={102 + i * 14} width="46" height="10" rx="5" fill="#087F70" fillOpacity="0.7" />
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={`b${i}`} x="212" y={106 + i * 14} width="46" height="10" rx="5" fill="#087F70" fillOpacity="0.7" />
      ))}
      <line x1="144" y1="132" x2="212" y2="128" stroke="#F28C28" strokeWidth="4" strokeLinecap="round" />
    </>
  )
}

export function DiagramQuizPage() {
  const [diagramIdx, setDiagramIdx] = useState(0)
  const [selectedId, setSelectedId] = useState<number>(1)
  const [matched, setMatched] = useState<Record<number, boolean>>({})
  const [wrongId, setWrongId] = useState<string | null>(null)
  const [lastNote, setLastNote] = useState<string | null>(null)

  const diagram = DIAGRAMS[diagramIdx]
  const options = useMemo(
    () => [...diagram.hotspots].map((h) => h.label).sort(),
    [diagram],
  )
  const matchedCount = Object.values(matched).filter(Boolean).length
  const total = diagram.hotspots.length

  const switchDiagram = (idx: number) => {
    setDiagramIdx(idx)
    setSelectedId(DIAGRAMS[idx].hotspots[0].id)
    setMatched({})
    setWrongId(null)
    setLastNote(null)
  }

  const handlePickLabel = (label: string) => {
    const active = diagram.hotspots.find((h) => h.id === selectedId)
    if (!active || matched[active.id]) return
    if (active.label === label) {
      const next = { ...matched, [active.id]: true }
      setMatched(next)
      setWrongId(null)
      setLastNote(`#${active.id} ${active.label}: ${active.note}`)
      recordDailyActivity(1)
      const nextUnmatched = diagram.hotspots.find((h) => !next[h.id])
      if (nextUnmatched) setSelectedId(nextUnmatched.id)
    } else {
      setWrongId(label)
      window.setTimeout(() => setWrongId(null), 600)
    }
  }

  return (
    <AppShell
      title="Biology Diagram Lab"
      subtitle="Tap numbered parts on high-yield NCERT SVG diagrams & match the labels"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Diagram selector */}
        <div className="flex flex-wrap gap-2">
          {DIAGRAMS.map((d, idx) => (
            <button
              key={d.id}
              type="button"
              onClick={() => switchDiagram(idx)}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                diagramIdx === idx
                  ? 'border-[#087F70] bg-[#087F70] text-white'
                  : 'border-[#E3E9E5] bg-white text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
              }`}
            >
              {d.title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive SVG */}
          <div className="rounded-2xl border border-[#E3E9E5] bg-white p-4 lg:col-span-7 dark:border-slate-800 dark:bg-[#19221E]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div>
                <h2 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                  {diagram.title}
                </h2>
                <p className="text-[11px] text-[#626B67] dark:text-[#AAB7AE]">
                  NCERT · {diagram.chapter}
                </p>
              </div>
              <span className="rounded-full bg-[#D9F0E8] px-2.5 py-1 font-bold text-[#065F54] dark:bg-emerald-950/60 dark:text-emerald-200">
                {matchedCount}/{total}
              </span>
            </div>

            <svg
              viewBox="0 0 360 260"
              className="mt-3 w-full rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] dark:border-slate-800 dark:bg-[#111815]"
              role="img"
              aria-label={`${diagram.title} interactive diagram`}
            >
              <DiagramSvg id={diagram.id} />
              {diagram.hotspots.map((h) => {
                const isDone = Boolean(matched[h.id])
                const isSelected = selectedId === h.id && !isDone
                return (
                  <g
                    key={h.id}
                    onClick={() => !isDone && setSelectedId(h.id)}
                    className={isDone ? 'cursor-default' : 'cursor-pointer'}
                  >
                    <circle
                      cx={h.x}
                      cy={h.y}
                      r={isSelected ? 14 : 12}
                      fill={isDone ? '#087F70' : isSelected ? '#F28C28' : '#171B1A'}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                    <text
                      x={h.x}
                      y={h.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {isDone ? '✓' : h.id}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Label choices */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E3E9E5] bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#19221E]">
            <div>
              <p className="text-xs font-semibold text-[#626B67] dark:text-[#AAB7AE]">
                {matchedCount === total ? (
                  <span className="inline-flex items-center gap-1.5 text-[#087F70] dark:text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    All labels mastered!
                  </span>
                ) : (
                  <>
                    Pick the correct label for part{' '}
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F28C28] text-[11px] font-bold text-white">
                      {selectedId}
                    </span>
                  </>
                )}
              </p>

              <div className="mt-3 space-y-2">
                {options.map((label) => {
                  const usedBy = diagram.hotspots.find((h) => h.label === label && matched[h.id])
                  const isWrong = wrongId === label
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={Boolean(usedBy)}
                      onClick={() => handlePickLabel(label)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors disabled:cursor-default ${
                        usedBy
                          ? 'border-emerald-500/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : isWrong
                            ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-200'
                            : 'border-[#E3E9E5] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                      }`}
                    >
                      <span>{label}</span>
                      {usedBy && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                      {isWrong && <XCircle className="h-4 w-4 shrink-0 text-red-600" />}
                    </button>
                  )
                })}
              </div>

              {lastNote && (
                <div className="mt-4 rounded-xl border border-[#087F70]/30 bg-[#D9F0E8]/60 p-3 text-xs text-[#065F54] dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                  {lastNote}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => switchDiagram(diagramIdx)}
              className="mt-4 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E3E9E5] px-3 py-2 text-xs font-semibold text-[#626B67] hover:text-[#171B1A] dark:border-slate-700 dark:text-[#AAB7AE] dark:hover:bg-[#222D27] dark:hover:text-[#F1F5F2]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Diagram</span>
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
