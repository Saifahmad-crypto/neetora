import { Award, Flame, ShieldCheck, Zap } from 'lucide-react'

interface StudyBadgesWidgetProps {
  questionsSolved: number
  streakDays: number
  accuracyPct: number
  streakFreezes?: number
}

export function StudyBadgesWidget({
  questionsSolved,
  streakDays,
  accuracyPct,
  streakFreezes = 1,
}: StudyBadgesWidgetProps) {
  const xp = questionsSolved * 10 + streakDays * 25
  const badges = [
    {
      id: 'q100',
      label: '100 Qs Club',
      unlocked: questionsSolved >= 100,
      icon: Zap,
    },
    {
      id: 's7',
      label: '7-Day Streak',
      unlocked: streakDays >= 7,
      icon: Flame,
    },
    {
      id: 'acc90',
      label: '90% Accuracy',
      unlocked: accuracyPct >= 90,
      icon: Award,
    },
  ]

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d152a]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">Weekly XP</p>
          <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {xp.toLocaleString()} XP
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{streakFreezes} Streak Freeze</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {badges.map((b) => {
          const Icon = b.icon
          return (
            <span
              key={b.id}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold ${
                b.unlocked
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{b.label}</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}
