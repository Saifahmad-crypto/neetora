import {
  PRISM_ANGLE_DEG,
  PRISM_MEAN_N,
  computePrismMinimumDeviation,
  computePrismRay,
} from '../../data/physics/rayOpticsData'

interface PrismDeviationGraphProps {
  incidenceDeg: number
  isDark: boolean
}

export function PrismDeviationGraph({
  incidenceDeg,
  isDark,
}: PrismDeviationGraphProps) {
  const width = 300
  const height = 122
  const padL = 30
  const padR = 12
  const padT = 16
  const padB = 22
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const iMin = 28
  const iMax = 85
  const dMin = 35
  const dMax = 65

  const xOf = (i: number) => padL + ((i - iMin) / (iMax - iMin)) * plotW
  const yOf = (d: number) => padT + (1 - (d - dMin) / (dMax - dMin)) * plotH

  const pts: string[] = []
  for (let i = iMin; i <= iMax; i += 1.5) {
    const res = computePrismRay(i, PRISM_MEAN_N, PRISM_ANGLE_DEG)
    if (res.deviationDeg !== null && res.deviationDeg >= dMin && res.deviationDeg <= dMax + 2) {
      pts.push(`${xOf(i).toFixed(1)},${yOf(Math.min(dMax, res.deviationDeg)).toFixed(1)}`)
    }
  }

  const minInfo = computePrismMinimumDeviation(PRISM_MEAN_N, PRISM_ANGLE_DEG)
  const curr = computePrismRay(incidenceDeg, PRISM_MEAN_N, PRISM_ANGLE_DEG)
  const strokeCurve = isDark ? '#20A889' : '#087F70'
  const gridColor = isDark ? '#344139' : '#D5DFD9'
  const textColor = isDark ? '#AAB7AE' : '#434D48'
  const minColor = isDark ? '#E09A63' : '#B4652A'

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Deviation vs Incidence (δ–i)
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          {curr.tir ? 'TIR' : `δ = ${curr.deviationDeg!.toFixed(1)}°`}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Prism deviation curve at incidence angle ${incidenceDeg.toFixed(0)} degrees`}
      >
        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke={gridColor} />
        <line x1={padL} y1={height - padB} x2={width - padR} y2={height - padB} stroke={gridColor} />

        {/* Horizontal min deviation guide */}
        <line
          x1={padL}
          y1={yOf(minInfo.deltaMinDeg)}
          x2={xOf(minInfo.iMinDeg)}
          y2={yOf(minInfo.deltaMinDeg)}
          stroke={minColor}
          strokeDasharray="2 2"
          strokeOpacity="0.65"
        />

        {/* Y ticks */}
        {[40, 50, 60].map((v) => (
          <text
            key={v}
            x={padL - 4}
            y={yOf(v) + 3}
            textAnchor="end"
            fontSize="7.5"
            fill={textColor}
          >
            {v}°
          </text>
        ))}

        {/* X ticks */}
        {[30, 45, 60, 75].map((i) => (
          <text
            key={i}
            x={xOf(i)}
            y={height - 6}
            textAnchor="middle"
            fontSize="7.5"
            fill={textColor}
          >
            {i}°
          </text>
        ))}

        {/* Curve */}
        <polyline fill="none" stroke={strokeCurve} strokeWidth="2" points={pts.join(' ')} />

        {/* Minimum deviation marker */}
        <circle cx={xOf(minInfo.iMinDeg)} cy={yOf(minInfo.deltaMinDeg)} r="3.4" fill={minColor} />
        <text
          x={xOf(minInfo.iMinDeg)}
          y={yOf(minInfo.deltaMinDeg) - 6}
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="600"
          fill={minColor}
        >
          δₘ={minInfo.deltaMinDeg.toFixed(1)}°
        </text>

        {/* Live moving dot */}
        {curr.deviationDeg !== null && (
          <circle
            cx={xOf(Math.max(iMin, Math.min(iMax, incidenceDeg)))}
            cy={yOf(Math.max(dMin, Math.min(dMax, curr.deviationDeg)))}
            r="4.8"
            fill={strokeCurve}
            stroke={isDark ? '#111815' : '#FFFFFF'}
            strokeWidth="1.6"
          />
        )}
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
        <span>At δₘ: i = e = {minInfo.iMinDeg.toFixed(1)}°</span>
        <span>A = {PRISM_ANGLE_DEG}°, n = {PRISM_MEAN_N}</span>
      </div>
    </div>
  )
}
