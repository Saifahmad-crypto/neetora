import { useEffect, useState } from 'react'
import { ArrowRight, PlayCircle } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

const LAST_SESSION_KEY = 'neetora_last_study_session'

const STUDY_ROUTES: Record<string, string> = {
  '/bio-hack': 'BioHack Active Recall',
  '/ncert-practice': 'NCERT PYQ Practice',
  '/mock-tests': 'Mock Tests',
  '/practice-sheets': 'Practice Sheets',
  '/ai-tutor': 'AI NEET Tutor',
  '/revision-centre': 'Revision Centre',
}

export function useTrackLastSession() {
  const { pathname } = useLocation()
  useEffect(() => {
    const label = STUDY_ROUTES[pathname]
    if (!label) return
    try {
      localStorage.setItem(
        LAST_SESSION_KEY,
        JSON.stringify({ path: pathname, label, ts: Date.now() }),
      )
    } catch {
      // ignore
    }
  }, [pathname])
}

export function QuickResumeCard() {
  const navigate = useNavigate()
  const [session, setSession] = useState<{ path: string; label: string } | null>(
    null,
  )

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LAST_SESSION_KEY)
      if (raw) setSession(JSON.parse(raw))
    } catch {
      // ignore
    }
  }, [])

  if (!session) return null

  return (
    <button
      type="button"
      onClick={() => navigate(session.path)}
      className="flex w-full items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-left transition hover:bg-emerald-100/70 dark:border-emerald-900/50 dark:bg-emerald-950/30"
    >
      <div className="flex items-center gap-3">
        <PlayCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Continue where you left off
          </p>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {session.label}
          </p>
        </div>
      </div>
      <ArrowRight className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
    </button>
  )
}
