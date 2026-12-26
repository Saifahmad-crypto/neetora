import {
  fillMoElectrons,
  type MoMoleculeSpec,
} from '../../data/chemistry/moData'

interface MoDiagramProps {
  molecule: MoMoleculeSpec
  electronsFilled: number
  isDark: boolean
}

export function MoDiagram({
  molecule,
  electronsFilled,
  isDark,
}: MoDiagramProps) {
  const width = 300
  const height = 186
  const state = fillMoElectrons(molecule.usesPiBelowSigma, electronsFilled)

  const rankToY = (rank: number) => 164 - rank * 20
  const textCol = isDark ? '#F1F5F2' : '#171B1A'
  const mutedCol = isDark ? '#8E9D95' : '#58665E'
  const lineCol = isDark ? '#4B5B53' : '#A9B8B0'
  const activeCol = isDark ? '#20A889' : '#087F70'
  const antiCol = isDark ? '#E09A63' : '#B4652A'

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          MO Energy Diagram ({molecule.formula})
        </span>
        <span className="text-[10px] font-medium text-[#087F70] dark:text-[#20A889]">
          {molecule.usesPiBelowSigma ? 'π2p < σ2p₂' : 'σ2p₂ < π2p'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`${molecule.formula} molecular orbital energy level diagram`}
      >
        {/* Energy axis */}
        <line x1={18} y1={172} x2={18} y2={12} stroke={lineCol} strokeWidth="1.2" />
        <text x={11} y={96} fontSize="7.5" fill={mutedCol} textAnchor="middle" transform="rotate(-90 11 96)">
          Energy ↑
        </text>

        {state.levels.map((lvl) => {
          const y = rankToY(lvl.energyRank)
          const isPair = Boolean(lvl.degenerateGroup)
          const xStart = isPair ? (lvl.pairIndex === 0 ? 78 : 168) : 122
          const boxW = 54
          const c = state.counts[lvl.id]
          const isActive = lvl.id === state.activeLevelId && electronsFilled > 0
          const stroke = isActive ? (lvl.antibonding ? antiCol : activeCol) : lineCol

          return (
            <g key={lvl.id}>
              <line
                x1={xStart}
                y1={y}
                x2={xStart + boxW}
                y2={y}
                stroke={stroke}
                strokeWidth={isActive ? 2.4 : 1.5}
              />
              {/* Label */}
              <text
                x={isPair ? (lvl.pairIndex === 0 ? xStart - 4 : xStart + boxW + 4) : xStart + boxW + 6}
                y={y + 3}
                textAnchor={isPair ? (lvl.pairIndex === 0 ? 'end' : 'start') : 'start'}
                fontSize="8"
                fontWeight={isActive ? '700' : '500'}
                fill={isActive ? (lvl.antibonding ? antiCol : activeCol) : textCol}
              >
                {lvl.label}
              </text>

              {/* Up / Down electron arrows */}
              {c >= 1 && (
                <text
                  x={xStart + boxW * 0.36}
                  y={y - 2.5}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={lvl.antibonding ? antiCol : activeCol}
                >
                  ↑
                </text>
              )}
              {c >= 2 && (
                <text
                  x={xStart + boxW * 0.64}
                  y={y - 2.5}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={lvl.antibonding ? antiCol : activeCol}
                >
                  ↓
                </text>
              )}
            </g>
          )
        })}
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
        <span>Bonding (N_b): {state.bondingCount}</span>
        <span>Antibonding (N_a): {state.antibondingCount}</span>
      </div>
    </div>
  )
}
