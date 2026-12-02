import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ActivityAndTasksRail } from '../components/dashboard/ActivityAndTasksRail'
import { DailyGoalCard } from '../components/dashboard/DailyGoalCard'
import { QuickAccessGrid } from '../components/dashboard/QuickAccessGrid'
import { Sidebar } from '../components/dashboard/Sidebar'
import { StatusStrip } from '../components/dashboard/StatusStrip'
import { SubjectProgressGrid } from '../components/dashboard/SubjectProgressGrid'
import { Topbar } from '../components/dashboard/Topbar'
import { UpcomingScheduleCard } from '../components/dashboard/UpcomingScheduleCard'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_SUBJECT_PROGRESS } from '../data/studentDashboardData'
import {
  fetchStudentDashboardSnapshot,
  type StudentDashboardSnapshot,
} from '../services/dashboardService'
import type { StudentProfile } from '../types/database'

const GUEST_PROFILE: StudentProfile = {
  id: 'guest',
  full_name: 'NEET Aspirant',
  neet_attempt_year: 2027,
  preparation_mode: 'self-study',
  preferred_language: 'English',
  daily_study_hours: 6,
  onboarding_completed: true,
  created_at: '',
  updated_at: '',
}

const INITIAL_SNAPSHOT: StudentDashboardSnapshot = {
  todayHoursLogged: 0,
  todayQuestionsSolved: 0,
  subjectProgress: DEFAULT_SUBJECT_PROGRESS,
  upcomingItems: [],
  pendingTasks: [],
  recentActivity: [],
}

export function DashboardPage({
  previewMode = false,
}: {
  previewMode?: boolean
}) {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const isGuest = previewMode && !user
  const activeProfile = isGuest ? GUEST_PROFILE : profile

  const [snapshot, setSnapshot] =
    useState<StudentDashboardSnapshot>(INITIAL_SNAPSHOT)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    let active = true
    if (isGuest) {
      setSnapshot(INITIAL_SNAPSHOT)
      return
    }
    fetchStudentDashboardSnapshot(user?.id).then((data) => {
      if (active) setSnapshot(data)
    })
    return () => {
      active = false
    }
  }, [isGuest, user?.id])

  const handleSignOut = async () => {
    if (isGuest) {
      navigate('/', { replace: true })
      return
    }
    setSigningOut(true)
    await signOut()
    navigate('/', { replace: true })
  }

  const firstName =
    activeProfile?.full_name?.trim().split(/\s+/)[0] || 'Student'

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-[#eceeef] text-[#111111]">
      {/* Warm champagne / peach-gold radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-8%] h-[420px] w-[720px] rounded-full bg-[radial-gradient(circle,#fff6e8_0%,#f2d8b8_45%,transparent_72%)] opacity-85 blur-3xl"
      />

      <div className="relative mx-auto flex min-h-svh max-w-[1440px]">
        <Sidebar
          onSignOut={handleSignOut}
          signingOut={signingOut}
          isGuest={isGuest}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:pr-8 lg:pl-4">
          <Topbar
            profile={activeProfile}
            userEmail={isGuest ? undefined : user?.email}
            isGuest={isGuest}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          {/* 1. Welcome Section */}
          <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6b7280]">
                NEETORA · TARGET NEET {activeProfile?.neet_attempt_year ?? 2027}{' '}
                · {activeProfile?.preferred_language ?? 'English'}
              </p>
              <h1 className="mt-1 text-3xl tracking-tight text-[#111111] sm:text-[34px]">
                <span className="font-bold">Welcome,</span>{' '}
                <span className="font-light text-[#4b5563]">{firstName}</span>
              </h1>
              <p className="mt-1 text-xs text-[#6b7280]">
                {activeProfile?.daily_study_hours ?? 6}h daily study goal ·{' '}
                <span className="capitalize">
                  {activeProfile?.preparation_mode ?? 'self-study'}
                </span>{' '}
                mode
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={isGuest ? '/signup' : '/study-planner'}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/85 px-4 py-2 text-xs font-semibold text-[#111111] shadow-xs transition-colors hover:bg-white"
              >
                <span>Open Study Planner</span>
              </Link>
              <Link
                to={isGuest ? '/signup' : '/ncert-practice'}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#27272a]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start practice</span>
              </Link>
            </div>
          </div>

          {/* Horizontal Status Strip */}
          <div className="mt-5">
            <StatusStrip profile={activeProfile} />
          </div>

          {/* Main 2-Column Workspace */}
          <main className="mt-6 grid flex-1 grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="space-y-6 xl:col-span-8">
              {/* 2. Today's Study Progress & Daily Goal Tracker */}
              <DailyGoalCard
                dailyGoalHours={activeProfile?.daily_study_hours ?? 6}
                todayHoursLogged={snapshot.todayHoursLogged}
                todayQuestionsSolved={snapshot.todayQuestionsSolved}
                isGuest={isGuest}
              />

              {/* 3. Quick Access Modules */}
              <QuickAccessGrid isGuest={isGuest} />

              {/* 4. Subject-Wise Progress Cards (Physics, Chemistry, Biology) */}
              <SubjectProgressGrid
                subjects={snapshot.subjectProgress}
                isGuest={isGuest}
              />

              {/* 5. Upcoming Tests & Scheduled Study Sessions */}
              <UpcomingScheduleCard
                items={snapshot.upcomingItems}
                searchQuery={searchQuery}
                isGuest={isGuest}
              />
            </div>

            {/* 6. Recent Activity & Pending Tasks */}
            <div className="xl:col-span-4">
              <ActivityAndTasksRail
                pendingTasks={snapshot.pendingTasks}
                recentActivity={snapshot.recentActivity}
                isGuest={isGuest}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
