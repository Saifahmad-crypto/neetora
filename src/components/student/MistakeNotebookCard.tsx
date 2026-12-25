import { useEffect, useMemo, useState } from 'react'
import { BookmarkX, CheckCircle2, Trash2 } from 'lucide-react'
import {
  clearMistakes,
  getMistakes,
  removeMistake,
  type MistakeEntry,
} from '../../services/mistakeNotebook'
import type { NeetSubject } from '../../types/database'

export function MistakeNotebookCard() {
  const [items, setItems] = useState<MistakeEntry[]>(getMistakes)
  const [subject, setSubject] = useState<'All' | NeetSubject>('All')

  useEffect(() => {
    const sync = () => setItems(getMistakes())
    window.addEventListener('neetora-mistakes-updated', sync)
    return () => window.removeEventListener('neetora-mistakes-updated', sync)
  }, [])

  const filtered = useMemo(
    () => (subject === 'All' ? items : items.filter((m) => m.subject === subject)),
    [items, subject],
  )

  return (
    <section className="mb-6 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]">
            <BookmarkX className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              Mistake Notebook ({filtered.length})
            </h2>
            <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
              Wrong answers from practice are saved here automatically for quick revision.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Biology', 'Chemistry', 'Physics'] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubject(sub)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                subject === sub
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                  : 'bg-[#F1F5F2] text-[#434D48] dark:bg-[#222D27] dark:text-[#AAB7AE]'
              }`}
            >
              {sub}
            </button>
          ))}
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear all saved mistakes?')) clearMistakes()
              }}
              className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[#D5DFD9] p-5 text-center text-xs text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
          No mistakes saved{subject !== 'All' ? ` in ${subject}` : ''} yet. Wrong answers during PYQ practice will appear here automatically.
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {filtered.slice(0, 15).map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3.5 text-xs dark:border-[#344139] dark:bg-[#111815]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="rounded bg-[#D9F0E8] px-1.5 py-0.5 text-[10px] font-bold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                    {m.subject} · {m.chapter}
                  </span>
                  <p className="mt-1.5 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    {m.question}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeMistake(m.id)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#D9F0E8] px-2 py-1 text-[10px] font-semibold text-[#087F70] hover:bg-[#087F70] hover:text-white dark:bg-[#173D33] dark:text-[#20A889]"
                >
                  <CheckCircle2 className="h-3 w-3" /> Mastered
                </button>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <p className="rounded-lg bg-red-50 px-2.5 py-1 text-[11px] text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  <strong>Your pick:</strong> {m.pickedOption}
                </p>
                <p className="rounded-lg bg-[#D9F0E8]/70 px-2.5 py-1 text-[11px] text-[#087F70] dark:bg-[#173D33]/70 dark:text-[#20A889]">
                  <strong>Correct:</strong> {m.correctOption}
                </p>
              </div>
              {m.explanation && (
                <p className="mt-2 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                  <strong>Note:</strong> {m.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
