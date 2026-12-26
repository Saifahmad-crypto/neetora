import { Search, ArrowRight, Clock, Play, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getBioOrgan } from '../../data/biology/bioOrgansData'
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
  const [onlySaved, setOnlySaved] = useState(false)
  const [favorites, setFavorites] = useState<LabSimKey[]>(() => {
    try {
      const raw = window.localStorage.getItem('neetora_3d_favorites')
      return raw ? (JSON.parse(raw) as LabSimKey[]) : []
    } catch {
      return []
    }
  })

  const toggleFavorite = (id: LabSimKey, e: React.MouseEvent) => {
    e.stopPropagation()
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
      try {
        window.localStorage.setItem('neetora_3d_favorites', JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return LAB_CATALOG.filter((entry) => {
      if (subject !== 'All' && entry.subject !== subject) return false
      if (classFilter !== 'All' && entry.classLevel !== classFilter) return false
      if (onlySaved && !favorites.includes(entry.id)) return false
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

  const groupedBySubject = useMemo(() => {
    const subjects: ('Chemistry' | 'Physics' | 'Biology')[] = ['Chemistry', 'Physics', 'Biology']
    return subjects
      .map((subj) => {
        const units = LAB_UNITS.filter((u) => u.subject === subj)
          .map((group) => ({
            ...group,
            items: filtered.filter(
              (item) => item.subject === subj && item.unit === group.unit,
            ),
          }))
          .filter((g) => g.items.length > 0)
        const total = units.reduce((sum, u) => sum + u.items.length, 0)
        return { subject: subj, units, total }
      })
      .filter((s) => s.units.length > 0)
  }, [filtered])

  return (
    <div className="space-y-4 pb-10">
      {/* Compact Header */}
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#171B1A] dark:text-[#F1F5F2]">
          3D Lab
        </h1>
        <p className="text-xs text-[#434D48] sm:text-sm dark:text-[#AAB7AE]">
          Interactive NCERT simulations for Chemistry, Physics and Biology — choose a model to launch.
        </p>
      </div>

      {/* Sticky Search + Subject & Class Filters */}
      <div className="sticky top-0 z-10 -mx-1 border-b border-[#D5DFD9]/80 bg-[#F4F7F5]/95 px-1 py-2.5 backdrop-blur-sm dark:border-[#344139]/80 dark:bg-[#111815]/95">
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
              className="w-full rounded-xl border border-[#D5DFD9] bg-white py-2 pl-9 pr-3 text-xs font-medium text-[#171B1A] placeholder:text-[#6B7670] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2] dark:placeholder:text-[#7D8A82] dark:focus:border-[#20A889]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter by subject"
              className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]"
            >
              {(['All', 'Chemistry', 'Physics', 'Biology'] as const).map((sub) => (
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

            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                onlySaved
                  ? 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500/50 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-[#D5DFD9] bg-white text-[#434D48] hover:text-[#171B1A] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
              }`}
            >
              <Star className={`h-3 w-3 ${onlySaved ? 'fill-amber-400 text-amber-500' : ''}`} />
              Saved{favorites.length > 0 ? ` (${favorites.length})` : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Continue Learning + Recently Used strip */}
      {!query && subject === 'All' && classFilter === 'All' && recentEntries.length > 0 && (
        <section aria-label="Continue learning" className="space-y-3 pt-1">
          <button
            type="button"
            onClick={() => onSelectSim(recentEntries[0].id)}
            className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#087F70]/30 bg-gradient-to-r from-[#E6F6F0] to-[#F8FAF8] p-4 text-left transition-all hover:border-[#087F70] hover:shadow-sm dark:border-[#20A889]/35 dark:from-[#122B24] dark:to-[#161F1B] dark:hover:border-[#20A889]"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#087F70] dark:text-[#20A889]">
                Continue Learning
              </p>
              <p className="mt-0.5 truncate text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                {recentEntries[0].title}
              </p>
              <p className="truncate text-xs text-[#4A544F] dark:text-[#AAB7AE]">
                {recentEntries[0].subject} · {recentEntries[0].unit} · Class {recentEntries[0].classLevel}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white transition group-hover:bg-[#06695D] dark:bg-[#20A889] dark:text-[#08120E]">
              <Play className="h-3.5 w-3.5" />
              Resume
            </span>
          </button>

          <div className="flex items-center gap-1.5 text-xs font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            <Clock className="h-3.5 w-3.5 text-[#087F70] dark:text-[#20A889]" aria-hidden="true" />
            <span>Recently Used</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {recentEntries.map((entry) => (
              <button
                key={`recent-${entry.id}`}
                type="button"
                onClick={() => onSelectSim(entry.id)}
                className="group flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-3 text-left transition-all hover:border-[#087F70] hover:shadow-sm dark:border-[#344139] dark:bg-[#161F1B] dark:hover:border-[#20A889]"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-[#171B1A] dark:text-[#F1F5F2]">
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

      {/* Subject Sections + Bold NCERT Unit Headings */}
      {groupedBySubject.length === 0 ? (
        <div className="rounded-xl border border-[#D5DFD9] bg-white p-8 text-center dark:border-[#344139] dark:bg-[#19221E]">
          <p className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            No matching simulators
          </p>
          <p className="mt-1 text-xs text-[#434D48] dark:text-[#AAB7AE]">
            Try clearing your search or switching subject/class filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setSubject('All')
              setClassFilter('All')
            }}
            className="mt-4 inline-flex cursor-pointer items-center rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#06695D] dark:bg-[#20A889] dark:text-[#08120E]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-8 pt-2">
          {groupedBySubject.map((subjBlock) => (
            <div key={subjBlock.subject} className="space-y-5">
              {/* Distinct Subject Divider Header */}
              <div className="flex items-center justify-between border-b-2 border-[#D5DFD9] pb-2 dark:border-[#344139]">
                <h2 className="font-display text-lg font-bold tracking-tight text-[#171B1A] sm:text-xl dark:text-[#F1F5F2]">
                  {subjBlock.subject}
                </h2>
                <span className="rounded-full bg-[#D9F0E8] px-2.5 py-0.5 text-[11px] font-bold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                  {subjBlock.total} simulators
                </span>
              </div>

              {/* Unit Groups */}
              <div className="space-y-6">
                {subjBlock.units.map((group) => (
                  <section key={`${group.subject}-${group.unit}`} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="border-l-[3px] border-[#087F70] pl-2.5 font-display text-sm font-bold tracking-tight text-[#171B1A] sm:text-[15.5px] dark:border-[#20A889] dark:text-[#F1F5F2]">
                        {group.unit}
                      </h3>
                      <span className="shrink-0 rounded-md border border-[#D5DFD9] bg-[#F8FAF8] px-2 py-0.5 text-[11px] font-semibold text-[#4A544F] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#849188]">
                        {group.items.length} {group.items.length === 1 ? 'model' : 'models'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((entry) => (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => onSelectSim(entry.id)}
                          className="group flex cursor-pointer flex-col justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-white p-3.5 text-left transition-all hover:border-[#087F70] hover:shadow-sm dark:border-[#344139] dark:bg-[#19221E] dark:hover:border-[#20A889]"
                        >
                          {(getBioOrgan(entry.id) ||
                            entry.id === 'dna' ||
                            entry.id === 'cell-division' ||
                            entry.id === 'muscle-contraction' ||
                            entry.id === 'nerve-impulse') && (
                            <div className="mb-1 h-32 w-full overflow-hidden rounded-lg bg-[#EEF4F0] dark:bg-[#111815]">
                              <img
                                src={`/thumbnails/${entry.id}.png`}
                                alt={entry.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                          )}
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-[14.5px] font-bold leading-snug text-[#171B1A] group-hover:text-[#087F70] dark:text-[#F1F5F2] dark:group-hover:text-[#20A889]">
                              {entry.title}
                            </h4>
                            <span
                              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                entry.classLevel === '12'
                                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                                  : 'border border-[#D5DFD9] bg-[#F3F7F4] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
                              }`}
                            >
                              Class {entry.classLevel}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
                            {entry.subtitle}
                          </p>
                          <div className="mt-auto flex items-center justify-between pt-1.5">
                            <span className="inline-block rounded-md border border-[#D5DFD9] bg-[#F8FAF8] px-2 py-0.5 text-[10px] font-medium text-[#4A544F] dark:border-[#344139] dark:bg-[#111815] dark:text-[#849188]">
                              {getBioOrgan(entry.id) ? '3D Atlas · Hotspots' : 'Interactive 3D Sim'}
                            </span>
                            <span
                              role="button"
                              tabIndex={0}
                              onClick={(e) => toggleFavorite(entry.id, e)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  toggleFavorite(entry.id, e as unknown as React.MouseEvent)
                                }
                              }}
                              aria-label={favorites.includes(entry.id) ? 'Remove from favorites' : 'Add to favorites'}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-amber-500/10"
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  favorites.includes(entry.id)
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-[#849188]'
                                }`}
                              />
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
