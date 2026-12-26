import type { BioAtlasPalette } from '../../../data/biology/bioAtlasTheme'
import type { CellDivStage } from '../../../data/biology/cellDivisionData'

interface CellDivisionGraphProps {
  stages: CellDivStage[]
  activeIdx: number
  palette: BioAtlasPalette
}

export function CellDivisionGraph({ stages, activeIdx, palette }: CellDivisionGraphProps) {
  const w = 220
  const h = 56
  const padL = 10
  const padR = 10
  const padT = 8
  const padB = 14
  const plotW = w - padL - padR
  const plotH = h - padT - padB
  const n = Math.max(1, stages.length - 1)

  const xAt = (i: number) => padL + (i / n) * plotW
  const dnaY = (val: number) => padT + plotH - (val / 4.4) * plotH
  const chrY = (val: number) => padT + plotH - (val / 4.4) * plotH

  const dnaPath = stages
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${dnaY(s.dnaNum).toFixed(1)}`)
    .join(' ')
  const chrPath = stages
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${chrY(s.chromosomesNum).toFixed(1)}`)
    .join(' ')

  const cur = stages[Math.min(activeIdx, stages.length - 1)] ?? stages[0]
  const cx = xAt(Math.min(activeIdx, stages.length - 1))

  return (
    <div
      style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
      className="rounded-xl border px-2.5 py-1.5 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold">
        <span style={{ color: palette.accent }}>DNA: {cur.dnaLabel}</span>
        <span style={{ color: palette.baseT }}>Chr: {cur.chromosomesLabel}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-0.5 h-10 w-full" aria-label="DNA content and chromosome number graph">
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={palette.uiBorder} strokeWidth="1" />
        <path d={chrPath} fill="none" stroke={palette.baseT} strokeWidth="1.5" strokeDasharray="3 2" />
        <path d={dnaPath} fill="none" stroke={palette.accent} strokeWidth="2" strokeLinejoin="round" />
        <line x1={cx} y1={padT} x2={cx} y2={padT + plotH} stroke={palette.uiMuted} strokeWidth="0.8" strokeDasharray="2 2" />
        <circle cx={cx} cy={dnaY(cur.dnaNum)} r="3.2" fill={palette.accent} />
        <circle cx={cx} cy={chrY(cur.chromosomesNum)} r="2.8" fill={palette.baseT} />
        <text x={padL} y={h - 2} fontSize="7" fill={palette.uiMuted}>Start</text>
        <text x={padL + plotW} y={h - 2} textAnchor="end" fontSize="7" fill={palette.uiMuted}>End</text>
      </svg>
    </div>
  )
}
