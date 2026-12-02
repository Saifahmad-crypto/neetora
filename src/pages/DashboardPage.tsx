import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { KpiGrid } from '../components/dashboard/KpiGrid'
import { NeedsAttentionRail } from '../components/dashboard/NeedsAttentionRail'
import {
  Sidebar,
  type DashboardSectionId,
} from '../components/dashboard/Sidebar'
import { StatusStrip } from '../components/dashboard/StatusStrip'
import { SubjectFocusCard } from '../components/dashboard/SubjectFocusCard'
import { Topbar } from '../components/dashboard/Topbar'
import { useAuth } from '../context/AuthContext'
import { TIME_RANGES, type TimeRangeKey } from '../data/dashboardContent'
import type { StudentProfile } from '../types/database'

const PREVIEW_PROFILE: StudentProfile = {
  id: 'preview',
  full_name: 'Aarav Sharma',
  neet_attempt_year: 2027,
  preparation_mode: 'both',
  preferred_language: 'English',
  daily_study_hours: 8,
  onboarding_completed: true,
  created_at: '',
  updated_at: '',
}

export function DashboardPage({
  previewMode = false,
}: {
  previewMode?: boolean
}) {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const isGuest = previewMode && !user
  const activeProfile = isGuest ? PREVIEW_PROFILE : profile

  const [activeSection, setActiveSection] =
    useState<DashboardSectionId>('overview')
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('7d')
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    if (previewMode) {
      navigate('/', { replace: true })
      return
    }
    setSigningOut(true)
    await signOut()
    navigate('/', { replace: true })
  }

  const activeRangeLabel =
    TIME_RANGES.find((r) => r.key === timeRange)?.label.toUpperCase() ??
    'LAST 7 DAYS'

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-[#eceeef] text-[#111111]">
      {/* Warm champagne / peach-gold radial ambient glow at top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-8%] h-[420px] w-[720px] rounded-full bg-[radial-gradient(circle,#fff6e8_0%,#f2d8b8_45%,transparent_72%)] opacity-85 blur-3xl"
      />

      <div className="relative mx-auto flex min-h-svh max-w-[1440px]">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onSignOut={handleSignOut}
          signingOut={signingOut}
          isGuest={isGuest}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:pr-8 lg:pl-4">
          <Topbar
            profile={activeProfile}
            userEmail={isGuest ? 'preview@neetora.in' : user?.email}
            isGuest={isGuest}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          {/* Hero Header Row */}
          <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6b7280]">
                NEETORA · NEET {activeProfile?.neet_attempt_year ?? 2027} ·{' '}
                {activeProfile?.preferred_language ?? 'English'}
              </p>
              <h1 className="mt-1 text-3xl tracking-tight text-[#111111] sm:text-[34px]">
                <span className="font-bold">Student</span>{' '}
                <span className="font-light text-[#4b5563]">home</span>
              </h1>
              <p className="mt-1 text-xs text-[#6b7280]">
                {activeProfile?.daily_study_hours ?? 6}h daily study target ·{' '}
                <span className="capitalize">
                  {activeProfile?.preparation_mode ?? 'self-study'}
                </span>{' '}
                mode
              </p>
            </div>

            {/* Time Range Segmented Pill + Primary CTA */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="Select time range"
                className="inline-flex flex-wrap rounded-full border border-white/90 bg-white/80 p-1 shadow-xs backdrop-blur-md"
              >
                {TIME_RANGES.map((range) => {
                  const isActive = timeRange === range.key
                  return (
                    <button
                      key={range.key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setTimeRange(range.key)}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#111111] text-white'
                          : 'text-[#52525b] hover:text-[#111111]'
                      }`}
                    >
                      {range.label}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#27272a]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start practice</span>
              </button>
            </div>
          </div>

          {/* Horizontal Status Strip */}
          <div className="mt-5">
            <StatusStrip profile={activeProfile} />
          </div>

          {/* Main 2-Column Workspace (Center 66% + Right Rail 34%) */}
          {activeSection === 'overview' ? (
            <main className="mt-6 grid flex-1 grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="space-y-6 xl:col-span-8">
                <KpiGrid
                  timeRange={timeRange}
                  rangeLabel={activeRangeLabel}
                />
                <SubjectFocusCard searchQuery={searchQuery} />
              </div>

              <div className="xl:col-span-4">
                <NeedsAttentionRail />
              </div>
            </main>
          ) : (
            <main className="mt-6 flex-1">
              <div className="rounded-[20px] bg-white p-8 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)]">
                <span className="inline-block rounded-full bg-[#d9f53b] px-3 py-1 text-xs font-semibold text-[#111111]">
                  Module Ready Next
                </span>
                <h2 className="mt-4 text-2xl font-bold capitalize text-[#111111]">
                  {activeSection} workspace
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[#6b7280]">
                  This section will be connected to your personalized NEET
                  study engine in the next milestone.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection('overview')}
                  className="mt-6 cursor-pointer rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#27272a]"
                >
                  Back to Overview
                </button>
              </div>
            </main>
          )}
        </div>
      </div>
    </div>
  )
}
