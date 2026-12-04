import type { PlantStage } from '../../services/forestService'

interface ForestPlantSvgProps {
  stage: PlantStage
  wilted?: boolean
  size?: number
}

export function ForestPlantSvg({
  stage,
  wilted = false,
  size = 56,
}: ForestPlantSvgProps) {
  const leafColor = wilted ? '#b45309' : '#10b981'
  const darkLeaf = wilted ? '#92400e' : '#059669'
  const stemColor = wilted ? '#78350f' : '#15803d'
  const soilColor = '#78350f'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${
        wilted ? 'forest-wilted' : 'forest-sway'
      }`}
    >
      {/* Soil mound */}
      <ellipse cx="32" cy="54" rx="18" ry="4.5" fill={soilColor} opacity="0.35" />
      <path d="M18 54c4-5 24-5 28 0H18Z" fill={soilColor} opacity="0.7" />

      {stage === 'seed' && (
        <g className="forest-pop">
          <ellipse cx="32" cy="48" rx="6" ry="4.5" fill="#92400e" />
          <path
            d="M32 43.5c0-3 2-5 4.5-6"
            stroke={leafColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {stage === 'sprout' && (
        <g className="forest-pop">
          <path
            d={wilted ? 'M32 52c0-7 4-11 7-13' : 'M32 52V35'}
            stroke={stemColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <ellipse
            cx={wilted ? 26 : 25}
            cy={wilted ? 40 : 35}
            rx="6.5"
            ry="3.5"
            transform={wilted ? 'rotate(25 26 40)' : 'rotate(-24 25 35)'}
            fill={leafColor}
          />
          <ellipse
            cx={wilted ? 39 : 39}
            cy={wilted ? 42 : 35}
            rx="6.5"
            ry="3.5"
            transform={wilted ? 'rotate(35 39 42)' : 'rotate(24 39 35)'}
            fill={darkLeaf}
          />
        </g>
      )}

      {stage === 'plant' && (
        <g className="forest-pop">
          <path
            d={wilted ? 'M32 52c1-11 5-16 9-20' : 'M32 52V24'}
            stroke={stemColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse cx="23" cy="39" rx="8" ry="4" transform="rotate(-25 23 39)" fill={leafColor} />
          <ellipse cx="41" cy="36" rx="8" ry="4" transform="rotate(25 41 36)" fill={darkLeaf} />
          <ellipse cx="25" cy="27" rx="7" ry="3.8" transform="rotate(-20 25 27)" fill={darkLeaf} />
          <ellipse cx="39" cy="25" rx="7" ry="3.8" transform="rotate(20 39 25)" fill={leafColor} />
          <circle cx="32" cy="21" r="4.5" fill={leafColor} />
        </g>
      )}

      {stage === 'tree' && (
        <g className="forest-pop">
          {/* Trunk */}
          <path
            d="M29 52V31h6v21h-6Z"
            fill="#78350f"
          />
          <path
            d="M32 35l-8-7M32 33l8-6"
            stroke="#78350f"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Canopy */}
          <circle cx="22" cy="26" r="10" fill={darkLeaf} />
          <circle cx="42" cy="26" r="10" fill={darkLeaf} />
          <circle cx="32" cy="18" r="12" fill={leafColor} />
          <circle cx="32" cy="27" r="9" fill={leafColor} opacity="0.9" />
        </g>
      )}
    </svg>
  )
}
