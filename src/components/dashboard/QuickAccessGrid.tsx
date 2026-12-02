import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  RotateCcw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  QUICK_ACCESS_MODULES,
  type QuickAccessModule,
} from '../../data/studentDashboardData'

const ICON_MAP: Record<QuickAccessModule['iconName'], typeof CalendarDays> = {
  planner: CalendarDays,
  analytics: BarChart3,
  revision: RotateCcw,
  ncert: BookOpen,
  tutor: Bot,
}

export function QuickAccessGrid({ isGuest = false }: { isGuest?: boolean }) {
  return (
    <section aria-labelledby="quick-access-title">
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="quick-access-title"
          className="text-xl tracking-tight text-[#111111]"
        >
          <span className="font-bold">Quick</span>{' '}
          <span className="font-light text-[#4b5563]">access</span>
        </h2>
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
          STUDY MODULES
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
        {QUICK_ACCESS_MODULES.map((mod) => {
          const Icon = ICON_MAP[mod.iconName]
          return (
            <Link
              key={mod.id}
              to={isGuest ? '/signup' : mod.route}
              style={{ background: mod.gradient }}
              className="group flex min-h-[138px] flex-col justify-between rounded-[20px] p-4 shadow-[0_12px_28px_-16px_rgba(17,19,21,0.16)] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/65 text-[#111111]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/65 text-[#111111] transition-colors group-hover:bg-white">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  {mod.title}
                </h3>
                <p className="mt-0.5 text-[11px] leading-snug text-[#18181b]/75">
                  {mod.subtitle}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
