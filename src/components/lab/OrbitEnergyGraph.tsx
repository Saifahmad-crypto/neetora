import type { OrbitReadout } from '../../data/physics/orbitData'

interface OrbitEnergyGraphProps {
  orbit: OrbitReadout
  isDark: boolean
}

export function OrbitEnergyGraph({ orbit, isDark }: OrbitEnergyGraphProps) {
  const width = 300
  const height = 104
  const padL = 26
  const padR = 12
  const padT = 14
  const padB = 18
  const plotW = width - padL - padR
  const plotH = height - padT - padB
  const zeroY = padT + plotH * 0.56

  const barScale = plotH * 0.42 // 1.0 unit of GMm/r0
  const yOf = (val: number) => zeroY - Math.max(-1.05, Math.min(1.4, val)) * barScale

  const gridCol = isDark ? '#344139' : '#D5DFD9'
  const textCol = isDark ? '#AAB7AE' : '#434D48'
  const keCol = isDark ? '#20A889' : '#087F70'
  const peCol = isDark ? '#CF6B62' : '#B24A42'
  const teCol = isDark ? '#E09A63' : '#B4652A'

  const bars = [
    { label: 'KE', val: orbit.keNorm, color: keCol, x: padL + plotW * 0.16 },
    { label: 'PE', val: orbit.peNorm, color: peCol, x: padL + plotW * 0.46 },
    { label: 'E_total', val: orbit.totalENorm, color: teCol, x: padL + plotW * 0.76 },
  ]
  const barW = 36

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Energy (units of GMm/r₀)
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          {orbit.totalENorm < -0.01
            ? 'Bound (E < 0)'
            : orbit.totalENorm > 0.01
              ? 'Unbound (E > 0)'
              : 'Escape (E = 0)'}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Satellite kinetic, potential, and total energy bars">
        <line x1={padL} y1={zeroY} x2={width - padR} y2={zeroY} stroke={gridCol} strokeWidth="1.2" />
        <text x={padL - 4} y={zeroY + 3} textAnchor="end" fontSize="7.5" fill={textCol}>0</text>

        {bars.map((b) => {
          const yTop = b.val >= 0 ? yOf(b.val) : zeroY
          const h = Math.max(2, Math.abs(yOf(b.val) - zeroY))
          return (
            <g key={b.label}>
              <rect
                x={b.x}
                y={yTop}
                width={barW}
                height={h}
                rx="4"
                fill={b.color}
                fillOpacity="0.88"
              />
              <text x={b.x + barW / 2} y={height - 4} textAnchor="middle" fontSize="7.5" fontWeight="600" fill={textCol}>
                {b.label}
              </text>
              <text
                x={b.x + barW / 2}
                y={b.val >= 0 ? yTop - 3 : yTop + h + 9}
                textAnchor="middle"
                fontSize="7"
                fontWeight="600"
                fill={b.color}
              >
                {b.val >= 0 ? `+${b.val.toFixed(2)}` : b.val.toFixed(2)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
