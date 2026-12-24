import { useState } from 'react'
import { CalendarCheck, Clock, Moon, Sunrise } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const BACKLOG_ITEMS = [
  { chapter: 'Genetics & Inheritance', weightage: 'High' },
  { chapter: 'Electrostatics & Current', weightage: 'High' },
  { chapter: 'Chemical Bonding', weightage: 'High' },
  { chapter: 'Plant Kingdom', weightage: 'Medium' },
  { chapter: 'Thermodynamics', weightage: 'Medium' },
] as const

export function PlannerHabitsWidget() {
  const navigate = useNavigate()
  const [priority, setPriority] = useState<'All' | 'High' | 'Medium'>('All')
  const [studyMins, setStudyMins] = useState(135)

  const filteredBacklog = BACKLOG_ITEMS.filter(
    (b) => priority === 'All' || b.weightage === priority,
  )

  return (
    <div className="space-y-4">
      {/* Weekly Target + Morning Warmup + Session Log */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Weekly Revision &amp; Warmup</h3>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            <strong>Sunday Auto-Task:</strong> Revise 3 Weak Chapters (Genetics, Electrostatics, Equilibrium).
          </p>
          <button
            type="button"
            onClick={() => navigate('/ncert-practice?mode=sprint')}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Sunrise className="h-3.5 w-3.5" />
            <span>Start 5-Min Morning Warmup</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold">Today&apos;s Study Session Log</h3>
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400">
            {Math.floor(studyMins / 60)}h {studyMins % 60}m
          </p>
          <div className="mt-2 flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setStudyMins((m) => m + 25)}
              className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold dark:bg-slate-800"
            >
              +25m Pomodoro
            </button>
            <button
              type="button"
              onClick={() => setStudyMins((m) => m + 15)}
              className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold dark:bg-slate-800"
            >
              +15m Practice
            </button>
          </div>
        </div>
      </div>

      {/* Backlog Priority Sorter + Sleep & Routine Guide */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Backlog Priority Sorter</h3>
            <div className="flex gap-1 text-[11px]">
              {(['All', 'High', 'Medium'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-lg px-2 py-0.5 font-semibold ${
                    priority === p
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-2.5 space-y-1 text-xs">
            {filteredBacklog.map((b) => (
              <li
                key={b.chapter}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-[#19221E]"
              >
                <span>{b.chapter}</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {b.weightage}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4 text-indigo-500" />
            <h3 className="text-sm font-bold">Last 7 Days Sleep &amp; Routine</h3>
          </div>
          <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
            <li>â€¢ Sleep: 10:30 PM â€“ 6:00 AM (7.5 hrs fixed)</li>
            <li>â€¢ 2:00 PM â€“ 5:20 PM: Solve 1 Mock Test daily (exact NEET slot)</li>
            <li>â€¢ Evening: BioHack + Formula Sheet light revision</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
