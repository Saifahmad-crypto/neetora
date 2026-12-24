import { useMemo } from 'react'
import { Award } from 'lucide-react'

function countKeys(key: string): number {
  try {
    const raw = localStorage.getItem(key)
    return raw ? Object.keys(JSON.parse(raw) as Record<string, unknown>).length : 0
  } catch {
    return 0
  }
}

const BADGES = [
  { label: 'First 10 Qs', target: 10 },
  { label: 'Half-Century 50', target: 50 },
  { label: 'Century 100', target: 100 },
  { label: 'Pro 250', target: 250 },
  { label: 'Legend 500', target: 500 },
]

export function MilestoneBadgesCard() {
  const totalSolved = useMemo(
    () =>
      countKeys('neetora_phyhack_answers') +
      countKeys('neetora_jee_answers') +
      countKeys('neetora_sheets_answers'),
    [],
  )

  return (
    <div className="rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-[#20A889]">
          <Award className="h-4 w-4" /> Milestone Badges
        </span>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {totalSolved} Qs solved
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {BADGES.map((b) => {
          const unlocked = totalSolved >= b.target
          return (
            <span
              key={b.label}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                unlocked
                  ? 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              {unlocked ? 'ðŸ… ' : 'ðŸ”’ '}
              {b.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}
