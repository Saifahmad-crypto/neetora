import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { OnboardingTourModal } from '../onboarding/OnboardingTourModal'
import { ToastContainer } from '../ui/Toast'
import { CommandPalette } from '../ui/CommandPalette'
import { QuickStudyFab } from '../ui/QuickStudyFab'
import { KeyboardShortcutsModal } from '../ui/KeyboardShortcutsModal'
import { WhatsNewModal } from '../ui/WhatsNewModal'
import { InstallAppBanner } from '../ui/InstallAppBanner'
import { StatusBanners } from './StatusBanners'
import {
  Archive,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  Box,
  CalendarDays,
  Home,
  LogIn,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Swords,
  User,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BackToTopButton } from './BackToTopButton'
import { OfflineStatusBadge } from '../ui/OfflineStatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { CHAPTER_META_INDEX } from '../../data/pyqs/lazyCatalog'
import { PomodoroWidget } from './PomodoroWidget'
import { FeedbackModal } from '../feedback/FeedbackModal'

interface AppShellProps {
  title?: string
  subtitle?: string
  actions?: ReactNode
  searchQuery?: string
  onSearchChange?: (val: string) => void
  hideDefaultHeader?: boolean
  hideMobileBottomNav?: boolean
  hideFloatingFab?: boolean
  children: ReactNode
}

const prefetchedRoutes = new Set<string>()
function prefetchRoute(to: string) {
  if (prefetchedRoutes.has(to)) return
  prefetchedRoutes.add(to)
  const map: Record<string, () => Promise<unknown>> = {
    '/ai-tutor': () => import('../../pages/AiTutorPage'),
    '/study-planner': () => import('../../pages/StudyPlannerPage'),
    '/ncert-practice': () => import('../../pages/NcertPracticePage'),
    '/mock-tests': () => import('../../pages/MockTestsPage'),
    '/analytics': () => import('../../pages/TestAnalyticsPage'),
    '/revision-centre': () => import('../../pages/RevisionCentrePage'),
    '/bio-hack': () => import('../../pages/BioHackPage'),
    '/3d-lab': () => import('../../pages/ThreeDLabPage'),
    '/challenge': () => import('../../pages/ChallengePage'),
    '/phy-hack': () => import('../../pages/PhyHackPage'),
    '/chem-hack': () => import('../../pages/ChemHackPage'),
    '/jee-practice': () => import('../../pages/JeePracticePage'),
    '/practice-sheets': () => import('../../pages/PracticeSheetsPage'),
    '/notes-bank': () => import('../../pages/NotesBankPage'),
    '/backlog': () => import('../../pages/BacklogManagerPage'),
  }
  map[to]?.().catch(() => {})
}

const STUDENT_NAV = [
  { label: 'Overview', to: '/dashboard', icon: Home },
  { label: 'AI NEET Tutor', to: '/ai-tutor', icon: Bot },
  { label: 'Study Planner', to: '/study-planner', icon: CalendarDays },
  { label: 'PYQ Practice', to: '/ncert-practice', icon: BookOpen },
  { label: 'JEE Main Practice', to: '/jee-practice', icon: BookOpen },
  { label: 'Practice Sheets', to: '/practice-sheets', icon: BookOpen },
  { label: 'Mock Tests', to: '/mock-tests', icon: BarChart3 },
  { label: 'Friend Battle', to: '/challenge', icon: Swords },
  { label: '3D Lab', to: '/3d-lab', icon: Box },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Revision Centre', to: '/revision-centre', icon: RotateCcw },
  { label: 'Notes & Formulas', to: '/notes-bank', icon: BookMarked },
  { label: 'Backlog Manager', to: '/backlog', icon: Archive },
  { label: 'NEET Toolkit', to: '/neet-toolkit', icon: BookOpen },
  { label: 'Leaderboard', to: '/leaderboard', icon: BarChart3 },
  { label: 'Study Tracker', to: '/tracker', icon: BarChart3 },
  { label: 'Report Bug', to: '/contact?report=bug', icon: Archive },
] as const

