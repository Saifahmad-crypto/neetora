import { Grid3X3 } from 'lucide-react'
import { useState } from 'react'

interface PaletteItem {
  id: string
  answerIndex?: number
}

interface QuestionPaletteProps {
  items: readonly PaletteItem[]
  answers: Record<string, number>
  currentIndex: number
  onSelectIndex: (idx: number) => void
}

export function QuestionPalette({
  items,
  answers,
  currentIndex,
  onSelectIndex,
}: QuestionPaletteProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        <Grid3X3 className="h-3.5 w-3.5" />
        Palette ({Object.keys(answers).filter((k) => items.some((i) => i.id === k)).length}/{items.length})
      </button>
      {open && (
        <div className="mt-2 grid grid-cols-8 gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:grid-cols-10 dark:border-slate-700 dark:bg-[#19221E]">
          {items.map((item, idx) => {
            const chosen = answers[item.id]
            const isCurrent = idx === currentIndex
            let color = 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            if (chosen !== undefined) {
              if (item.answerIndex !== undefined && chosen === item.answerIndex) {
                color = 'border-emerald-500 bg-emerald-500 text-white'
              } else if (item.answerIndex !== undefined) {
                color = 'border-rose-500 bg-rose-500 text-white'
              } else {
                color = 'border-indigo-500 bg-indigo-500 text-white'
              }
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectIndex(idx)
                  setOpen(false)
                }}
                className={`h-7 w-7 rounded-lg border text-xs font-bold transition ${color} ${isCurrent ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-900' : ''}`}
              >
                {idx + 1}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
