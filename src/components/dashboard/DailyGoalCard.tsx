import { ArrowUpRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'

interface DailyGoalCardProps {
  dailyGoalHours: number
  todayHoursLogged: number
  todayQuestionsSolved: number
  isGuest?: boolean
}

export function DailyGoalCard({
  dailyGoalHours,
  todayHoursLogged,
  todayQuestionsSolved,
  isGuest = false,
}: DailyGoalCardProps) {
  const percent =
    dailyGoalHours > 0
      ? Math.min(100, Math.round((todayHoursLogged / dailyGoalHours) * 100))
      : 0

  return (
    <section
      aria-labelledby="daily-goal-title"
      className="rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="daily-goal-title"
            className="text-xl tracking-tight text-[#111111]"
          >
            <span className="font-bold">Today&apos;s</span>{' '}
            <span className="font-light text-[#4b5563]">study progress</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#6b7280]">
            Synced with your {dailyGoalHours}h daily goal from onboarding
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d9f53b] px-3 py-1 text-xs font-semibold text-[#111111]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{percent}% of daily goal</span>
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#f4f5f6] p-4">
          <p className="text-[11px] font-medium text-[#6b7280]">
            Study time today
          </p>
          <p className="font-kpi-display mt-1.5 text-2xl font-bold text-[#111111]">
            {todayHoursLogged.toFixed(1)}{' '}
            <span className="font-sans text-sm font-normal text-[#6b7280]">
              / {dailyGoalHours} hrs
            </span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#f4f5f6] p-4">
          <p className="text-[11px] font-medium text-[#6b7280]">
            Questions practiced
          </p>
          <p className="font-kpi-display mt-1.5 text-2xl font-bold text-[#111111]">
            {todayQuestionsSolved}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[#f4f5f6] p-4">
          <p className="text-[11px] font-medium text-[#6b7280]">Next step</p>
          <Link
            to={isGuest ? '/signup' : '/ncert-practice'}
            className="mt-2 inline-flex items-center justify-between rounded-full bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#27272a]"
          >
            <span>{isGuest ? 'Sign up to track' : 'Start practice'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-5">
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Daily study goal completion"
          className="h-2.5 w-full overflow-hidden rounded-full bg-[#eceeef]"
        >
          <div
            style={{ width: `${percent}%` }}
            className="h-full rounded-full bg-[#111111] transition-all duration-300"
          />
        </div>
        {todayHoursLogged === 0 && (
          <p className="mt-2 text-xs text-[#6b7280]">
            No study time logged yet today. Open NCERT Practice or Study Planner
            to start your first session.
          </p>
        )}
      </div>
    </section>
  )
}
