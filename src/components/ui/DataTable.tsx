import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import { useDebounce } from '../../hooks/useDebounce'

export interface DataTableColumn<T> {
  key: string
  header: string
  align?: 'left' | 'right'
  sortValue?: (row: T) => string | number
  render: (row: T) => ReactNode
}

export interface DataTableFilterChip<T> {
  id: string
  label: string
  predicate: (row: T) => boolean
}

interface DataTableProps<T> {
  rows: T[]
  columns: DataTableColumn<T>[]
  getRowKey: (row: T) => string
  onRowClick?: (row: T) => void
  searchPlaceholder?: string
  getSearchText?: (row: T) => string
  filterChips?: DataTableFilterChip<T>[]
  emptyMessage?: string
  defaultSortKey?: string
  defaultSortDir?: 'asc' | 'desc'
  pageSize?: number
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  onRowClick,
  searchPlaceholder = 'Filter rows…',
  getSearchText,
  filterChips,
  emptyMessage = 'No matching records found.',
  defaultSortKey,
  defaultSortDir = 'desc',
  pageSize = 10,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 180)
  const [activeChip, setActiveChip] = useState<string>('all')
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey ?? null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSortDir)
  const [page, setPage] = useState(1)

  const filteredAndSorted = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    const chipObj = filterChips?.find((c) => c.id === activeChip)

    const filtered = rows.filter((row) => {
      if (chipObj && !chipObj.predicate(row)) return false
      if (q && getSearchText) {
        return getSearchText(row).toLowerCase().includes(q)
      }
      return true
    })

    if (!sortKey) return filtered
    const col = columns.find((c) => c.key === sortKey)
    if (!col?.sortValue) return filtered

    const getter = col.sortValue
    return [...filtered].sort((a, b) => {
      const av = getter(a)
      const bv = getter(b)
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
  }, [rows, debouncedSearch, activeChip, filterChips, getSearchText, sortKey, sortDir, columns])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pagedRows = useMemo(
    () => filteredAndSorted.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredAndSorted, safePage, pageSize],
  )

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  return (
    <div className="space-y-3">
      {(getSearchText || (filterChips && filterChips.length > 0)) && (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          {filterChips && filterChips.length > 0 && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter options">
              <button
                type="button"
                onClick={() => {
                  setActiveChip('all')
                  setPage(1)
                }}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  activeChip === 'all'
                    ? 'bg-[#087F70] text-white'
                    : 'border border-[#E3E9E5] bg-white text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
                }`}
              >
                All ({rows.length})
              </button>
              {filterChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    setActiveChip(chip.id)
                    setPage(1)
                  }}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    activeChip === chip.id
                      ? 'bg-[#087F70] text-white'
                      : 'border border-[#E3E9E5] bg-white text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {getSearchText && (
            <label className="relative block w-full sm:w-56">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#626B67] dark:text-[#849188]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] py-1.5 pr-3 pl-8 text-xs text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:placeholder:text-[#849188]"
              />
            </label>
          )}
        </div>
      )}

      {filteredAndSorted.length === 0 ? (
        <p className="py-6 text-center text-xs text-[#626B67] dark:text-[#AAB7AE]">
          {emptyMessage}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E3E9E5] text-[11px] font-semibold uppercase tracking-wide text-[#626B67] dark:border-[#344139] dark:text-[#AAB7AE]">
                {columns.map((col) => {
                  const sortable = Boolean(col.sortValue)
                  const isSorted = sortKey === col.key
                  return (
                    <th
                      key={col.key}
                      className={`py-2.5 pr-3 ${col.align === 'right' ? 'text-right' : ''}`}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className={`inline-flex cursor-pointer items-center gap-1 font-semibold uppercase transition-colors hover:text-[#171B1A] dark:hover:text-white ${
                            col.align === 'right' ? 'flex-row-reverse' : ''
                          }`}
                        >
                          <span>{col.header}</span>
                          {isSorted ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="h-3 w-3 text-[#087F70]" />
                            ) : (
                              <ArrowDown className="h-3 w-3 text-[#087F70]" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-50" />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E9E5] dark:divide-[#344139]">
              {pagedRows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={
                    onRowClick
                      ? 'cursor-pointer transition-colors hover:bg-[#F8FAF8] dark:hover:bg-[#222D27]'
                      : ''
                  }
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-2.5 pr-3 ${col.align === 'right' ? 'text-right' : ''}`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E3E9E5] pt-2.5 text-xs text-[#626B67] dark:border-[#344139] dark:text-[#AAB7AE]">
          <span>
            Page {safePage} of {totalPages} · {filteredAndSorted.length} rows
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1 font-semibold text-[#171B1A] hover:border-[#087F70] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2]"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1 font-semibold text-[#171B1A] hover:border-[#087F70] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2]"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
