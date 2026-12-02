import type { StudentProfile } from '../../types/database'

interface StatusStripProps {
  profile: StudentProfile | null
}

export function StatusStrip({ profile }: StatusStripProps) {
  const items = [
    {
      label: 'Biology',
      sub: 'NCERT Core · Active',
      dotClass: 'bg-[#16a34a]',
    },
    {
      label: 'Physics',
      sub: 'Numericals · In Progress',
      dotClass: 'bg-[#f59e0b]',
    },
    {
      label: 'Chemistry',
      sub: 'Organic · Queued',
      dotClass: 'bg-[#16a34a]',
    },
    {
      label: 'Daily Goal',
      sub: `${profile?.daily_study_hours ?? 6} hrs / day`,
      dotClass: 'bg-[#16a34a]',
    },
    {
      label: 'Prep Mode',
      sub: profile?.preparation_mode ?? 'self-study',
      dotClass: 'bg-[#16a34a]',
    },
    {
      label: 'Language',
      sub: profile?.preferred_language ?? 'English',
      dotClass: 'bg-[#d1d5db]',
    },
    {
      label: 'Target Exam',
      sub: `NEET ${profile?.neet_attempt_year ?? 2027}`,
      dotClass: 'bg-[#16a34a]',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/90 bg-white/75 px-5 py-3.5 shadow-[0_8px_24px_-16px_rgba(17,19,21,0.12)] backdrop-blur-md sm:grid-cols-4 lg:grid-cols-7 dark:border-slate-800 dark:bg-[#0d152a]">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-[#111111] dark:text-white">
              {item.label}
            </span>
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
            />
          </div>
          <p className="mt-0.5 truncate text-[11px] capitalize text-[#6b7280] dark:text-slate-300">
            {item.sub}
          </p>
        </div>
      ))}
    </div>
  )
}
