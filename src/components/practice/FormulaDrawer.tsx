import { useMemo, useState } from 'react'
import { Search, Sparkles, X } from 'lucide-react'
import { FORMULA_MNEMONICS } from '../../data/revisionMockData'
import type { NeetSubject } from '../../types/database'

interface FormulaDrawerProps {
  open: boolean
  onClose: () => void
  defaultSubject?: NeetSubject | 'All'
}

export function FormulaDrawer({
  open,
  onClose,
  defaultSubject = 'All',
}: FormulaDrawerProps) {
  const [subject, setSubject] = useState<'All' | NeetSubject>(defaultSubject)
  const [query, setQuery] = useState('')

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return FORMULA_MNEMONICS.filter(
      (f) =>
        (subject === 'All' || f.subject === subject) &&
        (!q ||
          f.title.toLowerCase().includes(q) ||
          f.content.toLowerCase().includes(q)),
    )
  }, [subject, query])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-label="Quick Formula Sheet"
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white p-4 shadow-2xl dark:bg-[#0d152a]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-600" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Quick Formulas &amp; Mnemonics
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close formula drawer"
            className="cursor-pointer rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="my-3 space-y-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search formula or mnemonic..."
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#131d38]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Physics', 'Chemistry', 'Biology'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSubject(s)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                  subject === s
                    ? 'bg-[#111111] text-white dark:bg-teal-600'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          {items.map((sheet) => (
            <article
              key={sheet.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-[#131d38]"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-teal-600 dark:text-teal-400">
                  {sheet.subject} · {sheet.type}
                </span>
                <span className="text-slate-400">{sheet.ncertRef}</span>
              </div>
              <h3 className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                {sheet.title}
              </h3>
              <p className="mt-1.5 font-mono text-xs leading-relaxed text-slate-700 dark:text-teal-300">
                {sheet.content}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
