import { useState, type ReactNode } from 'react'
import {
  Archive,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  CalendarDays,
  Home,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

interface AppShellProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
}

const STUDENT_NAV = [
  { label: 'Dashboard', to: '/dashboard', icon: Home },
  { label: 'AI NEET Tutor', to: '/ai-tutor', icon: Bot },
  { label: 'Study Planner', to: '/study-planner', icon: CalendarDays },
  { label: 'NCERT Practice', to: '/ncert-practice', icon: BookOpen },
  { label: 'Test & Analytics', to: '/test-analytics', icon: BarChart3 },
  { label: 'Revision Centre', to: '/revision-centre', icon: RotateCcw },
  { label: 'Notes & Formulas', to: '/notes-bank', icon: BookMarked },
  { label: 'Backlog Manager', to: '/backlog', icon: Archive },
] as const

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: AppShellProps) {
  const { user, profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    navigate('/', { replace: true })
  }

  const initials = (profile?.full_name || user?.email || 'ST')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 py-1">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2.5 font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-teal-500 text-sm font-extrabold text-white shadow-sm">
              N
            </span>
            <span>
              NEET<span className="text-teal-600 dark:text-teal-400">ORA</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary" className="mt-6 space-y-1">
          {STUDENT_NAV.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-violet-600 text-white shadow-sm dark:bg-violet-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            )
          })}

          <div className="pt-3">
            <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Admin
            </p>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                location.pathname === '/admin'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-950/50'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Admin Exam Panel</span>
            </Link>
          </div>
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
        >
          <span className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-violet-600" aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark navy'}</span>
          </span>
        </button>

        {user ? (
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{signingOut ? 'Logging out...' : 'Log out'}</span>
          </button>
        ) : (
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Log in (Optional)</span>
          </Link>
        )}
      </div>
    </div>
  )

  return (
    <div className="flex min-h-svh bg-slate-50 text-slate-900 dark:bg-[#080e1f] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block dark:border-slate-800/80 dark:bg-[#0d152a]">
        {sidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-68 border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0d152a]">
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800/80 dark:bg-[#080e1f]/90">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div>
                <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold tracking-tight sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {actions}
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold">
                  {profile?.full_name ?? 'Student'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  NEET {profile?.neet_attempt_year ?? 2027}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-teal-500 text-xs font-bold text-white"
              >
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
