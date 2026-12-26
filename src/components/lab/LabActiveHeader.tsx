import { ArrowLeft } from 'lucide-react'
import {
  LAB_CATALOG,
  LAB_UNITS,
  getLabEntry,
  type LabSimKey,
} from '../../data/labCatalog'

interface LabActiveHeaderProps {
  activeKey: LabSimKey
  onBackToGallery: () => void
  onSelectSim: (id: LabSimKey) => void
}

export function LabActiveHeader({
  activeKey,
  onBackToGallery,
  onSelectSim,
}: LabActiveHeaderProps) {
  const entry = getLabEntry(activeKey)

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5DFD9] pb-2.5 dark:border-[#344139]">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onBackToGallery}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171B1A] transition-colors hover:border-[#087F70] hover:text-[#087F70] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:border-[#20A889] dark:hover:text-[#20A889]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All Labs</span>
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-sm font-bold text-[#171B1A] sm:text-base dark:text-[#F1F5F2]">
            {entry.title}
          </h1>
          <p className="hidden truncate text-[11px] text-[#4A544F] sm:block dark:text-[#849188]">
            {entry.subject} · {entry.unit} · Class {entry.classLevel}
          </p>
        </div>
      </div>

      {/* Quick Switch Dropdown */}
      <label className="flex shrink-0 items-center gap-1.5">
        <span className="sr-only">Switch simulator</span>
        <select
          value={activeKey}
          onChange={(e) => onSelectSim(e.target.value as LabSimKey)}
          aria-label="Quick switch 3D Lab simulator"
          className="max-w-[175px] cursor-pointer rounded-lg border border-[#D5DFD9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171B1A] focus:border-[#087F70] focus:outline-none sm:max-w-[230px] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2] dark:focus:border-[#20A889]"
        >
          {LAB_UNITS.map((grp) => (
            <optgroup key={`${grp.subject}-${grp.unit}`} label={`${grp.subject} — ${grp.unit}`}>
              {LAB_CATALOG.filter(
                (item) => item.subject === grp.subject && item.unit === grp.unit,
              ).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
    </div>
  )
}
