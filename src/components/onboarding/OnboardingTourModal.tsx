import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, Sparkles, Target, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const TOUR_STORAGE_KEY = 'neetora_onboarding_tour_v1_done'

const STEPS = [
  {
    title: 'Welcome to NEETORA',
    desc: 'Track your daily study streak, syllabus mastery, and 60s rapid-fire drills right from your Overview.',
    route: '/overview',
    cta: 'Go to Overview',
    icon: Target,
  },
  {
    title: 'NCERT & BioHack Active Recall',
    desc: 'Revise every NCERT Biology line with 2,000+ fill-in-the-blank & True/False active recall cards.',
    route: '/bio-hack',
    cta: 'Open BioHack',
    icon: BookOpen,
  },
  {
    title: 'Timed Mock Tests & Analytics',
    desc: 'Attempt full NEET-pattern mock tests and review your accuracy, rank prediction, and weak chapters.',
    route: '/mock-tests',
    cta: 'View Mock Tests',
    icon: Sparkles,
  },
]

export function OnboardingTourModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_STORAGE_KEY)) {
        const t = setTimeout(() => setOpen(true), 900)
        return () => clearTimeout(t)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const finish = (goRoute?: string) => {
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, '1')
    } catch {
      // ignore
    }
    setOpen(false)
    if (goRoute) navigate(goRoute)
  }

  if (!open) return null

  const current = STEPS[step]
  const Icon = current.icon

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            Step {step + 1} of {STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => finish()}
            aria-label="Skip tour"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {current.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {current.desc}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => finish()}
            className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finish(current.route)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Get Started</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
