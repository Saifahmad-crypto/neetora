import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BookOpen,
  CalendarClock,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../common/Button'

type ClassTrack = 'Class 11' | 'Class 12'

const TRACK_TOPICS: Record<
  ClassTrack,
  { subject: string; topic: string; tag: string }[]
> = {
  'Class 11': [
    { subject: 'Physics', topic: 'Laws of Motion', tag: 'Core' },
    { subject: 'Chemistry', topic: 'Chemical Bonding', tag: 'High-Yield' },
    { subject: 'Biology', topic: 'Cell Cycle & Division', tag: 'NCERT' },
  ],
  'Class 12': [
    { subject: 'Physics', topic: 'Electrostatics & Optics', tag: 'Core' },
    { subject: 'Chemistry', topic: 'Aldehydes & Ketones', tag: 'High-Yield' },
    { subject: 'Biology', topic: 'Molecular Inheritance', tag: 'NCERT' },
  ],
}

export function HeroSection() {
  const [selectedTrack, setSelectedTrack] = useState<ClassTrack>('Class 12')
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  return (
    <section
      id="subjects"
      className="relative overflow-hidden bg-white pt-10 pb-20 sm:pt-14 sm:pb-24"
    >
      {/* Top Centered Editorial Stack */}
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Lemon-yellow announcement pill */}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f6ee62] py-1.5 pr-4 pl-2 text-xs font-medium text-[#111315]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111315] text-[#f6ee62]">
              <Zap className="h-3 w-3" aria-hidden="true" />
            </span>
            <span>AI-Powered NEET UG Preparation</span>
          </div>

          <h1
            id="main-heading"
            tabIndex={-1}
            className="mx-auto mt-6 max-w-2xl text-4xl font-semibold tracking-[-0.03em] text-[#111315] outline-none sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]"
          >
            Prepare Smarter
            <span className="block">for Every NEET Goal</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base text-[#5f666d] sm:text-lg">
            With AI-powered NCERT clarity, focused practice, and calm exam
            readiness.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {user ? (
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                onClick={() =>
                  navigate(
                    profile?.onboarding_completed ? '/dashboard' : '/onboarding',
                  )
                }
              >
                {profile?.onboarding_completed
                  ? 'Go to Dashboard'
                  : 'Complete Onboarding'}
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/signup')}
                >
                  Sign up free
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/login')}
                >
                  Log in
                </Button>
              </>
            )}
          </div>
        </motion.div>
      </div>

      {/* Lower Floating Bento Collage with Orbital Arcs & Soft Emerald Glow */}
      <div className="relative mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Subtle 1px concentric orbital arcs & soft emerald ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 flex justify-center overflow-hidden"
        >
          <div className="relative h-[340px] w-full max-w-5xl">
            <div className="absolute -bottom-24 left-1/2 h-[320px] w-[520px] -translate-x-1/2 rounded-full bg-[#247345]/15 blur-[90px]" />
            <div className="absolute bottom-[-220px] left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full border border-[#111315]/[0.06]" />
            <div className="absolute bottom-[-280px] left-1/2 h-[740px] w-[740px] -translate-x-1/2 rounded-full border border-[#111315]/[0.05]" />
            <div className="absolute bottom-[-340px] left-1/2 h-[940px] w-[940px] -translate-x-1/2 rounded-full border border-[#111315]/[0.04]" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-6"
        >
          {/* Left Column Stack */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {/* Top-Left Card: 3 Core Subjects */}
            <div className="rounded-2xl border border-[#111315]/8 bg-white p-4 shadow-[0_14px_35px_-18px_rgba(17,19,21,0.18)]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111315]">
                <Star
                  className="h-3.5 w-3.5 fill-[#111315] text-[#111315]"
                  aria-hidden="true"
                />
                <span>3 Core Subjects Aligned</span>
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#f6ee62] p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#144d2b] text-white">
                  <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#111315]">
                    Biology · NCERT Core
                  </p>
                  <p className="truncate text-xs text-[#3f444a]">
                    Botany &amp; Zoology · Line-by-Line
                  </p>
                </div>
              </div>
            </div>

            {/* Mid-Left Floating Forest-Green Pill */}
            <div className="flex justify-start lg:justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#185432] px-4 py-2 text-xs font-medium text-white shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#f6ee62]" aria-hidden="true" />
                <span>AI Concept Clarity</span>
              </span>
            </div>

            {/* Bottom-Left Frosted Glass KPI Card */}
            <div className="rounded-2xl border border-[#111315]/10 bg-white/80 p-5 shadow-[0_16px_38px_-18px_rgba(17,19,21,0.16)] backdrop-blur-md">
              <p className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-semibold text-[#111315]">
                NCERT.
              </p>
              <p className="mt-3 text-xs font-medium text-[#5f666d]">
                Syllabus Coverage
              </p>
              <div className="mt-1 flex items-end justify-between gap-3">
                <p className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl font-bold tracking-tight text-[#111315]">
                  Class 11–12
                </p>
                <a
                  href="#features"
                  className="rounded-full border border-[#111315]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#111315] transition-colors hover:bg-[#f6f7f8]"
                >
                  Explore
                </a>
              </div>
            </div>
          </div>

          {/* Center Focal Card: Deep Forest Green Study Anchor */}
          <div className="lg:col-span-4">
            <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-b from-[#144d2b] via-[#185432] to-[#113d22] p-6 text-white shadow-[0_24px_50px_-20px_rgba(20,77,43,0.45)] sm:min-h-[370px]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-emerald-200/80">
                    Study Workspace
                  </p>
                  <p className="mt-0.5 font-['Plus_Jakarta_Sans',sans-serif] text-lg font-semibold">
                    NEET UG Focus
                  </p>
                </div>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                  Structured
                </span>
              </div>

              {/* Clean central focal graphic */}
              <div className="my-6 space-y-2.5">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                  <p className="text-xs text-emerald-100/80">Physics</p>
                  <p className="mt-0.5 text-sm font-medium text-white">
                    Concept derivations &amp; numericals
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                  <p className="text-xs text-emerald-100/80">Chemistry</p>
                  <p className="mt-0.5 text-sm font-medium text-white">
                    Organic mechanisms &amp; trends
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/15 pt-4">
                <span className="text-xs font-medium text-emerald-100">
                  Physics · Chemistry · Biology
                </span>
                <span className="rounded-lg bg-[#f6ee62] px-2.5 py-1 text-xs font-semibold text-[#111315]">
                  NCERT First
                </span>
              </div>
            </div>
          </div>

          {/* Right Column Stack */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {/* Top-Right Forest Green Notification Card */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#185432] p-4 text-white shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#144d2b]">
                  <CalendarClock className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Focused Daily Flow</p>
                  <p className="text-xs text-emerald-100/80">
                    Concept + Active Recall
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#f6ee62]">
                Ready
              </span>
            </div>

            {/* Bottom-Right Study Track Comparison Card */}
            <div className="rounded-2xl border border-[#111315]/8 bg-white p-4 shadow-[0_14px_35px_-18px_rgba(17,19,21,0.18)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f6ee62] text-[#111315]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-[#111315]">
                    Syllabus Track
                  </span>
                </div>

                {/* Segmented Pill Toggle */}
                <div
                  role="group"
                  aria-label="Select class track"
                  className="inline-flex rounded-full bg-[#f6f7f8] p-0.5"
                >
                  {(['Class 11', 'Class 12'] as const).map((track) => {
                    const active = selectedTrack === track
                    return (
                      <button
                        key={track}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTrack(track)}
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'bg-[#111315] text-white'
                            : 'text-[#5f666d] hover:text-[#111315]'
                        }`}
                      >
                        {track}
                      </button>
                    )
                  })}
                </div>
              </div>

              <ul className="mt-3.5 space-y-2">
                {TRACK_TOPICS[selectedTrack].map((row, idx) => (
                  <li
                    key={row.subject}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs ${
                      idx === 1
                        ? 'border border-[#111315]/8 bg-white shadow-xs'
                        : 'bg-[#f6f7f8]/80 text-[#5f666d]'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#111315]">
                        {row.subject}
                      </p>
                      <p className="text-[11px] text-[#5f666d]">{row.topic}</p>
                    </div>
                    <span className="rounded-full bg-[#eef0f2] px-2.5 py-0.5 text-[11px] font-medium text-[#111315]">
                      {row.tag}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
