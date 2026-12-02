import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { UpcomingItem } from '../../data/studentDashboardData'

interface UpcomingScheduleCardProps {
  items: UpcomingItem[]
  searchQuery: string
  isGuest?: boolean
}

type ScheduleFilter = 'all' | 'test' | 'session'

export function UpcomingScheduleCard({
  items,
  searchQuery,
  isGuest = false,
}: UpcomingScheduleCardProps) {
  const [filter, setFilter] = useState<ScheduleFilter>('all')

  const query = searchQuery.trim().toLowerCase()
  const filtered = items.filter((item) => {
    const matchesFilter = filter === 'all' || item.type === filter
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.subject.toLowerCase().includes(query)
    return matchesFilter && matchesQuery
  })

  return (
    <section
      aria-labelledby="upcoming-schedule-title"
      className="rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="upcoming-schedule-title"
            className="text-xl tracking-tight text-[#111111]"
          >
            <span className="font-bold">Upcoming</span>{' '}
            <span className="font-light text-[#4b5563]">
              tests &amp; sessions
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-[#6b7280]">
            Your scheduled mock tests and daily study blocks
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter upcoming schedule"
          className="inline-flex rounded-full bg-[#f4f5f6] p-1"
        >
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'test', label: 'Tests' },
              { key: 'session', label: 'Sessions' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.key)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#111111] text-white'
                    : 'text-[#52525b] hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d1d5db] bg-[#fafafa] px-4 py-8 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eceeef] text-[#4b5563]">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-semibold text-[#111111]">
            No upcoming tests or sessions yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#6b7280]">
            Schedule your first Physics, Chemistry, or Biology block in the
            Study Planner.
          </p>
          <Link
            to={isGuest ? '/signup' : '/study-planner'}
            className="mt-4 inline-flex items-center rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#27272a]"
          >
            {isGuest ? 'Sign up to schedule' : 'Open Study Planner'}
          </Link>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-[#f1f5f9]">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
            >
              <div>
                <p className="text-sm font-semibold text-[#111111]">
                  {item.title}
                </p>
                <p className="text-xs text-[#6b7280]">
                  {item.subject} · {item.scheduledAt}
                </p>
              </div>
              <span className="rounded-full bg-[#f4f5f6] px-2.5 py-1 text-[11px] font-medium capitalize text-[#111111]">
                {item.type}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
