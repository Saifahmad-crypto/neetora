import {
  computeGeneratorAtAngle,
  type GeneratorParams,
} from '../../data/physics/emiData'

interface EmiGraphsProps {
  params: GeneratorParams
  angleDeg: number
  isDark: boolean
}

export function EmiGraphs({ params, angleDeg, isDark }: EmiGraphsProps) {
  const width = 300
  const height = 104
  const padL = 36
  const padR = 10
  const padT = 14
  const padB = 18
  const plotW = width - padL - padR
  const plotH = height - padT - padB
  const midY = padT + plotH / 2

  const { maxFlux, maxEmf, flux, emf } = computeGeneratorAtAngle(params, angleDeg)
  const safeMaxF = Math.max(maxFlux, 1e-4)
  const safeMaxE = Math.max(maxEmf, 1e-4)

  const xOf = (deg: number) => padL + (deg / 360) * plotW
  const yOf = (val: number, max: number) => midY - (val / max) * (plotH / 2 - 2)

  const fluxPts: string[] = []
  const emfPts: string[] = []
  for (let d = 0; d <= 360; d += 6) {
    const rad = (d * Math.PI) / 180
    fluxPts.push(`${xOf(d).toFixed(1)},${yOf(Math.cos(rad) * safeMaxF, safeMaxF).toFixed(1)}`)
    emfPts.push(`${xOf(d).toFixed(1)},${yOf(Math.sin(rad) * safeMaxE, safeMaxE).toFixed(1)}`)
  }

  const normDeg = ((angleDeg % 360) + 360) % 360
  const cx = xOf(normDeg)
  const fluxColor = isDark ? '#7490A8' : '#5B758C'
  const emfColor = isDark ? '#20A889' : '#087F70'
  const gridColor = isDark ? '#344139' : '#D5DFD9'
  const textColor = isDark ? '#AAB7AE' : '#434D48'

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#5B758C] dark:text-[#7490A8]">
          Φ = {flux.toFixed(1)} Wb
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          emf = {emf.toFixed(1)} V
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Synced flux and emf graphs at ${Math.round(normDeg)} degrees`}
      >
        <line x1={padL} y1={midY} x2={width - padR} y2={midY} stroke={gridColor} />
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke={gridColor} />
        <line x1={cx} y1={padT} x2={cx} y2={height - padB} stroke={gridColor} strokeDasharray="2 2" />

        {[0, 90, 180, 270, 360].map((tick) => (
          <text key={tick} x={xOf(tick)} y={height - 4} textAnchor="middle" fontSize="7.5" fill={textColor}>
            {tick}°
          </text>
        ))}

        <text x={padL - 4} y={padT + 4} textAnchor="end" fontSize="7" fill={textColor}>
          +max
        </text>
        <text x={padL - 4} y={height - padB} textAnchor="end" fontSize="7" fill={textColor}>
          −max
        </text>

        <polyline fill="none" stroke={fluxColor} strokeWidth="1.75" strokeDasharray="4 2" points={fluxPts.join(' ')} />
        <polyline fill="none" stroke={emfColor} strokeWidth="2" points={emfPts.join(' ')} />

        <circle cx={cx} cy={yOf(flux, safeMaxF)} r="3.6" fill={fluxColor} stroke={isDark ? '#111815' : '#FFFFFF'} strokeWidth="1.2" />
        <circle cx={cx} cy={yOf(emf, safeMaxE)} r="4.2" fill={emfColor} stroke={isDark ? '#111815' : '#FFFFFF'} strokeWidth="1.4" />
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
        <span>Dashed: Flux (cos)</span>
        <span>Solid: emf (sin)</span>
      </div>
    </div>
  )
}
