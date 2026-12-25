import { useEffect, useMemo, useRef, useState } from 'react'

interface ActivityHeatmapProps {
  /** Map of YYYY-MM-DD -> questions / study activities count */
  dailyCounts: Record<string, number>
  /** Optional year label shown on the right pill (defaults to current year) */
  year?: number
}

interface DayCell {
  key: string
  date: Date
  count: number
  isFuture: boolean
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getCellClass(count: number, isFuture: boolean): string {
  if (isFuture) return 'bg-transparent'
  if (count === 0) return 'bg-[#ebedf0] dark:bg-[#222D27]'
  if (count < 10) return 'bg-[#9be9a8] dark:bg-[#174D3C]'
  if (count < 25) return 'bg-[#40c463] dark:bg-[#1E7A5D]'
  if (count < 50) return 'bg-[#30a14e] dark:bg-[#20A889]'
  return 'bg-[#216e39] dark:bg-[#42D392]'
}

function formatTooltipDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function ActivityHeatmap({ dailyCounts, year }: ActivityHeatmapProps) {
  const [hovered, setHovered] = useState<DayCell | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const displayYear = year ?? new Date().getFullYear()

  const { weeks, monthLabels, totalCount, activeDays } = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // End on Saturday of the current week so columns stay neatly aligned
    const end = new Date(today)
    end.setDate(end.getDate() + (6 - end.getDay()))

    // 53 full weeks (Sun-Sat)
    const start = new Date(end)
    start.setDate(start.getDate() - (53 * 7 - 1))

    const builtWeeks: DayCell[][] = []
    const labels: Array<{ weekIndex: number; label: string }> = []
    let lastMonth = -1
    let sum = 0
    let active = 0

    const cursor = new Date(start)
    for (let w = 0; w < 53; w++) {
      const week: DayCell[] = []
      for (let d = 0; d < 7; d++) {
        const key = toDateKey(cursor)
        const isFuture = cursor > today
        const count = isFuture ? 0 : (dailyCounts[key] ?? 0)
        if (!isFuture && count > 0) {
          sum += count
          active += 1
        }
        week.push({ key, date: new Date(cursor), count, isFuture })
        cursor.setDate(cursor.getDate() + 1)
      }

      const firstOfWeekMonth = week[0].date.getMonth()
      if (firstOfWeekMonth !== lastMonth) {
        if (labels.length === 0 || w - labels[labels.length - 1].weekIndex >= 3) {
          labels.push({ weekIndex: w, label: MONTH_NAMES[firstOfWeekMonth] })
          lastMonth = firstOfWeekMonth
        }
      }
      builtWeeks.push(week)
    }

    return { weeks: builtWeeks, monthLabels: labels, totalCount: sum, activeDays: active }
  }, [dailyCounts])

  useEffect(() => {
    const el = scrollRef.current
    if (el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth
    }
  }, [weeks])

  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-[#D5DFD9] bg-white p-3.5 sm:p-4 dark:border-[#344139] dark:bg-[#19221E]">
      {/* Header row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            <span className="tabular-nums">{totalCount.toLocaleString()}</span> study activities in the last year
          </h4>
          <p className="mt-0.5 text-[11px] text-[#626B67] dark:text-[#849188]">
            {hovered
              ? `${hovered.count} ${hovered.count === 1 ? 'activity' : 'activities'} on ${formatTooltipDate(hovered.date)}`
              : `${activeDays} active ${activeDays === 1 ? 'day' : 'days'} recorded`}
          </p>
        </div>
        <span className="rounded-md bg-[#087F70] px-3 py-1 text-xs font-semibold text-white dark:bg-[#20A889] dark:text-[#111815]">
          {displayYear}
        </span>
      </div>

      {/* Scrollable grid frame (prevents horizontal overflow on mobile; auto-scrolls to latest month) */}
      <div
        ref={scrollRef}
        className="w-full max-w-full overflow-x-auto rounded-xl border border-[#E3E9E5] bg-white p-2.5 sm:p-3 dark:border-[#344139] dark:bg-[#111815]"
      >
        <div className="inline-block min-w-max">
          {/* Month labels */}
          <div className="relative mb-1.5 ml-8 h-3.5">
            {monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.weekIndex}`}
                style={{ left: `${m.weekIndex * 13}px` }}
                className="absolute top-0 text-[10px] leading-none text-[#626B67] dark:text-[#849188]"
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* Day labels + 53 week columns */}
          <div className="flex gap-1.5">
            <div className="flex w-6 shrink-0 flex-col justify-between py-[1px] text-[10px] leading-none text-[#626B67] dark:text-[#849188]">
              <span className="h-[10px]" />
              <span className="h-[10px]">Mon</span>
              <span className="h-[10px]" />
              <span className="h-[10px]">Wed</span>
              <span className="h-[10px]" />
              <span className="h-[10px]">Fri</span>
              <span className="h-[10px]" />
            </div>

            <div className="flex gap-[3px]" role="grid" aria-label="Yearly study activity heatmap">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]">
                  {week.map((cell) => (
                    <button
                      key={cell.key}
                      type="button"
                      disabled={cell.isFuture}
                      onMouseEnter={() => setHovered(cell)}
                      onFocus={() => setHovered(cell)}
                      onMouseLeave={() => setHovered(null)}
                      onBlur={() => setHovered(null)}
                      title={
                        cell.isFuture
                          ? ''
                          : `${cell.count} ${cell.count === 1 ? 'activity' : 'activities'} on ${formatTooltipDate(cell.date)}`
                      }
                      aria-label={
                        cell.isFuture
                          ? undefined
                          : `${cell.count} study activities on ${formatTooltipDate(cell.date)}`
                      }
                      className={`h-[10px] w-[10px] rounded-[2px] transition-transform focus:outline-none focus:ring-1 focus:ring-[#087F70] ${
                        cell.isFuture ? 'cursor-default' : 'cursor-pointer hover:scale-125'
                      } ${getCellClass(cell.count, cell.isFuture)}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Footer legend */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#626B67] dark:text-[#849188]">
            <span>Counted from practice, study sessions, BioHack, tasks &amp; revisions</span>
            <div className="flex items-center gap-1">
              <span className="mr-0.5">Less</span>
              <span className="h-[10px] w-[10px] rounded-[2px] bg-[#ebedf0] dark:bg-[#222D27]" />
              <span className="h-[10px] w-[10px] rounded-[2px] bg-[#9be9a8] dark:bg-[#174D3C]" />
              <span className="h-[10px] w-[10px] rounded-[2px] bg-[#40c463] dark:bg-[#1E7A5D]" />
              <span className="h-[10px] w-[10px] rounded-[2px] bg-[#30a14e] dark:bg-[#20A889]" />
              <span className="h-[10px] w-[10px] rounded-[2px] bg-[#216e39] dark:bg-[#42D392]" />
              <span className="ml-0.5">More</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
