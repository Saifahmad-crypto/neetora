import type { ShmState } from '../../data/physics/shmWavesData'

interface ShmGraphsProps {
  shm: ShmState
  isDark: boolean
}

export function ShmGraphs({ shm, isDark }: ShmGraphsProps) {
  const width = 300
  const height = 104
  const padL = 22
  const padR = 10
  const padT = 12
  const padB = 18
  const plotW = width - padL - padR
  const plotH = height - padT - padB
  const midY = padT + plotH / 2
  const ampY = plotH * 0.42

  const phaseMod = ((shm.phaseRad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  const xOf = (ph: number) => padL + (ph / (2 * Math.PI)) * plotW

  const xPts: string[] = []
  const vPts: string[] = []
  const aPts: string[] = []
  for (let i = 0; i <= 48; i++) {
    const ph = (i / 48) * 2 * Math.PI
    const px = xOf(ph).toFixed(1)
    xPts.push(`${px},${(midY - Math.cos(ph) * ampY).toFixed(1)}`)
    vPts.push(`${px},${(midY + Math.sin(ph) * ampY).toFixed(1)}`)
    aPts.push(`${px},${(midY + Math.cos(ph) * ampY).toFixed(1)}`)
  }

  const gridColor = isDark ? '#344139' : '#D5DFD9'
  const textColor = isDark ? '#AAB7AE' : '#434D48'
  const xCol = isDark ? '#20A889' : '#087F70'
  const vCol = isDark ? '#E09A63' : '#B4652A'
  const aCol = isDark ? '#CF6B62' : '#A6463E'

  const kePct = shm.te > 0 ? Math.min(100, (shm.ke / shm.te) * 100) : 0
  const pePct = shm.te > 0 ? Math.min(100, (shm.pe / shm.te) * 100) : 0

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-1 flex items-center justify-between text-[10px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            Synced x, v, a vs ωt
          </span>
          <div className="flex items-center gap-2 font-semibold">
            <span style={{ color: xCol }}>x</span>
            <span style={{ color: vCol }}>v</span>
            <span style={{ color: aCol }}>a</span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          role="img"
          aria-label="Synchronized SHM displacement, velocity, and acceleration graph"
        >
          <line x1={padL} y1={midY} x2={width - padR} y2={midY} stroke={gridColor} />
          <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke={gridColor} />
          <line
            x1={xOf(phaseMod)}
            y1={padT}
            x2={xOf(phaseMod)}
            y2={height - padB}
            stroke={xCol}
            strokeOpacity="0.35"
            strokeDasharray="2 2"
          />

          <polyline fill="none" stroke={xCol} strokeWidth="1.9" points={xPts.join(' ')} />
          <polyline fill="none" stroke={vCol} strokeWidth="1.5" strokeDasharray="3 2" points={vPts.join(' ')} />
          <polyline fill="none" stroke={aCol} strokeWidth="1.5" strokeOpacity="0.85" points={aPts.join(' ')} />

          <circle cx={xOf(phaseMod)} cy={midY - Math.cos(phaseMod) * ampY} r="3.6" fill={xCol} />
          <circle cx={xOf(phaseMod)} cy={midY + Math.sin(phaseMod) * ampY} r="3.2" fill={vCol} />
          <circle cx={xOf(phaseMod)} cy={midY + Math.cos(phaseMod) * ampY} r="3.2" fill={aCol} />

          <text x={padL} y={height - 4} fontSize="7" fill={textColor}>0</text>
          <text x={xOf(Math.PI)} y={height - 4} textAnchor="middle" fontSize="7" fill={textColor}>π</text>
          <text x={width - padR} y={height - 4} textAnchor="end" fontSize="7" fill={textColor}>2π</text>
        </svg>
      </div>

      {/* Live Energy bar breakdown */}
      <div className="space-y-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 text-[10px] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          <span>Energy (KE + PE = {shm.te.toFixed(2)} J)</span>
          <span className="text-[#087F70] dark:text-[#20A889]">Constant</span>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#DCE6E0] dark:bg-[#222D27]">
          <div style={{ width: `${kePct}%`, backgroundColor: xCol }} />
          <div style={{ width: `${pePct}%`, backgroundColor: vCol }} />
        </div>
        <div className="flex items-center justify-between text-[#434D48] dark:text-[#AAB7AE]">
          <span>KE: {shm.ke.toFixed(2)} J ({Math.round(kePct)}%)</span>
          <span>PE: {shm.pe.toFixed(2)} J ({Math.round(pePct)}%)</span>
        </div>
      </div>
    </div>
  )
}
