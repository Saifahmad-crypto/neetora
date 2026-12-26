import {
  mechanismEnergyAt,
  type MechanismId,
} from '../../data/chemistry/sn1Sn2Data'

interface Sn1Sn2EnergyGraphProps {
  mechanism: MechanismId
  progress: number
  isDark: boolean
}

export function Sn1Sn2EnergyGraph({
  mechanism,
  progress,
  isDark,
}: Sn1Sn2EnergyGraphProps) {
  const width = 300
  const height = 118
  const padL = 24
  const padR = 12
  const padT = 16
  const padB = 22
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const xOf = (p: number) => padL + (p / 100) * plotW
  const yOf = (e: number) => padT + (1 - e) * plotH

  const pts: string[] = []
  for (let p = 0; p <= 100; p += 2) {
    pts.push(`${xOf(p).toFixed(1)},${yOf(mechanismEnergyAt(mechanism, p)).toFixed(1)}`)
  }

  const clamped = Math.max(0, Math.min(100, progress))
  const dotX = xOf(clamped)
  const dotY = yOf(mechanismEnergyAt(mechanism, clamped))

  const strokeCurve = isDark ? '#20A889' : '#087F70'
  const gridColor = isDark ? '#344139' : '#D5DFD9'
  const textColor = isDark ? '#AAB7AE' : '#434D48'
  const peakColor = isDark ? '#E8A87C' : '#B4652A'

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Energy Profile ({mechanism === 'sn2' ? '1-step' : '2-step'})
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          {Math.round(clamped)}%
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`${mechanism.toUpperCase()} potential energy diagram at ${Math.round(clamped)}% progress`}
      >
        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke={gridColor} />
        <line x1={padL} y1={height - padB} x2={width - padR} y2={height - padB} stroke={gridColor} />

        {/* Vertical marker at current progress */}
        <line
          x1={dotX}
          y1={padT}
          x2={dotX}
          y2={height - padB}
          stroke={strokeCurve}
          strokeOpacity="0.32"
          strokeDasharray="2 2"
        />

        {/* Y label */}
        <text
          x={9}
          y={height / 2 - 2}
          textAnchor="middle"
          fontSize="8"
          fill={textColor}
          transform={`rotate(-90 9 ${height / 2 - 2})`}
        >
          Energy
        </text>

        {/* X label */}
        <text
          x={padL + plotW / 2}
          y={height - 5}
          textAnchor="middle"
          fontSize="8"
          fill={textColor}
        >
          Reaction coordinate →
        </text>

        {/* Key feature labels */}
        {mechanism === 'sn2' ? (
          <>
            <text x={xOf(8)} y={yOf(0.34) - 6} fontSize="7.5" fill={textColor}>
              R
            </text>
            <text
              x={xOf(50)}
              y={yOf(mechanismEnergyAt('sn2', 50)) - 6}
              textAnchor="middle"
              fontSize="8"
              fontWeight="600"
              fill={peakColor}
            >
              TS‡
            </text>
            <text x={xOf(92)} y={yOf(0.14) - 6} textAnchor="end" fontSize="7.5" fill={textColor}>
              P
            </text>
          </>
        ) : (
          <>
            <text x={xOf(4)} y={yOf(0.30) - 6} fontSize="7.5" fill={textColor}>
              R
            </text>
            <text
              x={xOf(30)}
              y={yOf(mechanismEnergyAt('sn1', 30)) - 6}
              textAnchor="middle"
              fontSize="8"
              fontWeight="600"
              fill={peakColor}
            >
              TS₁ (RDS)
            </text>
            <text
              x={xOf(52)}
              y={yOf(mechanismEnergyAt('sn1', 52)) + 11}
              textAnchor="middle"
              fontSize="7.2"
              fill={textColor}
            >
              R⁺
            </text>
            <text
              x={xOf(74)}
              y={yOf(mechanismEnergyAt('sn1', 74)) - 6}
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="600"
              fill={peakColor}
            >
              TS₂
            </text>
            <text x={xOf(96)} y={yOf(0.16) - 6} textAnchor="end" fontSize="7.5" fill={textColor}>
              P (±)
            </text>
          </>
        )}

        {/* Energy curve */}
        <polyline
          fill="none"
          stroke={strokeCurve}
          strokeWidth="2.1"
          points={pts.join(' ')}
        />

        {/* Moving dot */}
        <circle
          cx={dotX}
          cy={dotY}
          r="5"
          fill={strokeCurve}
          stroke={isDark ? '#111815' : '#FFFFFF'}
          strokeWidth="1.6"
        />
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
        <span>{mechanism === 'sn2' ? 'Single barrier' : 'TS₁ > TS₂'}</span>
        <span>{mechanism === 'sn2' ? 'No intermediate' : 'Carbocation intermediate'}</span>
      </div>
    </div>
  )
}
