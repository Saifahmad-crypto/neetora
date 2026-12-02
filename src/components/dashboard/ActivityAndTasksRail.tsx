import { Activity, CheckSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import type {
  PendingTaskItem,
  RecentActivityItem,
} from '../../data/studentDashboardData'

interface ActivityAndTasksRailProps {
  pendingTasks: PendingTaskItem[]
  recentActivity: RecentActivityItem[]
  isGuest?: boolean
}

export function ActivityAndTasksRail({
  pendingTasks,
  recentActivity,
  isGuest = false,
}: ActivityAndTasksRailProps) {
  return (
    <aside
      aria-labelledby="tasks-activity-title"
      className="flex h-full flex-col gap-6 rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-6"
    >
      {/* Pending Tasks */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="tasks-activity-title"
              className="text-xl tracking-tight text-[#111111]"
            >
              <span className="font-bold">Pending</span>{' '}
              <span className="font-light text-[#4b5563]">tasks</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#6b7280]">
              Action items from your study plan
            </p>
          </div>
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#111111] px-1.5 text-xs font-semibold text-white">
            {pendingTasks.length}
          </span>
        </div>

        {pendingTasks.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-[#f4f5f6] p-4">
            <div className="flex items-center gap-2.5">
              <CheckSquare
                className="h-4 w-4 text-[#4b5563]"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-[#111111]">
                No pending tasks yet
              </p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#6b7280]">
              Tasks you add in your Study Planner or Revision Centre will show
              up here.
            </p>
            <Link
              to={isGuest ? '/signup' : '/study-planner'}
              className="mt-3 inline-flex rounded-full bg-[#111111] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#27272a]"
            >
              {isGuest ? 'Get started' : 'Add task'}
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[#f1f5f9]">
            {pendingTasks.map((task) => (
              <li key={task.id} className="py-3 first:pt-1 last:pb-1">
                <p className="text-[13px] font-semibold text-[#111111]">
                  {task.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6b7280]">
                  {task.subject} · {task.dueLabel}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Recent Activity */}
      <div className="border-t border-[#f1f5f9] pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg tracking-tight text-[#111111]">
            <span className="font-bold">Recent</span>{' '}
            <span className="font-light text-[#4b5563]">activity</span>
          </h3>
          <Activity className="h-4 w-4 text-[#6b7280]" aria-hidden="true" />
        </div>

        {recentActivity.length === 0 ? (
          <div className="mt-3 rounded-2xl bg-[#f4f5f6] p-4">
            <p className="text-xs font-semibold text-[#111111]">
              No recent activity yet
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#6b7280]">
              Once you solve NCERT questions or chat with AI Tutor, your latest
              sessions will appear here.
            </p>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-[#f1f5f9]">
            {recentActivity.map((act) => (
              <li key={act.id} className="py-2.5">
                <p className="text-xs font-medium text-[#111111]">
                  {act.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6b7280]">
                  {act.timestamp}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}
