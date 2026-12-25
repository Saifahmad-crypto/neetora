import { useEffect, useMemo, useState } from 'react'
import { Pause, Play, RotateCcw, Timer } from 'lucide-react'

const TOTAL_EXAM_MINUTES = 200

const PRESETS = [
  { label: 'Balanced', bio: 50, chem: 55, phy: 75, omr: 20 },
  { label: 'Bio-Fast', bio: 40, chem: 55, phy: 85, omr: 20 },
  { label: 'OMR Safe', bio: 45, chem: 50, phy: 75, omr: 30 },
]

export function SectionPaceCoachCard() {
  const [bio, setBio] = useState(50)
  const [chem, setChem] = useState(55)
  const [phy, setPhy] = useState(75)
  const [omr, setOmr] = useState(20)
  const [running, setRunning] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(0)

  const total = bio + chem + phy + omr
  const diff = TOTAL_EXAM_MINUTES - total

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setElapsedSec((s) => (s + 1 >= TOTAL_EXAM_MINUTES * 60 ? TOTAL_EXAM_MINUTES * 60 : s + 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  const sections = useMemo(
    () => [
      { key: 'bio', label: 'Biology', mins: bio, qs: 90, color: 'bg-[#087F70]' },
      { key: 'chem', label: 'Chemistry', mins: chem, qs: 45, color: 'bg-[#F28C28]' },
      { key: 'phy', label: 'Physics', mins: phy, qs: 45, color: 'bg-emerald-600' },
      { key: 'omr', label: 'OMR Buffer', mins: omr, qs: 0, color: 'bg-slate-500' },
    ],
    [bio, chem, phy, omr],
  )

  const activeSection = useMemo(() => {
    let cursor = 0
    for (const s of sections) {
      const end = cursor + s.mins * 60
      if (elapsedSec < end) {
        return { ...s, remainingSec: end - elapsedSec }
      }
      cursor = end
    }
    return { label: 'Time Up', remainingSec: 0, color: 'bg-red-600' }
  }, [sections, elapsedSec])

  const formatMmSs = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  return (
    <section className="mb-6 rounded-2xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9F0E8] text-[#087F70] dark:bg-emerald-950/60 dark:text-emerald-300">
            <Timer className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              200-Min Section Pace Coach
            </h2>
            <p className="text-[11px] text-[#626B67] dark:text-[#AAB7AE]">
              Plan per-section time budget &amp; track your live pace.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setBio(p.bio)
                setChem(p.chem)
                setPhy(p.phy)
                setOmr(p.omr)
              }}
              className="cursor-pointer rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] px-2.5 py-1 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-slate-700 dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stacked bar */}
      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#E3E9E5] dark:bg-[#222D27]">
        {sections.map((s) => (
          <div
            key={s.key}
            className={`${s.color} h-full transition-all`}
            style={{ width: `${Math.max(0, (s.mins / Math.max(total, 1)) * 100)}%` }}
            title={`${s.label}: ${s.mins} min`}
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Biology (90Q)', val: bio, set: setBio, qs: 90 },
          { label: 'Chemistry (45Q)', val: chem, set: setChem, qs: 45 },
          { label: 'Physics (45Q)', val: phy, set: setPhy, qs: 45 },
          { label: 'OMR Buffer', val: omr, set: setOmr, qs: 0 },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-slate-700 dark:bg-[#111815]"
          >
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#626B67] dark:text-[#AAB7AE]">
              <span>{item.label}</span>
              <span className="text-[#171B1A] dark:text-[#F1F5F2]">{item.val}m</span>
            </div>
            <input
              type="range"
              min={item.qs === 0 ? 5 : 20}
              max={110}
              step={5}
              value={item.val}
              onChange={(e) => item.set(Number(e.target.value))}
              className="mt-2 w-full accent-[#087F70]"
            />
            <p className="mt-1 text-[10px] text-[#626B67] dark:text-[#AAB7AE]">
              {item.qs > 0 ? `~${Math.round((item.val * 60) / item.qs)}s / Q` : 'Final bubble & review'}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-[#111815]">
        <div>
          {diff !== 0 ? (
            <span className="font-semibold text-[#F28C28]">
              Total: {total} min ({diff > 0 ? `${diff}m left` : `${Math.abs(diff)}m over`} 200 min)
            </span>
          ) : (
            <span className="font-semibold text-[#087F70] dark:text-emerald-300">
              {running || elapsedSec > 0
                ? `Now: ${activeSection.label} · ${formatMmSs(activeSection.remainingSec)} left in section`
                : 'Balanced: 200 / 200 min ready'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={diff !== 0}
            onClick={() => setRunning((r) => !r)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#06695C] disabled:opacity-40"
          >
            {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{running ? 'Pause' : elapsedSec > 0 ? 'Resume' : 'Start Clock'}</span>
          </button>
          {elapsedSec > 0 && (
            <button
              type="button"
              onClick={() => {
                setRunning(false)
                setElapsedSec(0)
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E9E5] px-2.5 py-1.5 text-[11px] font-semibold text-[#626B67] hover:text-[#171B1A] dark:border-slate-700 dark:text-[#AAB7AE] dark:hover:bg-[#222D27] dark:hover:text-[#F1F5F2]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
