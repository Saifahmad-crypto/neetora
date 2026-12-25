import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useTheme } from '../context/ThemeContext'
import {
  VALID_BOND_PAIRS,
  VSEPR_ENTRIES,
  getValidLonePairsForBondPairs,
  getVseprEntry,
} from '../data/chemistry/vseprData'

const VseprCanvas = lazy(() =>
  import('../components/lab/VseprCanvas').then((m) => ({ default: m.VseprCanvas })),
)

type LabSubject = 'Chemistry' | 'Physics' | 'Biology'

export function ThreeDLabPage() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [searchParams] = useSearchParams()
  const molParam = searchParams.get('mol')
  const preselected = useMemo(
    () => (molParam ? VSEPR_ENTRIES.find((e) => e.id === molParam) : undefined),
    [molParam],
  )

  const [subject, setSubject] = useState<LabSubject>('Chemistry')
  const [simulatorOpen, setSimulatorOpen] = useState(true)
  const [bondPairs, setBondPairs] = useState<number>(() => preselected?.bondPairs ?? 4)
  const [lonePairs, setLonePairs] = useState<number>(() => preselected?.lonePairs ?? 0)
  const [showLonePairs, setShowLonePairs] = useState<boolean>(true)
  const [showBondAngles, setShowBondAngles] = useState<boolean>(false)
  const [resetTrigger, setResetTrigger] = useState<number>(0)
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const canvasCardRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false)
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {})
        }
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isFullscreen])

  const handleToggleFullscreen = async () => {
    if (isFullscreen) {
      setIsFullscreen(false)
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {})
      }
      return
    }
    setIsFullscreen(true)
    const el = canvasCardRef.current
    if (el && typeof el.requestFullscreen === 'function') {
      await el.requestFullscreen().catch(() => {})
    }
  }

  const validLonePairs = useMemo(
    () => getValidLonePairsForBondPairs(bondPairs),
    [bondPairs],
  )

  const activeEntry = useMemo(
    () =>
      getVseprEntry(bondPairs, lonePairs) ??
      getVseprEntry(bondPairs, validLonePairs[0] ?? 0)!,
    [bondPairs, lonePairs, validLonePairs],
  )

  const handleSelectBondPairs = (bp: number) => {
    setBondPairs(bp)
    const allowed = getValidLonePairsForBondPairs(bp)
    if (!allowed.includes(lonePairs)) {
      setLonePairs(allowed[0] ?? 0)
    }
  }

  const controlsBody = (
    <div className="space-y-3">
      {/* Bond Pairs */}
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-[#434D48] dark:text-[#AAB7AE]">
          <span>Bond pairs</span>
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {bondPairs}
          </span>
        </div>
        <div className="mt-1.5 grid grid-cols-5 gap-1.5" role="group" aria-label="Bond pairs">
          {VALID_BOND_PAIRS.map((bp) => {
            const active = bp === bondPairs
            return (
              <button
                key={bp}
                type="button"
                onClick={() => handleSelectBondPairs(bp)}
                className={`cursor-pointer rounded-lg border py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                    : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                }`}
              >
                {bp}
              </button>
            )
          })}
        </div>
      </div>

      {/* Lone Pairs */}
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-[#434D48] dark:text-[#AAB7AE]">
          <span>Lone pairs</span>
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {lonePairs}
          </span>
        </div>
        <div className="mt-1.5 grid grid-cols-4 gap-1.5" role="group" aria-label="Lone pairs">
          {[0, 1, 2, 3].map((lp) => {
            const allowed = validLonePairs.includes(lp)
            const active = lp === lonePairs && allowed
            return (
              <button
                key={lp}
                type="button"
                disabled={!allowed}
                onClick={() => setLonePairs(lp)}
                className={`rounded-lg border py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'cursor-pointer border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                    : allowed
                      ? 'cursor-pointer border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                      : 'cursor-not-allowed border-[#D5DFD9]/60 bg-transparent text-[#4A544F]/40 dark:border-[#344139]/50 dark:text-[#849188]/40'
                }`}
              >
                {lp}
              </button>
            )
          })}
        </div>
        <p className="mt-1 text-[11px] text-[#4A544F] dark:text-[#849188]">
          Only valid NCERT combinations are enabled.
        </p>
      </div>

      {/* Display toggles */}
      <div className="space-y-1.5">
        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]">
          <span>Show bond angles</span>
          <input
            type="checkbox"
            checked={showBondAngles}
            onChange={(e) => setShowBondAngles(e.target.checked)}
            className="h-4 w-4 accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
        {activeEntry.lonePairs > 0 && (
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]">
            <span>Show lone pairs</span>
            <input
              type="checkbox"
              checked={showLonePairs}
              onChange={(e) => setShowLonePairs(e.target.checked)}
              className="h-4 w-4 accent-[#087F70] dark:accent-[#20A889]"
            />
          </label>
        )}
      </div>

      {/* NCERT Details */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Molecular shape</dt>
          <dd className="text-right font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.shapeName}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Electron geometry</dt>
          <dd className="text-right font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.electronGeometry}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Hybridisation</dt>
          <dd className="text-right font-semibold text-[#087F70] dark:text-[#20A889]">
            {activeEntry.hybridisation}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Bond angle</dt>
          <dd className="text-right font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.bondAngle}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">NCERT example</dt>
          <dd className="text-right font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.example}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {activeEntry.note}
      </p>
    </div>
  )

  return (
    <AppShell
      title="3D Lab"
      hideDefaultHeader
      hideFloatingFab
    >
      <div className="mt-3 space-y-3">
        {/* Compact single-row header + Subject Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5DFD9] pb-2.5 dark:border-[#344139]">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-lg font-bold tracking-tight text-[#171B1A] dark:text-[#F1F5F2]">
              3D Lab
            </h1>
            <span className="hidden text-xs text-[#434D48] sm:inline dark:text-[#AAB7AE]">
              Molecule Shapes (VSEPR)
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter 3D Lab by subject"
            className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]"
          >
            {(['Chemistry', 'Physics', 'Biology'] as LabSubject[]).map((subj) => {
              const active = subject === subj
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSubject(subj)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                      : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                  }`}
                >
                  {subj}
                </button>
              )
            })}
          </div>
        </div>

        {subject !== 'Chemistry' ? (
          <div className="rounded-xl border border-[#D5DFD9] bg-white p-8 text-center dark:border-[#344139] dark:bg-[#19221E]">
            <p className="text-sm font-medium text-[#171B1A] dark:text-[#F1F5F2]">
              No {subject} models added yet.
            </p>
            <p className="mt-1 text-xs text-[#434D48] dark:text-[#AAB7AE]">
              Switch to Chemistry to open VSEPR Molecule Shapes.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Compact Molecule Shapes card */}
            {!simulatorOpen && (
              <button
                type="button"
                onClick={() => setSimulatorOpen(true)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#D5DFD9] bg-white px-4 py-3 text-left transition-colors hover:border-[#087F70] dark:border-[#344139] dark:bg-[#19221E]"
              >
                <div>
                  <h2 className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    Molecule Shapes (VSEPR)
                  </h2>
                  <p className="mt-0.5 text-xs text-[#434D48] dark:text-[#AAB7AE]">
                    Chemistry · 13 NCERT geometries
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-[#D9F0E8] px-2.5 py-1 text-[11px] font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                  {activeEntry.example}
                </span>
              </button>
            )}

            {simulatorOpen && (
              <div className="grid grid-cols-1 gap-3 lg:h-[calc(100svh-8.5rem)] lg:min-h-[460px] lg:max-h-[680px] lg:grid-cols-12">
                {/* Large 3D Canvas */}
                <div
                  ref={canvasCardRef}
                  className={
                    isFullscreen
                      ? 'fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#F3F7F4] dark:bg-[#141C18]'
                      : 'flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#D5DFD9] bg-[#F3F7F4] lg:col-span-8 dark:border-[#344139] dark:bg-[#141C18]'
                  }
                >
                  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#D5DFD9] bg-white px-3.5 py-2 dark:border-[#344139] dark:bg-[#19221E]">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {activeEntry.example} · {activeEntry.shapeName}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {activeEntry.bondPairs} bond · {activeEntry.lonePairs} lone ·{' '}
                        {activeEntry.hybridisation} · {activeEntry.bondAngle}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setResetTrigger((n) => n + 1)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Reset view</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleFullscreen()}
                        aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen'}
                        title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                      >
                        {isFullscreen ? (
                          <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span className="hidden sm:inline">
                          {isFullscreen ? 'Exit' : 'Fullscreen'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div
                    className={
                      isFullscreen
                        ? 'min-h-0 flex-1 w-full'
                        : 'h-[380px] w-full sm:h-[440px] lg:h-auto lg:min-h-0 lg:flex-1'
                    }
                  >
                    <Suspense
                      fallback={
                        <div className="flex h-full w-full items-center justify-center text-xs text-[#434D48] dark:text-[#AAB7AE]">
                          Loading 3D canvas...
                        </div>
                      }
                    >
                      <VseprCanvas
                        entry={activeEntry}
                        isDark={isDark}
                        resetTrigger={resetTrigger}
                        showLonePairs={showLonePairs}
                        showBondAngles={showBondAngles}
                      />
                    </Suspense>
                  </div>

                  <div className="flex shrink-0 items-center justify-between border-t border-[#D5DFD9] bg-white px-3.5 py-1.5 text-[11px] text-[#4A544F] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#849188]">
                    <span>Drag to rotate · Pinch or scroll to zoom</span>
                    {activeEntry.lonePairs > 0 && showLonePairs && (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full bg-[#087F70]/45 dark:bg-[#20A889]/55"
                          aria-hidden="true"
                        />
                        <span>Lone pair</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Desktop Side Panel */}
                <aside className="hidden min-h-0 overflow-y-auto rounded-xl border border-[#D5DFD9] bg-white p-3.5 lg:col-span-4 lg:block dark:border-[#344139] dark:bg-[#19221E]">
                  {controlsBody}
                </aside>

                {/* Mobile Clean Bottom Sheet */}
                <div className="rounded-xl border border-[#D5DFD9] bg-white lg:hidden dark:border-[#344139] dark:bg-[#19221E]">
                  <button
                    type="button"
                    onClick={() => setMobileSheetOpen((open) => !open)}
                    aria-expanded={mobileSheetOpen}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Controls &amp; NCERT info
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {activeEntry.example} · {activeEntry.bondPairs} BP, {activeEntry.lonePairs} LP · {activeEntry.hybridisation}
                      </p>
                    </div>
                    {mobileSheetOpen ? (
                      <ChevronDown className="h-4 w-4 text-[#434D48] dark:text-[#AAB7AE]" />
                    ) : (
                      <ChevronUp className="h-4 w-4 text-[#434D48] dark:text-[#AAB7AE]" />
                    )}
                  </button>
                  {mobileSheetOpen && (
                    <div className="border-t border-[#D5DFD9] p-4 dark:border-[#344139]">
                      {controlsBody}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  )
}
