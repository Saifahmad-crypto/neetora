import type { LabStyle } from './labTheme'

interface LabStyleSwitcherProps {
  value: LabStyle
  onChange: (style: LabStyle) => void
}

const OPTIONS: { id: LabStyle; label: string }[] = [
  { id: 'realistic', label: 'Real' },
  { id: 'cartoon', label: 'Toon' },
  { id: 'neon', label: 'Neon' },
]

/** Compact 3-option segmented control designed to fit at 360px and in fullscreen. */
export function LabStyleSwitcher({ value, onChange }: LabStyleSwitcherProps) {
  return (
    <div
      role="radiogroup"
      aria-label="3D visual style"
      className="inline-flex shrink-0 items-center rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-0.5 dark:border-[#344139] dark:bg-[#111815]"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={`cursor-pointer rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition-colors ${
              active
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
