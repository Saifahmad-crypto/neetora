import { CheckCircle2, Lock, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

export function DisabledHint({ message }: { message: string }) {
  return (
    <p
      role="status"
      className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#626B67] dark:text-[#AAB7AE]"
    >
      <Lock className="h-3 w-3 shrink-0 text-[#F28C28]" aria-hidden="true" />
      <span>{message}</span>
    </p>
  )
}

export function SuccessInlineNotice({
  title,
  detail,
}: {
  title: string
  detail?: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-2 rounded-xl border border-[#087F70]/30 bg-[#D9F0E8]/70 px-3 py-2 text-xs text-[#065F54] dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200"
    >
      <CheckCircle2
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#087F70] dark:text-emerald-400"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        {detail && <p className="mt-0.5 opacity-90">{detail}</p>}
      </div>
    </div>
  )
}

export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
  onAction?: () => void
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#E3E9E5] bg-white p-6 text-center dark:border-slate-700 dark:bg-[#19221E]">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
        {title}
      </p>
      <p className="mx-auto mt-1 max-w-sm text-xs text-[#626B67] dark:text-[#AAB7AE]">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export function SkeletonList({
  rows = 3,
  columns = 1,
}: {
  rows?: number
  columns?: 1 | 2
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading content"
      className={
        columns === 2
          ? 'grid grid-cols-1 gap-4 md:grid-cols-2'
          : 'space-y-3'
      }
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-[#D9F0E8] dark:bg-[#222D27]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-2/3 animate-pulse rounded bg-[#D9F0E8] dark:bg-[#222D27]" />
              <div className="h-2.5 w-1/2 animate-pulse rounded bg-[#E3E9E5] dark:bg-[#222D27]/70" />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <div className="h-5 w-16 animate-pulse rounded-full bg-[#E3E9E5] dark:bg-[#222D27]/70" />
            <div className="h-5 w-20 animate-pulse rounded-full bg-[#E3E9E5] dark:bg-[#222D27]/70" />
          </div>
        </div>
      ))}
    </div>
  )
}
