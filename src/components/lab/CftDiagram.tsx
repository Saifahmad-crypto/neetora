import {
  computeCftFilling,
  type CftField,
  type CftGeometry,
} from '../../data/chemistry/cftData'

interface CftDiagramProps {
  geometry: CftGeometry
  field: CftField
  dCount: number
  isDark: boolean
}

export function CftDiagram({ geometry, field, dCount, isDark }: CftDiagramProps) {
  const width = 300
  const height = 132
  const res = computeCftFilling(geometry, field, dCount)
  const isOct = geometry === 'octahedral'

  const midY = 66
  const upperY = 30
  const lowerY = 102

  const textCol = isDark ? '#F1F5F2' : '#171B1A'
  const mutedCol = isDark ? '#8E9D95' : '#58665E'
  const lineCol = isDark ? '#4B5B53' : '#A9B8B0'
  const lowCol = isDark ? '#20A889' : '#087F70'
  const upCol = isDark ? '#E09A63' : '#B4652A'

  const drawRow = (counts: number[], y: number, color: string, label: string, energyText: string) => {
    const boxW = 34
    const gap = 8
    const totalW = counts.length * boxW + (counts.length - 1) * gap
    const startX = 152 - totalW / 2
    return (
      <g>
        {counts.map((c, i) => {
          const x = startX + i * (boxW + gap)
          return (
            <g key={i}>
              <line x1={x} y1={y} x2={x + boxW} y2={y} stroke={color} strokeWidth="2.1" />
              {c >= 1 && (
                <text x={x + boxW * 0.34} y={y - 3} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={color}>
                  ↑
                </text>
              )}
              {c >= 2 && (
                <text x={x + boxW * 0.66} y={y - 3} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={color}>
                  ↓
                </text>
              )}
            </g>
          )
        })}
        <text x={startX - 8} y={y + 3} textAnchor="end" fontSize="9.5" fontWeight="700" fill={color}>
          {label}
        </text>
        <text x={startX + totalW + 8} y={y + 3} textAnchor="start" fontSize="8" fill={mutedCol}>
          {energyText}
        </text>
      </g>
    )
  }

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          {isOct ? 'Octahedral Splitting (Δ₀)' : 'Tetrahedral Splitting (Δₜ)'}
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          {res.configLabel}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Crystal field splitting diagram for d${dCount} in ${geometry} field`}
      >
        {/* Barycenter dashed reference */}
        <line x1={38} y1={midY} x2={width - 20} y2={midY} stroke={lineCol} strokeDasharray="3 3" strokeOpacity="0.7" />
        <text x={32} y={midY + 3} textAnchor="end" fontSize="7" fill={mutedCol}>0</text>

        {/* Energy axis */}
        <line x1={18} y1={120} x2={18} y2={14} stroke={lineCol} strokeWidth="1.2" />
        <text x={11} y={66} fontSize="7" fill={mutedCol} textAnchor="middle" transform="rotate(-90 11 66)">
          Energy ↑
        </text>

        {drawRow(res.upperCounts, upperY, upCol, res.upperLabel, isOct ? '+0.6 Δ₀' : '+0.4 Δₜ')}
        {drawRow(res.lowerCounts, lowerY, lowCol, res.lowerLabel, isOct ? '−0.4 Δ₀' : '−0.6 Δₜ')}

        <text x={width - 8} y={midY - 3} textAnchor="end" fontSize="6.8" fill={textCol} opacity="0.6">
          Barycentre
        </text>
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
        <span>CFSE: {res.cfseLabel}</span>
        <span>μ = {res.magneticMomentBM.toFixed(2)} BM ({res.unpaired} unpaired)</span>
      </div>
    </div>
  )
}
