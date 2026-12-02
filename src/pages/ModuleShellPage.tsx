import { ArrowLeft, CalendarDays, BarChart3, RotateCcw, BookOpen, Bot } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Topbar } from '../components/dashboard/Topbar'
import { useAuth } from '../context/AuthContext'

export type ModuleKey =
  | 'study-planner'
  | 'test-analytics'
  | 'revision-centre'
  | 'ncert-practice'
  | 'ai-tutor'

const MODULE_META: Record<
  ModuleKey,
  {
    title: string
    subtitle: string
    description: string
    icon: typeof CalendarDays
    accentBg: string
  }
> = {
  'study-planner': {
    title: 'Study Planner',
    subtitle: 'Daily schedule & NEET chapter roadmap',
    description:
      'Plan your daily Physics, Chemistry, and Biology blocks around your target NEET attempt and available study hours.',
    icon: CalendarDays,
    accentBg: 'linear-gradient(135deg, #c2b842 0%, #e5d278 100%)',
  },
  'test-analytics': {
    title: 'Test Analytics',
    subtitle: 'Accuracy, speed & negative-marking insights',
    description:
      'Review mock test performance breakdowns, time-per-question pacing, and subject-level accuracy trends.',
    icon: BarChart3,
    accentBg: 'linear-gradient(135deg, #9aaae0 0%, #d8a2cc 100%)',
  },
  'revision-centre': {
    title: 'Revision Centre',
    subtitle: 'Spaced repetition & high-yield recall',
    description:
      'Revisit formulas, NCERT Biology diagrams, and organic reaction mechanisms on a structured revision loop.',
    icon: RotateCcw,
    accentBg: 'linear-gradient(135deg, #ebb37a 0%, #f5dab5 100%)',
  },
  'ncert-practice': {
    title: 'NCERT Practice',
    subtitle: 'Chapter-wise MCQs & PYQ drills',
    description:
      'Practice line-by-line NCERT questions and previous-year NEET problems across Class 11 and Class 12.',
    icon: BookOpen,
    accentBg: 'linear-gradient(135deg, #83cbbd 0%, #c8ebe1 100%)',
  },
  'ai-tutor': {
    title: 'AI Tutor',
    subtitle: 'Step-by-step NEET concept guidance',
    description:
      'Ask doubts in Physics, Chemistry, or Biology and get clear, NCERT-aligned explanations tailored to your pace.',
    icon: Bot,
    accentBg: 'linear-gradient(135deg, #f291b6 0%, #f9cddf 100%)',
  },
}

export function ModuleShellPage({ moduleKey }: { moduleKey: ModuleKey }) {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const meta = MODULE_META[moduleKey]
  const Icon = meta.icon

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-[#eceeef] text-[#111111]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-8%] h-[420px] w-[720px] rounded-full bg-[radial-gradient(circle,#fff6e8_0%,#f2d8b8_45%,transparent_72%)] opacity-85 blur-3xl"
      />

      <div className="relative mx-auto flex min-h-svh max-w-[1440px]">
        <Sidebar
          onSignOut={handleSignOut}
          signingOut={signingOut}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:pr-8 lg:pl-4">
          <Topbar
            profile={profile}
            userEmail={user?.email}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main className="mt-8 flex-1">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#111111] shadow-xs transition-colors hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Link>

            <div className="mt-5 rounded-[24px] bg-white p-7 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-10">
              <div
                style={{ background: meta.accentBg }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl text-[#111111]"
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>

              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
                Module Shell · Coming Next
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#111111]">
                {meta.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-[#4b5563]">
                {meta.subtitle}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6b7280]">
                {meta.description}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#27272a]"
                >
                  Return to Student Home
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
