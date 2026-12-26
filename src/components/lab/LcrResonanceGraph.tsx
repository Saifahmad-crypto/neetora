import { useMemo } from 'react'
import { LCR_V_RMS, currentAtFreq, type LcrParams, type LcrReadout } from '../../data/physics/lcrData'

interface LcrResonanceGraphProps {
  params: LcrParams
  readout: LcrReadout
  isDark: boolean
}

export function LcrResonanceGraph({ params, readout, isDark }: LcrResonanceGraphProps) {
  const w = 300
  const h = 128
  const padL = 12
  const padR = 12
  const padT = 18
  const padB = 22
  const plotW = w - padL - padR
  const plotH = h - padT - padB

  const fMin = 20
  const fMax = 400
  const iMax = LCR_V_RMS / Math.max(10, params.rOhm)

  const { pathD, fillD, dotX, dotY, f0X } = useMemo(() => {
    const steps = 80
    const pts: { f: number; i: number }[] = []
    for (let k = 0; k <= steps; k++) {
      const f = fMin + (k / steps) * (fMax - fMin)
      pts.push({ f, i: currentAtFreq(params, f) })
    }
    const toX = (f: number) => padL + Math.min(1, Math.max(0, (f - fMin) / (fMax - fMin))) * plotW
    const toY = (i: number) => padT + plotH - Math.min(1, i / (iMax * 1.08)) * plotH

    const d = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.f).toFixed(1)} ${toY(p.i).toFixed(1)}`)
      .join(' ')
    const fl = `${d} L ${toX(fMax).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`

    return {
      pathD: d,
      fillD: fl,
      dotX: toX(params.freqHz),
      dotY: toY(readout.iRmsA),
      f0X: toX(readout.f0Hz),
    }
  }, [params, readout.iRmsA, readout.f0Hz, iMax, plotW, plotH])

  const stroke = isDark ? '#20A889' : '#087F70'
  const axis = isDark ? '#43534A' : '#B8C6BE'
  const txt = isDark ? '#AAB7AE' : '#434D48'
  const resCol = isDark ? '#E09A63' : '#B4652A'

  return (
    <div className="rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 p-2 dark:border-[#344139] dark:bg-[#131A17]">
      <div className="mb-1 flex items-center justify-between text-[10.5px] font-medium text-[#434D48] dark:text-[#AAB7AE]">
        <span>Current–Frequency (Resonance)</span>
        <span className="font-semibold text-[#B4652A] dark:text-[#E09A63]">
          f₀ = {readout.f0Hz.toFixed(1)} Hz
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" aria-label="LCR current versus frequency graph">
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={axis} strokeWidth="1" />
        <path d={fillD} fill={stroke} fillOpacity={isDark ? 0.14 : 0.12} />
        <path d={pathD} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />

        {readout.f0Hz >= fMin && readout.f0Hz <= fMax && (
          <>
            <line x1={f0X} y1={padT + 3} x2={f0X} y2={padT + plotH} stroke={resCol} strokeDasharray="3 2" strokeWidth="1.2" />
            <text x={Math.min(padL + plotW - 10, Math.max(padL + 10, f0X))} y={padT + 1} textAnchor="middle" fontSize="8" fontWeight="600" fill={resCol}>
              f₀
            </text>
          </>
        )}

        <circle cx={dotX} cy={dotY} r="4" fill={resCol} stroke={isDark ? '#131A17' : '#FFFFFF'} strokeWidth="1.5" />

        <text x={padL} y={h - 5} fontSize="8.5" fill={txt}>{fMin} Hz</text>
        <text x={padL + plotW / 2} y={h - 5} textAnchor="middle" fontSize="8.5" fill={txt}>Frequency (f)</text>
        <text x={padL + plotW} y={h - 5} textAnchor="end" fontSize="8.5" fill={txt}>{fMax} Hz</text>
      </svg>
    </div>
  )
}
