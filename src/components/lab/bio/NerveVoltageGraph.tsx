import type { BioAtlasPalette } from '../../../data/biology/bioAtlasTheme'

interface NerveVoltageGraphProps {
  voltageMv: number
  progress: number // 0..1
  palette: BioAtlasPalette
}

export function NerveVoltageGraph({ voltageMv, progress, palette }: NerveVoltageGraphProps) {
  const w = 220
  const h = 58
  const padL = 12
  const padR = 12
  const padT = 8
  const padB = 14
  const plotW = w - padL - padR
  const plotH = h - padT - padB

  const pts: [number, number][] = [
    [0.0, -70],
    [0.18, -70],
    [0.24, -55],
    [0.42, 30],
    [0.58, -45],
    [0.68, -70],
    [0.76, -80],
    [0.9, -70],
    [1.0, -70],
  ]

  const toX = (p: number) => padL + p * plotW
  const toY = (mv: number) => padT + plotH - ((mv + 90) / 135) * plotH
  const pathD = pts
    .map(([p, mv], i) => `${i === 0 ? 'M' : 'L'} ${toX(p).toFixed(1)} ${toY(mv).toFixed(1)}`)
    .join(' ')

  return (
    <div
      style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
      className="rounded-xl border px-2.5 py-1.5 backdrop-blur-md"
    >
      <div className="flex items-center justify-between text-[10px] font-semibold">
        <span style={{ color: palette.uiMuted }}>Action Potential</span>
        <span style={{ color: voltageMv > 0 ? palette.baseT : palette.accent }}>
          {voltageMv > 0 ? `+${voltageMv}` : voltageMv} mV
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-0.5 h-10 w-full" aria-label="Action potential voltage graph">
        <line x1={padL} y1={toY(-55)} x2={padL + plotW} y2={toY(-55)} stroke={palette.uiBorder} strokeDasharray="3 2" strokeWidth="0.9" />
        <path d={pathD} fill="none" stroke={palette.accent} strokeWidth="2" strokeLinejoin="round" />
        <circle cx={toX(progress)} cy={toY(voltageMv)} r="3.4" fill={palette.baseT} />
        <text x={padL} y={h - 2} fontSize="7" fill={palette.uiMuted}>−70 mV</text>
        <text x={padL + plotW} y={h - 2} textAnchor="end" fontSize="7" fill={palette.uiMuted}>Time</text>
      </svg>
    </div>
  )
}
