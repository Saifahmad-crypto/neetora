import type { ConcSample } from '../../data/chemistry/leChatelierData'

interface LeChatelierGraphProps {
  history: ConcSample[]
  shiftLabel: string
  isDark: boolean
}

export function LeChatelierGraph({
  history,
  shiftLabel,
  isDark,
}: LeChatelierGraphProps) {
  const width = 300
  const height = 108
  const padL = 22
  const padR = 10
  const padT = 14
  const padB = 20
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const gridCol = isDark ? '#344139' : '#D5DFD9'
  const textCol = isDark ? '#AAB7AE' : '#434D48'
  const n2Col = isDark ? '#6A98C4' : '#3E6B96'
  const h2Col = isDark ? '#AAB7AE' : '#58665E'
  const nh3Col = isDark ? '#20A889' : '#087F70'

  const len = Math.max(1, history.length - 1)
  const xOf = (i: number) => padL + (i / len) * plotW
  const yOf = (v: number) => padT + (1 - Math.max(0, Math.min(1.05, v)) / 1.05) * plotH

  const ptsOf = (key: keyof ConcSample) =>
    history.map((s, i) => `${xOf(i).toFixed(1)},${yOf(s[key]).toFixed(1)}`).join(' ')

  return (
    <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
      <div className="mb-1 flex items-center justify-between text-[10.5px]">
        <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Concentration vs Time
        </span>
        <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
          {shiftLabel}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Le Chatelier concentration versus time graph">
        <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke={gridCol} />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={gridCol} />
        {history.length > 1 && (
          <>
            <polyline fill="none" stroke={n2Col} strokeWidth="1.8" points={ptsOf('n2')} />
            <polyline fill="none" stroke={h2Col} strokeWidth="1.6" strokeDasharray="3 2" points={ptsOf('h2')} />
            <polyline fill="none" stroke={nh3Col} strokeWidth="2.1" points={ptsOf('nh3')} />
          </>
        )}
        <text x={width - padR} y={height - 4} textAnchor="end" fontSize="7" fill={textCol}>Time →</text>
      </svg>

      <div className="mt-1 flex items-center justify-between text-[10px] font-semibold">
        <span style={{ color: n2Col }}>N₂</span>
        <span style={{ color: h2Col }}>H₂ (dashed)</span>
        <span style={{ color: nh3Col }}>NH₃</span>
      </div>
    </div>
  )
}
