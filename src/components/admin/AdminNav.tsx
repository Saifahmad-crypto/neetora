import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Flag,
  FolderOpen,
  Layers,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  Users,
} from 'lucide-react'
import type { ComponentType } from 'react'

export type AdminTab =
  | 'overview'
  | 'intelligence'
  | 'activity'
  | 'users'
  | 'batches'
  | 'exams'
  | 'results'
  | 'pyq'
  | 'materials'
  | 'planner'
  | 'analytics'
  | 'ai'
  | 'moderation'
  | 'insights'
  | 'security'

interface NavItem {
  id: AdminTab
  label: string
  icon: ComponentType<{ className?: string }>
  badge?: number
  badgeTone?: 'default' | 'alert'
}

interface NavGroup {
  id: string
  title: string
  items: NavItem[]
}

interface AdminNavProps {
  activeTab: AdminTab
  onSelect: (tab: AdminTab) => void
  counts: {
    users: number
    exams: number
    attempts: number
    pendingVerification: number
    pyqs: number
    openReports: number
  }
}

export function AdminNav({ activeTab, onSelect, counts }: AdminNavProps) {
  const prefersReducedMotion = useReducedMotion()
  const [mobileOpen, setMobileOpen] = useState(false)

  const groups: NavGroup[] = [
    {
      id: 'core',
      title: 'Overview & Insights',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'intelligence', label: 'Student Intelligence', icon: Brain },
        { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
        { id: 'activity', label: 'Activity & Feedback', icon: Activity },
      ],
    },
    {
      id: 'academics',
      title: 'Academic Management',
      items: [
        { id: 'exams', label: 'Tests & Questions', icon: ClipboardCheck, badge: counts.exams },
        {
          id: 'results',
          label: 'Result Verification',
          icon: FileText,
          badge: counts.pendingVerification > 0 ? counts.pendingVerification : counts.attempts,
          badgeTone: counts.pendingVerification > 0 ? 'alert' : 'default',
        },
        { id: 'pyq', label: 'Question Bank', icon: BookOpen, badge: counts.pyqs },
        { id: 'materials', label: 'Study Materials', icon: FolderOpen },
        { id: 'planner', label: 'Academic Planner', icon: CalendarDays },
      ],
    },
    {
      id: 'people',
      title: 'People & AI',
      items: [
        { id: 'users', label: 'Students & Roles', icon: Users, badge: counts.users },
        { id: 'batches', label: 'Study Batches', icon: Layers },
        { id: 'ai', label: 'AI Tutor Control', icon: Bot },
        { id: 'insights', label: 'Announcements', icon: Megaphone },
      ],
    },
    {
      id: 'trust',
      title: 'Trust & Security',
      items: [
        {
          id: 'moderation',
          label: 'Moderation',
          icon: Flag,
          badge: counts.openReports,
          badgeTone: counts.openReports > 0 ? 'alert' : 'default',
        },
        { id: 'security', label: 'Security & Logs', icon: ShieldCheck },
      ],
    },
  ]

  const activeItem = groups
    .flatMap((g) => g.items)
    .find((item) => item.id === activeTab) ?? groups[0].items[0]
  const ActiveIcon = activeItem.icon

  const handleSelect = (id: AdminTab) => {
    onSelect(id)
    setMobileOpen(false)
  }

  return (
    <>
      {/* Mobile & Tablet collapsible grouped selector (zero horizontal overflow) */}
      <div className="mb-4 lg:hidden">
        <div className="overflow-hidden rounded-2xl border border-[#D5DFD9] bg-white shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]">
                <ActiveIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#087F70] dark:text-[#20A889]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F28C28]" />
                  Admin Control Menu
                </p>
                <p className="truncate text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                  {activeItem.label}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {typeof activeItem.badge === 'number' && activeItem.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    activeItem.badgeTone === 'alert'
                      ? 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                      : 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  }`}
                >
                  {activeItem.badge}
                </span>
              )}
              <ChevronDown
                className={`h-4 w-4 text-[#434D48] transition-transform dark:text-[#AAB7AE] ${
                  mobileOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          <AnimatePresence initial={false}>
            {mobileOpen && (
              <motion.div
                initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-[#D5DFD9] dark:border-[#344139]"
              >
                <div className="grid grid-cols-1 gap-4 p-3 sm:grid-cols-2">
                  {groups.map((group) => (
                    <div key={group.id}>
                      <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-[#626B67] dark:text-[#849188]">
                        {group.title}
                      </p>
                      <div className="space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon
                          const isActive = item.id === activeTab
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelect(item.id)}
                              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                                isActive
                                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                                  : 'text-[#171B1A] hover:bg-[#F1F5F2] dark:text-[#E2EAE4] dark:hover:bg-[#222D27]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <Icon className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{item.label}</span>
                              </span>
                              {typeof item.badge === 'number' && (
                                <span
                                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                    isActive
                                      ? 'bg-white/20 text-white dark:bg-black/20 dark:text-[#111815]'
                                      : item.badgeTone === 'alert'
                                        ? 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                                        : 'bg-[#F1F5F2] text-[#434D48] dark:bg-[#222D27] dark:text-[#AAB7AE]'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Desktop grouped vertical rail (distinct from student nav, zero overflow) */}
      <aside
        aria-label="Admin Portal Navigation"
        className="hidden shrink-0 lg:block lg:w-60 xl:w-64"
      >
        <div className="sticky top-20 space-y-4 rounded-2xl border border-[#D5DFD9] bg-white p-3.5 shadow-xs dark:border-[#344139] dark:bg-[#19221E]">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#087F70]/20 bg-[#D9F0E8]/55 px-3 py-2.5 dark:border-[#20A889]/25 dark:bg-[#173D33]/70">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#171B1A] dark:text-[#F1F5F2]">
                Admin Workspace
              </p>
              <p className="flex items-center gap-1 text-[10px] font-semibold text-[#087F70] dark:text-[#20A889]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F28C28]" />
                RLS Protected
              </p>
            </div>
          </div>

          <nav className="space-y-4">
            {groups.map((group) => (
              <div key={group.id}>
                <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-[#626B67] dark:text-[#849188]">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const isActive = item.id === activeTab
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                          isActive
                            ? 'text-white dark:text-[#111815]'
                            : 'text-[#434D48] hover:bg-[#F1F5F2] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:bg-[#222D27] dark:hover:text-[#F1F5F2]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="admin-sidebar-active"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 440, damping: 34 }
                            }
                            className="absolute inset-0 rounded-xl bg-[#087F70] shadow-xs dark:bg-[#20A889]"
                          />
                        )}
                        <span className="relative z-10 flex min-w-0 items-center gap-2">
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {typeof item.badge === 'number' && (
                          <span
                            className={`relative z-10 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                              isActive
                                ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[#111815]'
                                : item.badgeTone === 'alert'
                                  ? 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                                  : 'bg-[#F1F5F2] text-[#434D48] dark:bg-[#222D27] dark:text-[#AAB7AE]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  )
}
