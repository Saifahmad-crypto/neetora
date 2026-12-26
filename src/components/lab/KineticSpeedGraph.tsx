import { useMemo } from 'react'
import { maxwellPdf, type KineticReadout } from '../../data/physics/kineticTheoryData'

interface KineticSpeedGraphProps {
  temperatureK: number
  readout: KineticReadout
  isDark: boolean
}

export function KineticSpeedGraph({
  temperatureK,
  readout,
  isDark,
}: KineticSpeedGraphProps) {
  const w = 300
  const h = 132
  const padL = 12
  const padR = 12
  const padT = 18
  const padB = 24
  const plotW = w - padL - padR
  const plotH = h - padT - padB

  const vMax = readout.gas.id === 'he' ? 2800 : 1200

  const { pathD, fillD, xMp, xAvg, xRms } = useMemo(() => {
    const steps = 64
    const vals: { v: number; y: number }[] = []
    let maxY = 1e-9
    for (let i = 0; i <= steps; i++) {
      const v = (i / steps) * vMax
      const y = maxwellPdf(v, temperatureK, readout.gas.molarMassKg)
      if (y > maxY) maxY = y
      vals.push({ v, y })
    }
    const toX = (v: number) => padL + Math.min(1, Math.max(0, v / vMax)) * plotW
    const toY = (y: number) => padT + plotH - (y / (maxY * 1.08)) * plotH

    const d = vals
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.v).toFixed(1)} ${toY(pt.y).toFixed(1)}`)
      .join(' ')
    const f = `${d} L ${toX(vMax).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`

    return {
      pathD: d,
      fillD: f,
      xMp: toX(readout.vMp),
      xAvg: toX(readout.vAvg),
      xRms: toX(readout.vRms),
    }
  }, [temperatureK, readout.gas.molarMassKg, readout.vMp, readout.vAvg, readout.vRms, vMax, plotW, plotH])

  const stroke = isDark ? '#20A889' : '#087F70'
  const axis = isDark ? '#43534A' : '#B8C6BE'
  const txt = isDark ? '#AAB7AE' : '#434D48'
  const rmsCol = isDark ? '#E09A63' : '#B4652A'

  return (
    <div className="rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 p-2 dark:border-[#344139] dark:bg-[#131A17]">
      <div className="mb-1 flex items-center justify-between text-[10.5px] font-medium text-[#434D48] dark:text-[#AAB7AE]">
        <span>Maxwell–Boltzmann Speed Distribution</span>
        <span className="font-semibold text-[#B4652A] dark:text-[#E09A63]">vrms</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" aria-label="Maxwell Boltzmann speed distribution">
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={axis} strokeWidth="1" />
        <path d={fillD} fill={stroke} fillOpacity={isDark ? 0.14 : 0.12} />
        <path d={pathD} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />

        {/* v_mp */}
        <line x1={xMp} y1={padT + 4} x2={xMp} y2={padT + plotH} stroke={stroke} strokeDasharray="3 2" strokeWidth="1" />
        <text x={xMp} y={padT + 2} textAnchor="middle" fontSize="8" fill={stroke}>mp</text>

        {/* v_avg */}
        <line x1={xAvg} y1={padT + 14} x2={xAvg} y2={padT + plotH} stroke={txt} strokeDasharray="2 2" strokeWidth="1" />

        {/* v_rms */}
        <line x1={xRms} y1={padT + 4} x2={xRms} y2={padT + plotH} stroke={rmsCol} strokeWidth="1.5" />
        <text x={Math.min(padL + plotW - 10, xRms)} y={padT + 2} textAnchor="middle" fontSize="8" fontWeight="600" fill={rmsCol}>rms</text>

        <text x={padL} y={h - 6} fontSize="8.5" fill={txt}>0</text>
        <text x={padL + plotW / 2} y={h - 6} textAnchor="middle" fontSize="8.5" fill={txt}>Speed (m/s)</text>
        <text x={padL + plotW} y={h - 6} textAnchor="end" fontSize="8.5" fill={txt}>{vMax}</text>
      </svg>
    </div>
  )
}
