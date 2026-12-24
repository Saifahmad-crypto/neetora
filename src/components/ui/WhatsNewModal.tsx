import { useEffect, useState } from 'react'
import { Sparkles, X } from 'lucide-react'

const WHATS_NEW_KEY = 'neetora_whats_new_v2_5_seen'

const UPDATES = [
  '1,800+ new BioHack NCERT Biology questions added across 24 chapters',
  'New NEET 20-in-1 Toolkit (/neet-toolkit): OMR Practice, Rough Pad, Mnemonics & Score Gap',
  'Student Leaderboard (/leaderboard) & Shareable Rank Card',
  'Keyboard Shortcuts Cheat-Sheet (press ? anywhere)',
]

export function WhatsNewModal() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(WHATS_NEW_KEY)) {
        const t = setTimeout(() => setOpen(true), 1500)
        return () => clearTimeout(t)
      }
    } catch {
      // ignore
    }
  }, [])

  const close = () => {
    try {
      localStorage.setItem(WHATS_NEW_KEY, '1')
    } catch {
      // ignore
    }
    setOpen(false)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">What&apos;s New in NEETORA v2.5</h3>
          </div>
          <button
            type="button"
            onClick={close}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-200">
          {UPDATES.map((u, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-bold text-emerald-600">•</span>
              <span>{u}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <strong>Hinglish Tip:</strong> Roz subah 15 min BioHack + 10 PYQs karne se NCERT ki har line yaad rehti hai!
        </div>

        <button
          type="button"
          onClick={close}
          className="mt-4 w-full rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Got it!
        </button>
      </div>
    </div>
  )
}
