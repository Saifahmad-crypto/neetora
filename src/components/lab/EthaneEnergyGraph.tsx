import {
  ETHANE_BARRIER_KJ,
  classifyEthaneConformation,
  ethaneEnergyKj,
} from '../../data/chemistry/ethaneData'

interface EthaneEnergyGraphProps {
  dihedralDeg: number
  isDark: boolean
}

export function EthaneEnergyGraph({ dihedralDeg, isDark }: EthaneEnergyGraphProps) {
  const width = 300
  const height = 112
  const padL = 32
  const padR = 12
  const padT = 14
  const padB = 22
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const xOf = (deg: number) => padL + (deg / 360) * plotW
  const yOf = (kj: number) => padT + (1 - kj / ETHANE_BARRIER_KJ) * plotH

  const pts: string[] = []
  for (let d = 0; d <= 360; d += 5) {
    pts.push(`${xOf(d).toFixed(1)},${yOf(ethaneEnergyKj(d)).toFixed(1)}`)
  }

  const currentKj = ethaneEnergyKj(dihedralDeg)
  const label = classifyEthaneConformation(dihedralDeg)
  const dotX = xOf(Math.max(0, Math.min(360, dihedralDeg)))
  const dotY = yOf(currentKj)

  const strokeCurve = isDark ? '#20A889' : '#087F70'
  const gridColor = isDark ? '#344139' : '#D5DFD9'
  const textColor = isDark ? '#AAB7AE' : '#434D48'
  const dotFill = label === 'Eclipsed' ? (isDark ? '#EF7777' : '#C04A42') : strokeCurve

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Potential Energy ({label})
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          {currentKj.toFixed(1)} kJ/mol
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Ethane torsional energy graph at ${Math.round(dihedralDeg)} degrees, ${currentKj.toFixed(1)} kJ/mol`}
      >
        {/* Horizontal reference lines */}
        <line x1={padL} y1={yOf(ETHANE_BARRIER_KJ)} x2={width - padR} y2={yOf(ETHANE_BARRIER_KJ)} stroke={gridColor} strokeDasharray="3 3" />
        <line x1={padL} y1={yOf(0)} x2={width - padR} y2={yOf(0)} stroke={gridColor} />
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke={gridColor} />

        {/* Vertical guide at current angle */}
        <line x1={dotX} y1={padT} x2={dotX} y2={height - padB} stroke={dotFill} strokeOpacity="0.35" strokeDasharray="2 2" />

        {/* Y labels */}
        <text x={padL - 4} y={yOf(ETHANE_BARRIER_KJ) + 3} textAnchor="end" fontSize="8" fill={textColor}>
          12.5
        </text>
        <text x={padL - 4} y={yOf(0) + 3} textAnchor="end" fontSize="8" fill={textColor}>
          0
        </text>

        {/* X labels */}
        {[0, 60, 120, 180, 240, 300, 360].map((tick) => (
          <text
            key={tick}
            x={xOf(tick)}
            y={height - 6}
            textAnchor="middle"
            fontSize="7.5"
            fill={textColor}
          >
            {tick}°
          </text>
        ))}

        {/* Energy curve */}
        <polyline
          fill="none"
          stroke={strokeCurve}
          strokeWidth="2"
          points={pts.join(' ')}
        />

        {/* Live moving dot */}
        <circle cx={dotX} cy={dotY} r="4.8" fill={dotFill} stroke={isDark ? '#111815' : '#FFFFFF'} strokeWidth="1.6" />
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
        <span>Staggered: 0 kJ/mol</span>
        <span>Barrier: ΔE = 12.5 kJ/mol</span>
      </div>
    </div>
  )
}
