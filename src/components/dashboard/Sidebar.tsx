import {
  BookOpen,
  Bot,
  CalendarDays,
  ClipboardCheck,
  HelpCircle,
  Home,
  Layers,
  LogOut,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'

export type DashboardSectionId =
  | 'overview'
  | 'tutor'
  | 'practice'
  | 'mocks'
  | 'syllabus'
  | 'plan'

interface SidebarProps {
  activeSection: DashboardSectionId
  onSelectSection: (section: DashboardSectionId) => void
  onSignOut: () => void
  signingOut: boolean
  isGuest?: boolean
  mobileOpen: boolean
  onCloseMobile: () => void
}

const PRIMARY_NAV: {
  id: DashboardSectionId
  label: string
  icon: typeof Home
}[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'tutor', label: 'AI Tutor', icon: Bot },
  { id: 'practice', label: 'Practice & PYQs', icon: Sparkles },
  { id: 'mocks', label: 'Mock Tests', icon: ClipboardCheck },
  { id: 'syllabus', label: 'NCERT Syllabus', icon: BookOpen },
  { id: 'plan', label: 'Study Plan', icon: CalendarDays },
]

export function Sidebar({
  activeSection,
  onSelectSection,
  onSignOut,
  signingOut,
  isGuest = false,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col justify-between py-6 pr-4 pl-5">
      <div>
        {/* Brand Lockup */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
            aria-label="NEETORA Home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111111]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5 text-[#d9f53b]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              >
                <path d="M12 3v18M3 12h18M5.64 5.64l12.72 12.72M18.36 5.64L5.64 18.36" />
              </svg>
            </span>
            <span className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold tracking-tight text-[#111111]">
              neetora
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#52525b] hover:bg-black/5 dark:hover:bg-[#222D27] lg:hidden"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Dashboard" className="mt-8">
          <ul className="space-y-1.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon
              const isActive = activeSection === item.id

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id)
                      onCloseMobile()
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'text-[#52525b] hover:bg-black/[0.04] dark:hover:bg-[#222D27] hover:text-[#111111] dark:hover:text-[#F1F5F2]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className="h-4 w-4 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#d9f53b]"
                      />
                    )}
                  </button>
                </li>
              )
            })}
            <li>
              <Link
                to="/bio-hack"
                onClick={onCloseMobile}
                className="flex w-full items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] dark:hover:bg-[#222D27] hover:text-[#111111] dark:hover:text-[#F1F5F2]"
              >
                <span className="flex items-center gap-3">
                  <Sparkles
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Bio Hack</span>
                </span>
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* Bottom Utility Group */}
      <div className="border-t border-black/[0.06] pt-4">
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => {
                onSelectSection('syllabus')
                onCloseMobile()
              }}
              className="flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-sm font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] dark:hover:bg-[#222D27] hover:text-[#111111] dark:hover:text-[#F1F5F2]"
            >
              <Layers className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Resources</span>
            </button>
          </li>
          <li>
            <Link
              to="/onboarding"
              onClick={onCloseMobile}
              className="flex w-full items-center gap-3 rounded-full px-4 py-2 text-sm font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] dark:hover:bg-[#222D27] hover:text-[#111111] dark:hover:text-[#F1F5F2]"
            >
              <Settings className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Settings</span>
            </Link>
          </li>
          {isGuest ? (
            <li>
              <Link
                to="/login"
                onClick={onCloseMobile}
                className="flex w-full items-center gap-3 rounded-full px-4 py-2 text-sm font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] dark:hover:bg-[#222D27] hover:text-[#111111] dark:hover:text-[#F1F5F2]"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Log in</span>
              </Link>
            </li>
          ) : (
            <li>
              <button
                type="button"
                disabled={signingOut}
                onClick={onSignOut}
                className="flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-sm font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] dark:hover:bg-[#222D27] hover:text-[#111111] dark:hover:text-[#F1F5F2] disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{signingOut ? 'Logging out...' : 'Log out'}</span>
              </button>
            </li>
          )}
          <li>
            <Link
              to="/"
              onClick={onCloseMobile}
              className="flex w-full items-center gap-3 rounded-full px-4 py-2 text-sm font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] dark:hover:bg-[#222D27] hover:text-[#111111] dark:hover:text-[#F1F5F2]"
            >
              <HelpCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Help</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop fixed rail */}
      <aside className="hidden w-[220px] shrink-0 lg:block">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 bg-[#f4f5f6] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}
