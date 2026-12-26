import {
  activeActivationEnergy,
  effectiveFractionPct,
  maxwellDistribution,
} from '../../data/chemistry/collisionData'

interface CollisionEnergyGraphProps {
  tempK: number
  catalystOn: boolean
  isDark: boolean
}

export function CollisionEnergyGraph({
  tempK,
  catalystOn,
  isDark,
}: CollisionEnergyGraphProps) {
  const width = 300
  const height = 108
  const padL = 22
  const padR = 10
  const padT = 14
  const padB = 20
  const plotW = width - padL - padR
  const plotH = height - padT - padB
  const eMax = 110

  const ea = activeActivationEnergy(catalystOn)
  const frac = effectiveFractionPct(tempK, ea)

  const samples: { e: number; y: number }[] = []
  let peak = 0.01
  for (let e = 0; e <= eMax; e += 2) {
    const val = maxwellDistribution(e, tempK)
    if (val > peak) peak = val
    samples.push({ e, y: val })
  }
  const yScale = Math.max(peak * 1.15, 0.36)

  const xOf = (e: number) => padL + (e / eMax) * plotW
  const yOf = (v: number) => padT + (1 - Math.min(1, v / yScale)) * plotH

  const linePts = samples.map((s) => `${xOf(s.e).toFixed(1)},${yOf(s.y).toFixed(1)}`).join(' ')
  const shadeSamples = samples.filter((s) => s.e >= ea)
  const shadePts =
    shadeSamples.length > 0
      ? [
          `${xOf(ea).toFixed(1)},${(padT + plotH).toFixed(1)}`,
          ...shadeSamples.map((s) => `${xOf(s.e).toFixed(1)},${yOf(s.y).toFixed(1)}`),
          `${xOf(eMax).toFixed(1)},${(padT + plotH).toFixed(1)}`,
        ].join(' ')
      : ''

  const gridCol = isDark ? '#344139' : '#D5DFD9'
  const textCol = isDark ? '#AAB7AE' : '#434D48'
  const mainCol = isDark ? '#20A889' : '#087F70'
  const eaCol = isDark ? '#E09A63' : '#B4652A'

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Energy Distribution (T = {tempK} K)
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          E ≥ Eₐ: {frac.toFixed(1)}%
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Maxwell-Boltzmann energy distribution at ${tempK} K with activation energy ${ea} kJ/mol`}
      >
        <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke={gridCol} />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={gridCol} />

        {shadePts && <polygon points={shadePts} fill={eaCol} fillOpacity="0.24" />}
        <polyline fill="none" stroke={mainCol} strokeWidth="2" points={linePts} />

        <line
          x1={xOf(ea)}
          y1={padT}
          x2={xOf(ea)}
          y2={padT + plotH}
          stroke={eaCol}
          strokeWidth="1.6"
          strokeDasharray="3 2"
        />
        <text x={xOf(ea) + 3} y={padT + 8} fontSize="7.5" fontWeight="600" fill={eaCol}>
          Eₐ={ea} kJ/mol
        </text>
        <text x={width - padR} y={height - 5} textAnchor="end" fontSize="7" fill={textCol}>
          Kinetic Energy →
        </text>
      </svg>
    </div>
  )
}
