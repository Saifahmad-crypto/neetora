import { AlertTriangle, Info, MoreHorizontal } from 'lucide-react'
import { ATTENTION_ITEMS } from '../../data/dashboardContent'

export function NeedsAttentionRail() {
  return (
    <aside
      aria-labelledby="needs-attention-title"
      className="flex h-full flex-col rounded-[20px] bg-white p-5 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.12)] sm:p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="needs-attention-title"
            className="text-xl tracking-tight text-[#111111]"
          >
            <span className="font-bold">Needs</span>{' '}
            <span className="font-light text-[#4b5563]">attention</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#6b7280]">
            Priority revisions &amp; upcoming checkpoints
          </p>
        </div>

        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#111111] px-1.5 text-xs font-semibold text-white">
          {ATTENTION_ITEMS.length}
        </span>
      </div>

      {/* Feed Items */}
      <ul className="mt-5 divide-y divide-[#f1f5f9]">
        {ATTENTION_ITEMS.map((item) => {
          const isHigh = item.priority === 'high'

          return (
            <li key={item.id} className="py-4 first:pt-1 last:pb-1">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isHigh
                      ? 'bg-[#fde2e1] text-[#dc2626]'
                      : 'bg-[#f3f4f6] text-[#4b5563]'
                  }`}
                >
                  {isHigh ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <Info className="h-4 w-4" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="text-[13px] font-semibold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#6b7280]">
                    {item.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
                        isHigh
                          ? 'bg-[#111111] text-white hover:bg-[#27272a]'
                          : 'border border-[#e5e7eb] bg-white text-[#111111] hover:bg-[#f9fafb]'
                      }`}
                    >
                      {item.ctaLabel}
                    </button>
                    <button
                      type="button"
                      aria-label={`More options for ${item.title}`}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#e5e7eb] text-[#6b7280] transition-colors hover:bg-[#f9fafb] hover:text-[#111111] dark:hover:text-[#F1F5F2]"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
