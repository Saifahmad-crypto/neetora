interface ActivityHeatmapProps {
  /** Map of YYYY-MM-DD -> questions solved */
  dailyCounts: Record<string, number>
}

export function ActivityHeatmap({ dailyCounts }: ActivityHeatmapProps) {
  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (27 - i))
    const key = d.toISOString().slice(0, 10)
    return { key, count: dailyCounts[key] ?? 0 }
  })

  const getColor = (c: number) => {
    if (c === 0) return 'bg-slate-100 dark:bg-slate-800'
    if (c < 15) return 'bg-emerald-200 dark:bg-emerald-900'
    if (c < 40) return 'bg-emerald-400 dark:bg-emerald-700'
    return 'bg-emerald-600 dark:bg-emerald-500'
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d152a]">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          28-Day Study Activity
        </h4>
        <span className="text-[11px] text-slate-400">Less → More</span>
      </div>
      <div className="mt-3 grid grid-cols-14 gap-1.5">
        {days.map((d) => (
          <div
            key={d.key}
            title={`${d.key}: ${d.count} Qs`}
            className={`h-4 w-4 rounded-sm ${getColor(d.count)}`}
          />
        ))}
      </div>
    </div>
  )
}
