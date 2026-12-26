import {
  computePhotoelectric,
  type MetalSpec,
} from '../../data/physics/photoelectricData'

interface PhotoelectricGraphsProps {
  freq14: number
  intensityPct: number
  voltageV: number
  metal: MetalSpec
  isDark: boolean
}

export function PhotoelectricGraphs({
  freq14,
  intensityPct,
  voltageV,
  metal,
  isDark,
}: PhotoelectricGraphsProps) {
  const width = 300
  const height = 88
  const padL = 24
  const padR = 10
  const padT = 10
  const padB = 18
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const gridCol = isDark ? '#344139' : '#D5DFD9'
  const textCol = isDark ? '#AAB7AE' : '#434D48'
  const mainCol = isDark ? '#20A889' : '#087F70'
  const altCol = isDark ? '#E09A63' : '#B4652A'

  const curr = computePhotoelectric(freq14, intensityPct, voltageV, metal)

  // Graph 1: KEmax vs ν (0..16 × 10^14 Hz)
  const fMax = 16
  const keMaxPlot = 5.0
  const xF = (f: number) => padL + (f / fMax) * plotW
  const yK = (ke: number) => padT + (1 - Math.min(keMaxPlot, Math.max(0, ke)) / keMaxPlot) * plotH
  const kePts: string[] = []
  for (let f = curr.thresholdFreq14; f <= fMax; f += 0.5) {
    const r = computePhotoelectric(f, intensityPct, 0, metal)
    kePts.push(`${xF(f).toFixed(1)},${yK(r.keMaxEv).toFixed(1)}`)
  }

  // Graph 2: Photocurrent I vs Voltage V (-5..+5 V)
  const xV = (v: number) => padL + ((v + 5) / 10) * plotW
  const yI = (i: number) => padT + (1 - Math.min(12.5, Math.max(0, i)) / 12.5) * plotH
  const ivPts: string[] = []
  for (let v = -5; v <= 5; v += 0.25) {
    const r = computePhotoelectric(freq14, intensityPct, v, metal)
    ivPts.push(`${xV(v).toFixed(1)},${yI(r.photocurrentMa).toFixed(1)}`)
  }

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-0.5 flex items-center justify-between text-[10px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            KEmax vs Frequency (ν₀ = {curr.thresholdFreq14.toFixed(1)}×10¹⁴ Hz)
          </span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {curr.keMaxEv.toFixed(2)} eV
          </span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="KEmax vs frequency graph">
          <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke={gridCol} />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={gridCol} />
          {kePts.length > 1 && <polyline fill="none" stroke={mainCol} strokeWidth="2" points={kePts.join(' ')} />}
          <circle cx={xF(curr.thresholdFreq14)} cy={padT + plotH} r="3" fill={altCol} />
          <circle cx={xF(freq14)} cy={yK(curr.keMaxEv)} r="4" fill={mainCol} />
          <text x={xF(curr.thresholdFreq14)} y={height - 4} textAnchor="middle" fontSize="7" fill={altCol}>ν₀</text>
          <text x={width - padR} y={height - 4} textAnchor="end" fontSize="7" fill={textCol}>ν (×10¹⁴ Hz)</text>
        </svg>
      </div>

      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-0.5 flex items-center justify-between text-[10px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            Current I vs Voltage (V₀ = {curr.stoppingPotentialV.toFixed(2)} V)
          </span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {curr.photocurrentMa.toFixed(1)} mA
          </span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Photocurrent vs voltage graph">
          <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke={gridCol} />
          <line x1={xV(0)} y1={padT} x2={xV(0)} y2={padT + plotH} stroke={gridCol} />
          <polyline fill="none" stroke={mainCol} strokeWidth="2" points={ivPts.join(' ')} />
          {curr.emits && (
            <circle cx={xV(-curr.stoppingPotentialV)} cy={padT + plotH} r="3" fill={altCol} />
          )}
          <circle cx={xV(voltageV)} cy={yI(curr.photocurrentMa)} r="4" fill={mainCol} />
          <text x={xV(0)} y={height - 4} textAnchor="middle" fontSize="7" fill={textCol}>0 V</text>
          <text x={width - padR} y={height - 4} textAnchor="end" fontSize="7" fill={textCol}>+5V</text>
          <text x={padL} y={height - 4} fontSize="7" fill={textCol}>−5V</text>
        </svg>
      </div>
    </div>
  )
}