export function AppShell({
  title,
  subtitle,
  actions,
  searchQuery = '',
  onSearchChange,
  hideDefaultHeader = false,
  hideMobileBottomNav = false,
  hideFloatingFab = false,
  children,
}: AppShellProps) {
  const { user, profile, isAdmin, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [localQuery, setLocalQuery] = useState(searchQuery)
  const [searchOpen, setSearchOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )

  useEffect(() => {
    const goOffline = () => setIsOffline(true)
    const goOnline = () => setIsOffline(false)
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  const activeQuery = onSearchChange ? searchQuery : localQuery

  useEffect(() => {
    if (title) {
      document.title = `${title} | NEETORA`
    }
    if (subtitle) {
      const meta = document.querySelector('meta[name="description"]')
      if (meta) meta.setAttribute('content', subtitle)
    }
  }, [title, subtitle])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
        setSearchOpen(false)
      } else if (e.key === 'Escape') {
        setSearchOpen(false)
        setPaletteOpen(false)
        setMobileOpen(false)
        searchInputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (title) {
      document.title = `${title} | NEETORA`
    }
    if (subtitle) {
      const meta = document.querySelector('meta[name="description"]')
      if (meta) meta.setAttribute('content', subtitle)
    }
  }, [title, subtitle])

  useEffect(() => {
    if (!mobileOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [mobileOpen])

  const quickResults = useMemo(() => {
    const q = activeQuery.trim().toLowerCase()
    if (!q) {
      return {
        pages: STUDENT_NAV.slice(0, 4),
        chapters: [] as typeof CHAPTER_META_INDEX,
      }
    }
    return {
      pages: STUDENT_NAV.filter((p) =>
        p.label.toLowerCase().includes(q),
      ).slice(0, 4),
      chapters: CHAPTER_META_INDEX.filter(
        (c) =>
          c.chapter.toLowerCase().includes(q) ||
          c.subject.toLowerCase().includes(q),
      ).slice(0, 6),
    }
  }, [activeQuery])

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    navigate('/', { replace: true })
  }

  const [avatarPhoto, setAvatarPhoto] = useState<string | null>(() => {
    try { return localStorage.getItem('neetora_avatar_photo') } catch { return null }
  })
  const [avatarColor, setAvatarColor] = useState<string>(() => {
    try { return localStorage.getItem('neetora_avatar_color') ?? '#e8908c' } catch { return '#e8908c' }
  })

  useEffect(() => {
    if (title) {
      document.title = `${title} | NEETORA`
    }
    if (subtitle) {
      const meta = document.querySelector('meta[name="description"]')
      if (meta) meta.setAttribute('content', subtitle)
    }
  }, [title, subtitle])

  useEffect(() => {
    const sync = () => {
      try {
        setAvatarPhoto(localStorage.getItem('neetora_avatar_photo'))
        setAvatarColor(localStorage.getItem('neetora_avatar_color') ?? '#e8908c')
      } catch {}
    }
    window.addEventListener('neetora-avatar-updated', sync)
    return () => window.removeEventListener('neetora-avatar-updated', sync)
  }, [])

  const initials = (profile?.full_name || user?.email || 'NT')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const sidebarBody = (
    <div className="flex min-h-full flex-col gap-6 py-6 pr-4 pl-5">
      <div>
        {/* Busylamp Brand Lockup */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
            aria-label="NEETORA Home"
          >
            <img
              src="/logo/logo-horizontal.png"
              alt="NEETORA"
              width={140}
              height={46}
              decoding="async"
              className="h-9 w-auto object-contain dark:rounded-xl dark:bg-white/95 dark:px-2.5 dark:py-1"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-full p-1.5 text-[#52525b] hover:bg-black/5 dark:hover:bg-[#222D27] lg:hidden dark:text-slate-400"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Primary" className="mt-6 space-y-5">
          {[
            {
              heading: 'Study',
              items: STUDENT_NAV.filter((i) =>
                [
                  '/dashboard',
                  '/ncert-practice',
                  '/jee-practice',
                  '/practice-sheets',
                  '/mock-tests',
                  '/challenge',
                  '/3d-lab',
                  '/ai-tutor',
                ].includes(i.to),
              ),
            },
            {
              heading: 'Track & Revise',
              items: STUDENT_NAV.filter((i) =>
                [
                  '/study-planner',
                  '/revision-centre',
                  '/notes-bank',
                  '/backlog',
                  '/analytics',
                  '/neet-toolkit',
                  '/leaderboard',
                  '/tracker',
                  '/report-bug',
                ].includes(i.to),
              ),
            },
          ].map((group) => (
            <div key={group.heading}>
              <p className="mb-1.5 px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#434D48] dark:text-slate-400">
                {group.heading}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isRootOverview =
                    location.pathname === '/' && item.to === '/dashboard'
                  const active = isRootOverview || location.pathname === item.to

                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onMouseEnter={() => prefetchRoute(item.to)}
                        onFocus={() => prefetchRoute(item.to)}
                        onClick={() => setMobileOpen(false)}
                        className={`flex w-full items-center justify-between rounded-xl px-4 py-2 text-[13px] font-medium transition-colors ${
                          active
                            ? 'bg-[#087F70] text-white shadow-xs dark:bg-[#087F70]'
                            : 'text-[#171B1A] hover:bg-[#D9F0E8]/60 hover:text-[#087F70] dark:text-slate-200 dark:hover:bg-slate-800/70'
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
                        {active && (
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-[#d9f53b]"
                          />
                        )}
                      </Link>
                    </li>
                  )
                })}
                {group.heading === 'Study' && (
                  <li>
                    <details
                      open={['/bio-hack', '/phy-hack', '/chem-hack'].includes(
                        location.pathname,
                      )}
                      className="group"
                    >
                      <summary className="flex w-full cursor-pointer list-none items-center justify-between rounded-xl px-4 py-2 text-[13px] font-medium text-[#171B1A] transition-colors hover:bg-[#D9F0E8]/60 hover:text-[#087F70] dark:text-slate-200 dark:hover:bg-slate-800/70">
                        <span className="flex items-center gap-3">
                          <BookOpen
                            className="h-4 w-4 shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>NCERT Hack</span>
                        </span>
                        <span className="text-[10px] text-slate-400 transition-transform group-open:rotate-90">
                          ▶
                        </span>
                      </summary>
                      <ul className="mt-1 space-y-1 pl-7">
                        {[
                          { label: 'Bio Hack', to: '/bio-hack' },
                          { label: 'Phy Hack', to: '/phy-hack' },
                          { label: 'Chem Hack', to: '/chem-hack' },
                        ].map((sub) => {
                          const subActive = location.pathname === sub.to
                          return (
                            <li key={sub.to}>
                              <Link
                                to={sub.to}
                                onMouseEnter={() => prefetchRoute(sub.to)}
                                onClick={() => setMobileOpen(false)}
                                className={`block rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                                  subActive
                                    ? 'bg-[#111111] text-white dark:bg-violet-600'
                                    : 'text-[#52525b] hover:bg-black/[0.04] hover:text-[#111111] dark:hover:text-[#F1F5F2] dark:text-slate-300 dark:hover:bg-slate-800/70'
                                }`}
                              >
                                {sub.label}
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </details>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Utility Group */}
      <div className="space-y-1 border-t border-[#E3E9E5] pt-4 dark:border-slate-800">
        {isAdmin && (
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center justify-between rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
              location.pathname === '/admin'
                ? 'bg-[#111111] text-white dark:bg-teal-600'
                : 'text-[#52525b] hover:bg-black/[0.04] hover:text-[#111111] dark:hover:text-[#F1F5F2] dark:text-slate-300 dark:hover:bg-slate-800/70'
            }`}
          >
            <span className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Admin Portal</span>
            </span>
            {location.pathname === '/admin' && (
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#d9f53b]" />
            )}
          </Link>
        )}

        <Link
          to="/profile"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-4 py-2 text-[13px] font-medium transition-colors ${
            location.pathname === '/profile' || location.pathname === '/onboarding'
              ? 'bg-[#087F70] text-white shadow-xs'
              : 'text-[#171B1A] hover:bg-[#D9F0E8]/60 hover:text-[#087F70] dark:text-slate-200 dark:hover:bg-slate-800/70'
          }`}
        >
          <User className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>My Profile</span>
        </Link>

        <Link
          to="/settings"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-4 py-2 text-[13px] font-medium transition-colors ${
            location.pathname === '/settings'
              ? 'bg-[#087F70] text-white shadow-xs'
              : 'text-[#171B1A] hover:bg-[#D9F0E8]/60 hover:text-[#087F70] dark:text-slate-200 dark:hover:bg-slate-800/70'
          }`}
        >
          <Settings className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Settings</span>
        </Link>

        <button
          type="button"
          onClick={(e) => toggleTheme(e)}
          className="flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-[13px] font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] hover:text-[#111111] dark:hover:text-[#F1F5F2] dark:text-slate-300 dark:hover:bg-slate-800/70"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Graphite'}</span>
        </button>

        {user ? (
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-[13px] font-medium text-[#52525b] transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-red-950/40"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{signingOut ? 'Logging out...' : 'Log out'}</span>
          </button>
        ) : (
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 rounded-full px-4 py-2 text-[13px] font-medium text-[#52525b] transition-colors hover:bg-black/[0.04] hover:text-[#111111] dark:hover:text-[#F1F5F2] dark:text-slate-300 dark:hover:bg-slate-800/70"
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Log in</span>
          </Link>
        )}
      </div>
    </div>
  )

  if (user && profile && profile.is_active === false && profile.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAF8] p-4 dark:bg-[#111815]">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm dark:border-red-900/60 dark:bg-[#19221E]">
          <h1 className="text-lg font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            Account Suspended
          </h1>
          <p className="mt-2 text-xs text-[#626B67] dark:text-[#AAB7AE]">
            Your NEETORA account has been temporarily suspended by an administrator. If you believe this is a mistake, please contact support.
          </p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="mt-5 cursor-pointer rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-svh overflow-x-clip bg-[#F8FAF8] text-[#171B1A] dark:bg-[#111815] dark:text-[#F1F5F2]">
      <OfflineStatusBadge />
      {/* Subtle Warm Top-Right Radial Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-8%] h-[420px] w-[740px] rounded-full bg-[radial-gradient(circle,#D9F0E8_0%,transparent_70%)] opacity-45 blur-3xl dark:opacity-10"
      />

      <div className="relative mx-auto flex min-h-svh max-w-[1440px] lg:h-dvh lg:overflow-hidden">
        {/* Desktop Fixed Rail */}
        <aside
          className="hidden w-[220px] shrink-0 border-r border-[#D5DFD9] bg-[#F1F5F2] lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto lg:overscroll-contain dark:border-[#344139] dark:bg-[#151D19]"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {sidebarBody}
        </aside>

        {/* Mobile Slide-Over Drawer (ease-out open, quicker ease-in close) */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, transition: { duration: 0.14, ease: 'easeIn' } }}
                className="fixed inset-0 bg-black/35 backdrop-blur-xs"
                onClick={() => setMobileOpen(false)}
                aria-hidden="true"
              />
              <motion.aside
                initial={prefersReducedMotion ? false : { x: '-100%' }}
                animate={{ x: 0, transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] } }}
                exit={prefersReducedMotion ? undefined : { x: '-100%', transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
                className="relative z-10 h-dvh max-h-dvh w-64 touch-pan-y overflow-y-auto overscroll-contain bg-[#f4f5f6] shadow-2xl dark:bg-[#19221E]"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                {sidebarBody}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div
          className={`flex min-w-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:h-dvh lg:overflow-y-auto lg:overscroll-contain lg:pr-8 lg:pl-4 ${
            hideMobileBottomNav ? '' : 'pb-20 lg:pb-5'
          }`}
        >
          {/* Busylamp Topbar */}
          <header className="relative z-40 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/85 text-[#111111] shadow-xs backdrop-blur-md hover:bg-white dark:hover:bg-[#222D27] lg:hidden dark:bg-[#19221E] dark:text-slate-100"
              >
                <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              </button>

              <div
                className={`relative min-w-0 flex-1 transition-[max-width] duration-200 ease-in-out ${
                  searchOpen ? 'max-w-full sm:max-w-md' : 'max-w-[200px] sm:max-w-[270px]'
                }`}
              >
                <label className="relative flex w-full items-center">
                  <span className="sr-only">Search chapters or pages</span>
                  <Search
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#626B67]"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={activeQuery}
                    onFocus={() => setSearchOpen(true)}
                    onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
                    onChange={(e) => {
                      const val = e.target.value
                      setLocalQuery(val)
                      onSearchChange?.(val)
                      setSearchOpen(true)
                    }}
                    placeholder="Search chapters or tools..."
                    className="h-10 w-full rounded-full border border-[#CBD6D0] bg-white pr-4 pl-10 text-sm text-[#171B1A] shadow-2xs placeholder:text-[#4A544F] focus:border-[#087F70] focus:outline-none sm:pr-12 dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-100 dark:placeholder:text-[#849188]"
                  />
                  <kbd className="pointer-events-none absolute right-3 hidden rounded-md bg-[#F8FAF8] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#626B67] sm:inline-block dark:bg-slate-800 dark:text-slate-400">
                    ⌘K
                  </kbd>
                </label>

                <AnimatePresence>
                  {searchOpen &&
                    (quickResults.pages.length > 0 ||
                      quickResults.chapters.length > 0) && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: -4 }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          y: 0,
                          transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
                        }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : {
                                opacity: 0,
                                scale: 0.94,
                                y: -4,
                                transition: { duration: 0.11, ease: [0.4, 0, 1, 1] },
                              }
                        }
                        style={{ transformOrigin: 'top center' }}
                        className="absolute top-12 left-0 z-50 max-h-80 w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[#E3E9E5] bg-white p-2 shadow-xl sm:right-0 sm:w-full dark:border-slate-700 dark:bg-[#19221E]"
                      >
                      {quickResults.pages.length > 0 && (
                        <div className="mb-1">
                          <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#626B67] dark:text-slate-400">
                            {activeQuery.trim() ? 'Pages' : 'Quick Jump'}
                          </p>
                          {quickResults.pages.map((p) => (
                            <button
                              key={p.to}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault()
                                setSearchOpen(false)
                                navigate(p.to)
                              }}
                              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-[#171B1A] hover:bg-[#D9F0E8]/60 dark:text-slate-100 dark:hover:bg-slate-800"
                            >
                              <span>{p.label}</span>
                              <span className="text-[11px] font-semibold text-[#087F70] dark:text-emerald-400">
                                Open →
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {quickResults.chapters.length > 0 && (
                        <div>
                          <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            NCERT Chapters
                          </p>
                          {quickResults.chapters.map((ch) => (
                            <button
                              key={`${ch.subject}-${ch.slug}`}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault()
                                setSearchOpen(false)
                                navigate(
                                  `/ncert-practice?subject=${encodeURIComponent(ch.subject)}&chapter=${encodeURIComponent(ch.chapter)}`,
                                )
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                                {ch.chapter}
                              </span>
                              <span className="shrink-0 rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                                {ch.subject} · {ch.count} PYQs
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      </motion.div>
                    )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className={searchOpen ? 'hidden sm:block' : 'shrink-0'}>
                <PomodoroWidget />
              </div>
              {actions && <div className="hidden sm:inline-flex">{actions}</div>}
              {user ? (
                <Link
                  to="/profile"
                  className="flex items-center gap-2.5 rounded-full py-0.5 pl-2 pr-0.5 transition hover:bg-black/[0.04] dark:hover:bg-slate-800/60"
                  title="Open My Profile"
                >
                  <div className="hidden text-right sm:block">
                    <p className="text-[13px] font-semibold">
                      {profile?.full_name ?? 'NEET Aspirant'}
                    </p>
                    <p className="text-[11px] text-[#6b7280] dark:text-slate-400">
                      NEET {profile?.neet_attempt_year ?? 2027} · NEETORA
                    </p>
                  </div>
                  {avatarPhoto ? (
                    <img
                      src={avatarPhoto}
                      alt="Profile"
                      loading="lazy"
                      decoding="async"
                      className="h-9 w-9 shrink-0 rounded-full object-cover shadow-xs"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#111111] shadow-xs"
                      style={{ backgroundColor: avatarColor }}
                    >
                      {initials}
                    </div>
                  )}
                </Link>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-[#222D27] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-100"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Log in</span>
                  </Link>
                  <Link
                    to="/signup"
                    className="hidden rounded-full bg-[#087F70] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#06695C] sm:inline-flex"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </header>

          {!hideDefaultHeader && title && (
            <div className="mt-6 flex flex-col gap-3 border-b border-[#E3E9E5] pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#171B1A] sm:text-3xl dark:text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1 text-xs text-[#626B67] dark:text-slate-300">
                    {subtitle}
                  </p>
                )}
              </div>
              {actions && <div className="sm:hidden">{actions}</div>}
            </div>
          )}

          <main className="mt-6 flex-1">
            {children}
          </main>
          <BackToTopButton />

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E3E9E5] py-5 text-xs text-[#626B67] dark:border-slate-800 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/" aria-label="NEETORA Home" className="inline-flex items-center">
                <img
                  src="/logo/logo-horizontal.png"
                  alt="NEETORA"
                  width={112}
                  height={37}
                  loading="lazy"
                  decoding="async"
                  className="h-7 w-auto object-contain dark:rounded-lg dark:bg-white/95 dark:px-2 dark:py-0.5"
                />
              </Link>
              <span>
                &copy; {new Date().getFullYear()} · Built by{' '}
                <Link
                  to="/about"
                  className="font-semibold text-[#111111] hover:underline dark:text-slate-200"
                >
                  Saif Ahmad
                </Link>
              </span>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap gap-5">
              <Link to="/about" className="hover:text-[#111111] dark:hover:text-white">
                About
              </Link>
              <Link to="/privacy" className="hover:text-[#111111] dark:hover:text-white">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-[#111111] dark:hover:text-white">
                Terms
              </Link>
              <Link to="/contact" className="hover:text-[#111111] dark:hover:text-white">
                Contact
              </Link>
              <button
                type="button"
                onClick={() => setFeedbackOpen(true)}
                className="cursor-pointer font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                Send Feedback
              </button>
              <a
                href="https://github.com/Saifahmad-crypto"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#111111] dark:hover:text-white"
              >
                GitHub
              </a>
            </nav>
          </footer>
        </div>
      </div>

      {feedbackOpen && <FeedbackModal onClose={() => setFeedbackOpen(false)} />}

      {!hideMobileBottomNav && (
        <nav
          aria-label="Mobile quick navigation"
          className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-[#E3E9E5] bg-white/90 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden dark:border-[#344139] dark:bg-[#19221E]/90"
        >
          {(
            [
              { label: 'Home', to: '/dashboard', icon: Home },
              { label: 'Practice', to: '/ncert-practice', icon: BookOpen },
              { label: 'Mocks', to: '/mock-tests', icon: BarChart3 },
              { label: '3D Lab', to: '/3d-lab', icon: Box },
              { label: 'AI Tutor', to: '/ai-tutor', icon: Bot },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active =
              location.pathname === item.to ||
              (item.to === '/dashboard' && location.pathname === '/')
            return (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                className={`relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[#087F70] dark:text-[#20A889]'
                    : 'text-[#626B67] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-light-glow"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="pointer-events-none absolute inset-x-1 bottom-0 top-1 rounded-xl bg-gradient-to-t from-[#087F70]/14 via-[#087F70]/5 to-transparent dark:from-[#20A889]/20 dark:via-[#20A889]/6 dark:to-transparent"
                  />
                )}
                <Icon className="relative z-10 h-4.5 w-4.5" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="mobile-nav-light-track"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute -bottom-0.5 h-[3px] w-7 rounded-full bg-[#087F70] shadow-[0_0_10px_rgba(8,127,112,0.75)] dark:bg-[#20A889] dark:shadow-[0_0_12px_rgba(32,168,137,0.85)]"
                  />
                )}
              </Link>
            )
          })}
        </nav>
      )}
      <StatusBanners />
      {isOffline && (
        <div
          role="status"
          className="fixed left-1/2 top-3 z-50 -translate-x-1/2 rounded-full border border-amber-500/30 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-800 shadow-md dark:bg-amber-950/90 dark:text-amber-200"
        >
          You&apos;re offline — cached notes still work
        </div>
      )}
      {!location.pathname.startsWith('/3d-lab') && <OnboardingTourModal />}
      <ToastContainer />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <KeyboardShortcutsModal />
      {!location.pathname.startsWith('/3d-lab') && <WhatsNewModal />}
      <InstallAppBanner />
      {!hideFloatingFab && <QuickStudyFab />}
      <BackToTopButton />
    </div>
  )
}
