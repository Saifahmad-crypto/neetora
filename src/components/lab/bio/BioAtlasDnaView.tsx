import { ArrowLeft, Maximize2, Minimize2, Pause, Play, RotateCcw, X } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { getBioAtlasPalette } from '../../../data/biology/bioAtlasTheme'
import {
  DNA_NOTE,
  DNA_PARTS,
  DNA_TABS,
  type DnaTab,
} from '../../../data/biology/dnaData'
import type { LabStyle } from '../labTheme'
import type { LeaderAnchor } from './DnaAtlasCanvas'

const DnaAtlasCanvas = lazy(() =>
  import('./DnaAtlasCanvas').then((m) => ({ default: m.DnaAtlasCanvas })),
)

interface BioAtlasDnaViewProps {
  labStyle: LabStyle
  onStyleChange: (style: LabStyle) => void
  isDark: boolean
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onBackToGallery: () => void
}

const STYLE_LABELS: { id: LabStyle; label: string }[] = [
  { id: 'realistic', label: 'Tissue' },
  { id: 'cartoon', label: 'Illus' },
  { id: 'neon', label: 'Fluor' },
]

export function BioAtlasDnaView({
  labStyle,
  onStyleChange,
  isDark,
  isFullscreen,
  onToggleFullscreen,
  onBackToGallery,
}: BioAtlasDnaViewProps) {
  const [tab, setTab] = useState<DnaTab>('structure')
  const [step, setStep] = useState<number>(3)
  const [playing, setPlaying] = useState<boolean>(true)
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const [resetTrigger, setResetTrigger] = useState<number>(0)
  const [anchors, setAnchors] = useState<LeaderAnchor[]>([])

  const palette = useMemo(() => getBioAtlasPalette(labStyle, isDark), [labStyle, isDark])
  const tabCfg = useMemo(() => DNA_TABS.find((t) => t.id === tab) ?? DNA_TABS[0], [tab])
  const maxStep = tabCfg.steps.length - 1
  const currentStep = tabCfg.steps[Math.min(step, maxStep)] ?? tabCfg.steps[0]
  const selectedPart = selectedPartId ? DNA_PARTS[selectedPartId] ?? null : null

  // Auto-advance named story stages when playing on Replication / Transcription / Translation
  useEffect(() => {
    if (!playing || tab === 'structure' || selectedPartId) return
    const delayMs = Math.round(2200 / speed)
    const id = window.setInterval(() => {
      setStep((s) => (s >= maxStep ? 0 : s + 1))
    }, delayMs)
    return () => window.clearInterval(id)
  }, [playing, tab, speed, maxStep, selectedPartId])

  const handleAnchors = useCallback((next: LeaderAnchor[]) => {
    setAnchors(next)
  }, [])

  const handleTabChange = (nextTab: DnaTab) => {
    const cfg = DNA_TABS.find((t) => t.id === nextTab) ?? DNA_TABS[0]
    setTab(nextTab)
    setStep(nextTab === 'structure' ? cfg.steps.length - 1 : 0)
    setSelectedPartId(null)
  }

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.uiText }}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-300'
          : 'relative -mx-4 -mt-3 flex min-h-[calc(100svh-3.5rem)] flex-col overflow-hidden transition-colors duration-300 sm:-mx-6'
      }
    >
      {/* Full-bleed Hero 3D Canvas (no boxed card!) */}
      <div className="absolute inset-0">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center text-xs opacity-70">
              Loading DNA atlas...
            </div>
          }
        >
          <DnaAtlasCanvas
            tab={tab}
            step={Math.min(step, maxStep)}
            playing={playing}
            speedMul={speed}
            labStyle={labStyle}
            isDark={isDark}
            selectedPartId={selectedPartId}
            resetTrigger={resetTrigger}
            onSelectPart={setSelectedPartId}
            onAnchorsUpdate={handleAnchors}
          />
        </Suspense>
      </div>

      {/* Thin SVG Leader-Line Annotations (no heavy borders) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg className="h-full w-full">
          {anchors.map((a) => {
            if (!a.visible) return null
            const active = selectedPartId === a.id
            const dimmed = selectedPartId !== null && !active
            return (
              <g key={`${a.id}-${a.label}`} opacity={dimmed ? 0.22 : 1}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={a.labelX}
                  y2={a.labelY}
                  stroke={active ? palette.accent : palette.leaderColor}
                  strokeWidth={active ? 1.5 : 1}
                />
                <circle
                  cx={a.x}
                  cy={a.y}
                  r={active ? 3.5 : 2.5}
                  fill={active ? palette.accent : palette.leaderColor}
                />
              </g>
            )
          })}
        </svg>

        {anchors.map((a) => {
          if (!a.visible) return null
          const active = selectedPartId === a.id
          const dimmed = selectedPartId !== null && !active
          return (
            <button
              key={`btn-${a.id}-${a.label}`}
              type="button"
              onClick={() => setSelectedPartId(active ? null : a.id)}
              style={{
                left: a.labelX,
                top: a.labelY,
                transform: a.side === 'left' ? 'translate(-100%, -50%)' : 'translate(0%, -50%)',
                color: active ? palette.accent : palette.uiText,
                opacity: dimmed ? 0.24 : 1,
                textShadow: palette.isDarkField
                  ? '0 1px 6px rgba(0,0,0,0.65)'
                  : '0 1px 4px rgba(255,255,255,0.9)',
              }}
              className="pointer-events-auto absolute cursor-pointer whitespace-nowrap px-1.5 py-0.5 text-[11px] font-semibold tracking-tight transition-opacity"
            >
              {a.label}
            </button>
          )
        })}
      </div>

      {/* Floating Minimal Top Bar */}
      <header className="pointer-events-none relative z-10 flex flex-col gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToGallery}
              style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold backdrop-blur-md transition hover:opacity-90"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">All Labs</span>
            </button>
            <div className="leading-tight">
              <h1 className="font-display text-sm font-bold tracking-tight sm:text-base">
                DNA Atlas
              </h1>
              <p style={{ color: palette.uiMuted }} className="hidden text-[10.5px] sm:block">
                {tabCfg.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            {/* Biology Style Switcher: Tissue | Illus | Fluor */}
            <div
              role="radiogroup"
              aria-label="Biology visual style"
              style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
              className="inline-flex items-center rounded-full border p-0.5 backdrop-blur-md"
            >
              {STYLE_LABELS.map((opt) => {
                const active = labStyle === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onStyleChange(opt.id)}
                    style={
                      active
                        ? { backgroundColor: palette.accent, color: '#FFFFFF' }
                        : { color: palette.uiMuted }
                    }
                    className="cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition"
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedPartId(null)
                setResetTrigger((n) => n + 1)
              }}
              aria-label="Reset view"
              style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Floating Story Tabs */}
        <nav
          aria-label="DNA atlas chapters"
          className="pointer-events-auto flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border p-0.5 backdrop-blur-md"
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
        >
          {DNA_TABS.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTabChange(t.id)}
                style={
                  active
                    ? { backgroundColor: palette.accent, color: '#FFFFFF' }
                    : { color: palette.uiMuted }
                }
                className="shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition"
              >
                {t.label}
              </button>
            )
          })}
        </nav>
      </header>

      {/* Spacer pushes story timeline calmly to the bottom */}
      <div className="flex-1" />

      {/* Calm Floating Story Timeline (Named Stages — no plain slider) */}
      <footer
        className={`relative z-10 px-3 pb-3 sm:px-5 sm:pb-4 transition-opacity duration-200 ${
          selectedPart ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
          className="mx-auto max-w-2xl rounded-2xl border px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">{currentStep.title}</p>
              <p style={{ color: palette.uiMuted }} className="mt-0.5 line-clamp-2 text-[11px] leading-snug">
                {currentStep.summary}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                style={{ borderColor: palette.uiBorder, color: palette.uiText }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border"
                aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 1.5 : 0.5))}
                style={{ borderColor: palette.uiBorder, color: palette.uiMuted }}
                className="inline-flex h-7 cursor-pointer items-center rounded-full border px-2 text-[10px] font-semibold"
              >
                {speed}×
              </button>
            </div>
          </div>

          {/* Named Stage Pills */}
          <div className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
            {tabCfg.steps.map((s, idx) => {
              const active = idx === Math.min(step, maxStep)
              const past = idx < Math.min(step, maxStep)
              return (
                <button
                  key={s.shortLabel}
                  type="button"
                  onClick={() => {
                    setStep(idx)
                    setSelectedPartId(null)
                  }}
                  style={
                    active
                      ? { backgroundColor: palette.accent, color: '#FFFFFF' }
                      : {
                          borderColor: palette.uiBorder,
                          color: past ? palette.uiText : palette.uiMuted,
                        }
                  }
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition ${
                    active ? '' : 'border'
                  }`}
                >
                  {s.shortLabel}
                </button>
              )
            })}
          </div>
          <p style={{ color: palette.uiMuted }} className="mt-1.5 text-[9.5px]">
            {DNA_NOTE} · Tap any part or label to zoom in
          </p>
        </div>
      </footer>

      {/* Slide-up Bottom Sheet when a Part is Tapped */}
      {selectedPart && (
        <div
          role="dialog"
          aria-label={selectedPart.name}
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
          className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-xl rounded-t-3xl border-t px-4 pb-5 pt-2.5 shadow-2xl backdrop-blur-xl transition-transform duration-300"
        >
          {/* Sheet handle */}
          <div
            style={{ backgroundColor: palette.uiBorder }}
            className="mx-auto mb-2.5 h-1 w-10 rounded-full"
          />

          <div className="flex items-start justify-between gap-2">
            <div>
              <p
                style={{ color: palette.accent }}
                className="text-[10px] font-bold uppercase tracking-wider"
              >
                {selectedPart.category}
              </p>
              <h2 className="font-display text-base font-bold leading-tight">
                {selectedPart.name}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedPartId(null)}
                style={{ borderColor: palette.uiBorder, color: palette.uiText }}
                className="cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold"
              >
                Show all
              </button>
              <button
                type="button"
                onClick={() => setSelectedPartId(null)}
                aria-label="Close panel"
                style={{ borderColor: palette.uiBorder, color: palette.uiMuted }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p
            style={{ color: palette.uiText }}
            className="mt-2.5 whitespace-pre-line text-xs leading-relaxed opacity-90"
          >
            {selectedPart.ncertNote}
          </p>

          {selectedPart.pyqs.length > 0 && (
            <div
              style={{ borderColor: palette.uiBorder }}
              className="mt-3 rounded-xl border p-2.5"
            >
              <p
                style={{ color: palette.accent }}
                className="text-[10px] font-bold uppercase tracking-wider"
              >
                Related NEET PYQ
              </p>
              {selectedPart.pyqs.map((pyq) => (
                <div key={pyq.year + pyq.prompt} className="mt-1 text-[11px]">
                  <span className="font-bold">{pyq.year}:</span>{' '}
                  <span style={{ color: palette.uiMuted }}>{pyq.prompt}</span>
                  <p className="mt-0.5 font-semibold">{pyq.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
