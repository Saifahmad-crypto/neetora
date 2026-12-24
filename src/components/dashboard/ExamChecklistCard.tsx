import { CheckSquare, ClipboardList } from 'lucide-react'
import { useState } from 'react'

const CHECKLIST_ITEMS = [
  'Admit Card + 2 Passport Photos + Valid Govt ID',
  'Transparent Water Bottle & Ballpoint Pen (as per NTA)',
  'Last 7 Days: Revise Bio Hack NCERT lines & Physics Formula Sheet',
  'OMR Strategy: Attempt Biology (40 min) → Chemistry (45 min) → Physics (75 min)',
  'Bubble OMR after every 15–20 questions to avoid last-minute rush',
]

export function ExamChecklistCard() {
  const [open, setOpen] = useState(false)
  const [checked, setChecked] = useState<Record<number, boolean>>({})

  return (
    <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#19221E]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
          <ClipboardList className="h-4 w-4 text-indigo-600" /> NEET Exam Day & Strategy Checklist
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
        >
          {open ? 'Hide' : 'Open'}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-2">
          {CHECKLIST_ITEMS.map((item, idx) => (
            <label
              key={idx}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/50"
            >
              <input
                type="checkbox"
                checked={Boolean(checked[idx])}
                onChange={() => setChecked((p) => ({ ...p, [idx]: !p[idx] }))}
                className="h-4 w-4 accent-indigo-600"
              />
              <CheckSquare className="hidden" />
              <span className={checked[idx] ? 'line-through opacity-60' : ''}>{item}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
