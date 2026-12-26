import {
  computePnReadout,
  type PnMode,
} from '../../data/physics/pnJunctionData'

interface PnIvGraphProps {
  mode: PnMode
  voltageV: number
  acPhase: number
  isDark: boolean
}

export function PnIvGraph({ mode, voltageV, acPhase, isDark }: PnIvGraphProps) {
  const width = 300
  const height = 114
  const padL = 24
  const padR = 10
  const padT = 14
  const padB = 20
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const gridColor = isDark ? '#344139' : '#D5DFD9'
  const textColor = isDark ? '#AAB7AE' : '#434D48'
  const mainCol = isDark ? '#20A889' : '#087F70'
  const altCol = isDark ? '#E09A63' : '#B4652A'

  if (mode === 'diode') {
    const vMin = -5.0
    const vMax = 1.15
    const xOf = (v: number) => padL + ((v - vMin) / (vMax - vMin)) * plotW
    const yZero = padT + plotH * 0.78
    const yOf = (iMa: number) => {
      if (iMa >= 0) return yZero - Math.min(1, iMa / 75) * (yZero - padT - 4)
      return yZero + Math.min(1, Math.abs(iMa) / 0.25) * (height - padB - yZero - 4)
    }

    const pts: string[] = []
    for (let v = vMin; v <= vMax; v += 0.1) {
      const r = computePnReadout(v)
      pts.push(`${xOf(v).toFixed(1)},${yOf(r.currentMa).toFixed(1)}`)
    }
    const curr = computePnReadout(voltageV)
    const dotX = xOf(Math.max(vMin, Math.min(vMax, voltageV)))
    const dotY = yOf(curr.currentMa)

    return (
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            I–V Characteristics (Si)
          </span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {curr.currentMa >= 0
              ? `${curr.currentMa.toFixed(1)} mA`
              : `${(curr.currentMa * 1000).toFixed(0)} µA`}
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="PN Junction I-V curve">
          <line x1={padL} y1={yZero} x2={width - padR} y2={yZero} stroke={gridColor} />
          <line x1={xOf(0)} y1={padT} x2={xOf(0)} y2={height - padB} stroke={gridColor} />

          {/* Knee guide at 0.7V */}
          <line x1={xOf(0.7)} y1={padT} x2={xOf(0.7)} y2={yZero} stroke={altCol} strokeDasharray="2 2" strokeOpacity="0.65" />
          <text x={xOf(0.7)} y={yZero + 10} textAnchor="middle" fontSize="6.8" fill={altCol}>0.7V</text>

          <polyline fill="none" stroke={mainCol} strokeWidth="2" points={pts.join(' ')} />
          <circle cx={dotX} cy={dotY} r="4.5" fill={mainCol} stroke={isDark ? '#111815' : '#FFFFFF'} strokeWidth="1.5" />

          <text x={xOf(-4)} y={yZero + 10} fontSize="6.8" fill={textColor}>−4V</text>
          <text x={xOf(-2)} y={yZero + 10} fontSize="6.8" fill={textColor}>−2V</text>
          <text x={xOf(0) - 4} y={padT + 6} textAnchor="end" fontSize="6.8" fill={textColor}>I (mA)</text>
        </svg>
      </div>
    )
  }

  // Half-wave / Full-wave rectifier waveform
  const midY = padT + plotH * 0.52
  const amp = plotH * 0.36
  const inPts: string[] = []
  const outPts: string[] = []
  const steps = 64
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const ph = t * Math.PI * 4
    const x = padL + t * plotW
    const s = Math.sin(ph)
    const out = mode === 'half-wave' ? Math.max(0, s) : Math.abs(s)
    inPts.push(`${x.toFixed(1)},${(midY - s * amp).toFixed(1)}`)
    outPts.push(`${x.toFixed(1)},${(midY - out * amp).toFixed(1)}`)
  }
  const phMod = ((acPhase % (Math.PI * 4)) + Math.PI * 4) % (Math.PI * 4)
  const cursorX = padL + (phMod / (Math.PI * 4)) * plotW
  const currS = Math.sin(phMod)
  const currOut = mode === 'half-wave' ? Math.max(0, currS) : Math.abs(currS)

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          {mode === 'half-wave' ? 'Half-Wave Output' : 'Full-Wave Output'}
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          {currOut > 0.05 ? 'Conducting' : 'Blocked'}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Rectifier input and output waveform">
        <line x1={padL} y1={midY} x2={width - padR} y2={midY} stroke={gridColor} />
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke={gridColor} />
        <polyline fill="none" stroke={textColor} strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 2" points={inPts.join(' ')} />
        <polyline fill="none" stroke={mainCol} strokeWidth="2.1" points={outPts.join(' ')} />
        <line x1={cursorX} y1={padT} x2={cursorX} y2={height - padB} stroke={altCol} strokeOpacity="0.45" strokeDasharray="2 2" />
        <circle cx={cursorX} cy={midY - currOut * amp} r="4.2" fill={mainCol} stroke={isDark ? '#111815' : '#FFFFFF'} strokeWidth="1.4" />
        <text x={width - padR} y={height - 4} textAnchor="end" fontSize="6.8" fill={textColor}>Time →</text>
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
        <span>Dashed: AC input</span>
        <span>Solid: DC output</span>
      </div>
    </div>
  )
}
