import { useState } from 'react'
import {
  SUBJECT_FILTERS,
  SUBJECT_MODULES,
  type SubjectFilterKey,
  type SubjectModuleRow,
} from '../../data/dashboardContent'

interface SubjectFocusCardProps {
  searchQuery: string
}

const STATUS_BADGE: Record<SubjectModuleRow['status'], string> = {
  'Needs Focus': 'bg-[#fde2e1] text-[#991b1b]',
  'High Yield': 'bg-[#fef3c7] text-[#92400e]',
  'On Track': 'bg-[#dcfce7] text-[#166534]',
}

export function SubjectFocusCard({ searchQuery }: SubjectFocusCardProps) {
  const [activeFilter, setActiveFilter] = useState<SubjectFilterKey>('all')

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredRows = SUBJECT_MODULES.filter((row) => {
    const matchesFilter =
      activeFilter === 'all' ||
      row.subject === activeFilter ||
      row.category === activeFilter

    const matchesSearch =
      !normalizedQuery ||
      row.chapter.toLowerCase().includes(normalizedQuery) ||
      row.subject.toLowerCase().includes(normalizedQuery)

    return matchesFilter && matchesSearch
  })

  return (
    <section
      aria-labelledby="subjects-table-title"
      className="rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="subjects-table-title"
            className="text-xl tracking-tight text-[#111111]"
          >
            <span className="font-bold">Subject</span>{' '}
            <span className="font-light text-[#4b5563]">modules now</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#6b7280]">
            Active chapters mapped to your daily study target
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d9f53b] px-3 py-1 text-xs font-semibold text-[#111111]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#111111]"
          />
          <span>Active</span>
        </span>
      </div>

      {/* Filter Pills */}
      <div
        role="group"
        aria-label="Filter subject modules"
        className="mt-4 flex flex-wrap gap-2"
      >
        {SUBJECT_FILTERS.map((filter) => {
          const isActive = activeFilter === filter.key
          return (
            <button
              key={filter.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveFilter(filter.key)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#f4f5f6] text-[#52525b] hover:bg-[#e5e7eb] hover:text-[#111111] dark:hover:text-[#F1F5F2]'
              }`}
            >
              {filter.label}
            </button>
          )
        })}
      </div>

      {/* Responsive Table */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#f1f5f9] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
              <th scope="col" className="pb-2.5 pr-4">
                Subject
              </th>
              <th scope="col" className="pb-2.5 pr-4">
                Chapter Focus
              </th>
              <th scope="col" className="pb-2.5 pr-4">
                Status
              </th>
              <th scope="col" className="pb-2.5 pr-4">
                Mastery
              </th>
              <th scope="col" className="pb-2.5 text-right">
                Questions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9] text-sm">
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-8 text-center text-xs text-[#6b7280]"
                >
                  No chapters match your current filter.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.id} className="group">
                  <td className="py-3.5 pr-4 font-semibold text-[#111111]">
                    {row.subject}
                  </td>
                  <td className="py-3.5 pr-4 text-[13px] text-[#374151]">
                    {row.chapter}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[row.status]}`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${row.masteryDots} out of 5 mastery`}
                    >
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${
                            dot <= row.masteryDots
                              ? 'bg-[#111111]'
                              : 'bg-[#e5e7eb]'
                          }`}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 text-right font-semibold tabular-nums text-[#111111]">
                    {row.questionsDone}
                    <span className="font-normal text-[#475569] dark:text-slate-400">
                      /{row.targetQuestions}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
