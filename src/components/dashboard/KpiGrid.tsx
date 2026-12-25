import { ArrowUpRight } from 'lucide-react'
import {
  KPI_CARDS,
  type DashboardKpiCard,
  type TimeRangeKey,
} from '../../data/dashboardContent'

interface KpiGridProps {
  timeRange: TimeRangeKey
  rangeLabel: string
}

function CardMotif({ motif }: { motif: DashboardKpiCard['motif'] }) {
  switch (motif) {
    case 'arcs':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 64"
          className="h-14 w-28 text-white/45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <path d="M10 60a50 50 0 0 1 100 0" />
          <path d="M24 60a36 36 0 0 1 72 0" />
          <path d="M38 60a22 22 0 0 1 44 0" />
        </svg>
      )
    case 'orbital':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 64"
          className="h-14 w-28 text-white/45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <ellipse cx="60" cy="32" rx="46" ry="18" />
          <ellipse
            cx="60"
            cy="32"
            rx="46"
            ry="18"
            transform="rotate(24 60 32)"
          />
          <circle cx="60" cy="32" r="5" />
        </svg>
      )
    case 'pulse':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 64"
          className="h-14 w-28 text-white/45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        >
          <path d="M4 34h26l10-18 14 34 12-24 10 8h40" />
        </svg>
      )
    case 'dial':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 64"
          className="h-14 w-28 text-white/45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <circle cx="60" cy="32" r="24" strokeDasharray="3 4" />
          <circle cx="60" cy="32" r="14" />
          <path d="M60 32l12-10" />
        </svg>
      )
    case 'sunburst':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 64"
          className="h-14 w-28 text-white/45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <path d="M60 8v48M36 32h48M43 15l34 34M77 15L43 49" />
          <circle cx="60" cy="32" r="9" />
        </svg>
      )
    case 'wave':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 64"
          className="h-14 w-28 text-white/45"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        >
          <path d="M4 36c16-20 32 20 48 0s32-20 64 0" />
          <path d="M4 46c16-14 32 14 48 0s32-14 64 0" opacity="0.6" />
        </svg>
      )
  }
}

export function KpiGrid({ timeRange, rangeLabel }: KpiGridProps) {
  return (
    <section aria-labelledby="kpi-section-title">
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="kpi-section-title"
          className="text-xl tracking-tight text-[#111111]"
        >
          <span className="font-bold">Every</span>{' '}
          <span className="font-light text-[#4b5563]">study metric</span>
        </h2>
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
          PHYSICS, CHEMISTRY &amp; BIOLOGY · {rangeLabel}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {KPI_CARDS.map((card) => (
          <article
            key={card.id}
            style={{ background: card.gradient }}
            className="relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[20px] p-4.5 shadow-[0_12px_28px_-16px_rgba(17,19,21,0.18)]"
          >
            {/* Top Row */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[13px] font-medium text-[#18181b]">
                {card.title}
              </h3>
              <button
                type="button"
                aria-label={`Inspect ${card.title}`}
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/65 text-[#111111] transition-colors hover:bg-white dark:hover:bg-[#222D27]"
              >
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Subtle Line-Art Motif */}
            <div className="pointer-events-none my-1 flex justify-end">
              <CardMotif motif={card.motif} />
            </div>

            {/* Bottom Metric + Delta + Caption */}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-kpi-display text-[30px] leading-none font-bold text-[#111111]">
                  {card.valueByRange[timeRange]}
                </span>
                <span className="rounded-full bg-[#16dc4e] px-2 py-0.5 text-[10px] font-bold text-[#052e16]">
                  {card.delta}
                </span>
              </div>
              <p className="mt-2 truncate text-[11px] text-[#18181b]/70">
                {card.caption}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
