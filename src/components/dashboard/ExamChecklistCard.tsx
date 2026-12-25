import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, ClipboardList } from 'lucide-react'
import { useState } from 'react'

const CHECKLIST_ITEMS = [
  'Admit Card + 2 Passport Photos + Valid Govt ID',
  'Transparent Water Bottle & Ballpoint Pen (as per NTA)',
  'Last 7 Days: Revise Bio Hack NCERT lines & Physics Formula Sheet',
  'OMR Strategy: Attempt Biology (40 min) → Chemistry (45 min) → Physics (75 min)',
  'Bubble OMR after every 15–20 questions to avoid last-minute rush',
]

export function ExamChecklistCard() {
  const prefersReducedMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [checked, setChecked] = useState<Record<number, boolean>>({})

  return (
    <div className="mb-6 rounded-2xl border border-[#E3E9E5] bg-white p-4 shadow-2xs dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          <ClipboardList className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" /> NEET Exam Day &amp; Strategy Checklist
        </span>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E3E9E5] px-3 py-1 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:text-[#F1F5F2]"
        >
          <span>{open ? 'Hide' : 'Open'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-2">
              {CHECKLIST_ITEMS.map((item, idx) => (
                <label
                  key={idx}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#E3E9E5] px-3 py-2 text-xs font-medium text-[#171B1A] hover:bg-[#F8FAF8] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checked[idx])}
                    onChange={() => setChecked((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="h-4 w-4 accent-[#087F70]"
                  />
                  <span className={checked[idx] ? 'line-through opacity-60' : ''}>{item}</span>
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
