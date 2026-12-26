import { Search, ArrowRight, Clock } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  LAB_CATALOG,
  LAB_UNITS,
  type LabClassFilter,
  type LabSimKey,
  type LabSubjectFilter,
} from '../../data/labCatalog'

interface LabGalleryHubProps {
  recentIds: LabSimKey[]
  onSelectSim: (id: LabSimKey) => void
}

export function LabGalleryHub({ recentIds, onSelectSim }: LabGalleryHubProps) {
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState<LabSubjectFilter>('All')
  const [classFilter, setClassFilter] = useState<LabClassFilter>('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return LAB_CATALOG.filter((entry) => {
      if (subject !== 'All' && entry.subject !== subject) return false
      if (classFilter !== 'All' && entry.classLevel !== classFilter) return false
      if (!q) return true
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.unit.toLowerCase().includes(q) ||
        entry.keywords.some((k) => k.includes(q))
      )
    })
  }, [query, subject, classFilter])

  const recentEntries = useMemo(
    () =>
      recentIds
        .map((id) => LAB_CATALOG.find((e) => e.id === id))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [recentIds],
  )

  const groupedUnits = useMemo(() => {
    return LAB_UNITS.map((group) => ({
      ...group,
      items: filtered.filter(
        (item) => item.subject === group.subject && item.unit === group.unit,
      ),
    })).filter((g) => g.items.length > 0)
  }, [filtered])

  return (
    <div className="space-y-5 pb-8">
      {/* Compact Header */}
      <div className="space-y-1">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#171B1A] sm:text-2xl dark:text-[#F1F5F2]">
          3D Lab
        </h1>
        <p className="text-xs text-[#434D48] sm:text-sm dark:text-[#AAB7AE]">
          Interactive NCERT simulations for Chemistry and Physics — choose a model to launch.
        </p>
      </div>

      {/* Search + Subject & Class Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A544F] dark:text-[#849188]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search VSEPR, Prism, SN1..."
            aria-label="Search 3D Lab simulators"
            className="w-full rounded-xl border border-[#D5DFD9] bg-white py-2 pl-9 pr-3 text-xs text-[#171B1A] placeholder:text-[#6B7670] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2] dark:placeholder:text-[#7D8A82] dark:focus:border-[#20A889]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by subject"
            className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]"
          >
            {(['All', 'Chemistry', 'Physics'] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubject(sub)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  subject === sub
                    ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                    : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Filter by class"
            className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]"
          >
            {(['All', '11', '12'] as const).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  classFilter === cls
                    ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                }`}
              >
                {cls === 'All' ? 'All Classes' : `Class ${cls}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Used strip */}
      {!query && subject === 'All' && classFilter === 'All' && recentEntries.length > 0 && (
        <section aria-label="Recently used simulators" className="space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4A544F] dark:text-[#849188]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Recently Used</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {recentEntries.map((entry) => (
              <button
                key={`recent-${entry.id}`}
                type="button"
                onClick={() => onSelectSim(entry.id)}
                className="group flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-3 text-left transition-colors hover:border-[#087F70] dark:border-[#344139] dark:bg-[#161F1B] dark:hover:border-[#20A889]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    {entry.title}
                  </p>
                  <p className="truncate text-[11px] text-[#4A544F] dark:text-[#849188]">
                    {entry.subject} · Class {entry.classLevel}
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#4A544F] transition-transform group-hover:translate-x-0.5 group-hover:text-[#087F70] dark:text-[#849188] dark:group-hover:text-[#20A889]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* NCERT Unit Grouped Simulator Cards */}
      {groupedUnits.length === 0 ? (
        <div className="rounded-xl border border-[#D5DFD9] bg-white p-8 text-center dark:border-[#344139] dark:bg-[#19221E]">
          <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            No matching simulators
          </p>
          <p className="mt-1 text-xs text-[#434D48] dark:text-[#AAB7AE]">
            Try clearing your search or switching subject/class filters.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedUnits.map((group) => (
            <section key={`${group.subject}-${group.unit}`} className="space-y-2.5">
              <div className="flex items-baseline justify-between border-b border-[#D5DFD9] pb-1.5 dark:border-[#344139]">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#171B1A] dark:text-[#F1F5F2]">
                  {group.subject} — {group.unit}
                </h2>
                <span className="text-[11px] text-[#4A544F] dark:text-[#849188]">
                  {group.items.length} {group.items.length === 1 ? 'model' : 'models'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectSim(entry.id)}
                    className="group flex cursor-pointer flex-col justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-white p-3.5 text-left transition-colors hover:border-[#087F70] dark:border-[#344139] dark:bg-[#19221E] dark:hover:border-[#20A889]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#171B1A] group-hover:text-[#087F70] dark:text-[#F1F5F2] dark:group-hover:text-[#20A889]">
                        {entry.title}
                      </h3>
                      <span className="shrink-0 rounded-md border border-[#D5DFD9] bg-[#F3F7F4] px-1.5 py-0.5 text-[10px] font-semibold text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]">
                        Class {entry.classLevel}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
                      {entry.subtitle}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
