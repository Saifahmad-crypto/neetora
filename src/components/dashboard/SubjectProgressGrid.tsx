import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SubjectProgressSummary } from '../../data/studentDashboardData'

interface SubjectProgressGridProps {
  subjects: SubjectProgressSummary[]
  isGuest?: boolean
}

export function SubjectProgressGrid({
  subjects,
  isGuest = false,
}: SubjectProgressGridProps) {
  return (
    <section aria-labelledby="subject-progress-title">
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="subject-progress-title"
          className="text-xl tracking-tight text-[#111111]"
        >
          <span className="font-bold">Subject</span>{' '}
          <span className="font-light text-[#4b5563]">progress</span>
        </h2>
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
          PHYSICS · CHEMISTRY · BIOLOGY
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {subjects.map((item) => {
          const percent =
            item.totalChapters > 0
              ? Math.round((item.chaptersCompleted / item.totalChapters) * 100)
              : 0

          return (
            <article
              key={item.subject}
              className="flex flex-col justify-between rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#111111]">
                    {item.subject}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6b7280]">
                    {item.chaptersCompleted} / {item.totalChapters} chapters
                  </p>
                </div>

                <Link
                  to={isGuest ? '/signup' : item.route}
                  aria-label={`Practice ${item.subject}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f5f6] text-[#111111] transition-colors hover:bg-[#e5e7eb]"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-kpi-display text-2xl font-bold text-[#111111]">
                    {percent}%
                  </span>
                  <span className="text-[11px] text-[#6b7280]">
                    {item.accuracyPercent !== null
                      ? `${item.accuracyPercent}% accuracy`
                      : 'Not started yet'}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.subject} syllabus progress`}
                  className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#eceeef]"
                >
                  <div
                    style={{
                      width: `${percent}%`,
                      background: item.accentGradient,
                    }}
                    className="h-full rounded-full transition-all duration-300"
                  />
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
