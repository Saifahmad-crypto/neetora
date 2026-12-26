import { ArrowLeft, Maximize2, Minimize2, Pause, Play, RotateCcw, X } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { getBioAtlasPalette } from '../../../data/biology/bioAtlasTheme'
import {
  CROSS_BRIDGE_STEPS,
  MUSCLE_LEVELS,
  MUSCLE_NOTE,
  MUSCLE_PARTS,
  computeSarcomereBands,
  type MuscleZoomLevel,
} from '../../../data/biology/muscleData'
import type { LabStyle } from '../labTheme'
import type { LeaderAnchor } from './DnaAtlasCanvas'

const MuscleCanvas = lazy(() =>
  import('./MuscleCanvas').then((m) => ({ default: m.MuscleCanvas })),
)

interface BioAtlasMuscleViewProps {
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

export function BioAtlasMuscleView({
  labStyle,
  onStyleChange,
  isDark,
  isFullscreen,
  onToggleFullscreen,
  onBackToGallery,
}: BioAtlasMuscleViewProps) {
  const [level, setLevel] = useState<MuscleZoomLevel>('sarcomere')
  const [stepIdx, setStepIdx] = useState<number>(4) // Power Stroke default
  const [contraction, setContraction] = useState<number>(0.45)
  const [playing, setPlaying] = useState<boolean>(false)
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const [resetTrigger, setResetTrigger] = useState<number>(0)
  const [anchors, setAnchors] = useState<LeaderAnchor[]>([])

  const palette = useMemo(() => getBioAtlasPalette(labStyle, isDark), [labStyle, isDark])
  const bands = useMemo(() => computeSarcomereBands(contraction), [contraction])
  const currentStep = CROSS_BRIDGE_STEPS[stepIdx] ?? CROSS_BRIDGE_STEPS[0]
  const currentLevel = MUSCLE_LEVELS.find((l) => l.id === level) ?? MUSCLE_LEVELS[3]
  const selectedPart = selectedPartId ? MUSCLE_PARTS[selectedPartId] ?? null : null

  const handleAnchors = useCallback((next: LeaderAnchor[]) => setAnchors(next), [])

  useEffect(() => {
    if (!playing || level !== 'sarcomere' || selectedPartId) return
    const id = window.setInterval(() => {
      setStepIdx((s) => {
        const next = (s + 1) % CROSS_BRIDGE_STEPS.length
        setContraction(CROSS_BRIDGE_STEPS[next].targetContraction)
        return next
      })
    }, Math.round(2000 / speed))
    return () => window.clearInterval(id)
  }, [playing, level, speed, selectedPartId])

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.uiText }}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-300'
          : 'relative -mx-4 -mt-3 flex min-h-[calc(100svh-3.5rem)] flex-col overflow-hidden transition-colors duration-300 sm:-mx-6'
      }
    >
      {/* Full-bleed Hero Canvas */}
      <div className="absolute inset-0">
        <Suspense fallback={<div className="flex h-full items-center justify-center text-xs opacity-70">Loading Muscle atlas...</div>}>
          <MuscleCanvas
            level={level}
            stepIdx={stepIdx}
            contraction={contraction}
            labStyle={labStyle}
            isDark={isDark}
            selectedPartId={selectedPartId}
            resetTrigger={resetTrigger}
            onSelectPart={setSelectedPartId}
            onAnchorsUpdate={handleAnchors}
          />
        </Suspense>
      </div>

      {/* Thin Leader-Line Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg className="h-full w-full">
          {anchors.map((a) => {
            if (!a.visible) return null
            const active = selectedPartId === a.id
            const dimmed = selectedPartId !== null && !active
            return (
              <g key={`${a.id}-${a.label}`} opacity={dimmed ? 0.2 : 1}>
                <line x1={a.x} y1={a.y} x2={a.labelX} y2={a.labelY} stroke={active ? palette.accent : palette.leaderColor} strokeWidth={active ? 1.5 : 1} />
                <circle cx={a.x} cy={a.y} r={active ? 3.5 : 2.5} fill={active ? palette.accent : palette.leaderColor} />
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
                textShadow: palette.isDarkField ? '0 1px 6px rgba(0,0,0,0.65)' : '0 1px 4px rgba(255,255,255,0.9)',
              }}
              className="pointer-events-auto absolute cursor-pointer whitespace-nowrap px-1.5 py-0.5 text-[11px] font-semibold tracking-tight"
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
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold backdrop-blur-md"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">All Labs</span>
            </button>
            <div className="leading-tight">
              <h1 className="font-display text-sm font-bold tracking-tight sm:text-base">Muscle Contraction</h1>
              <p style={{ color: palette.uiMuted }} className="hidden text-[10.5px] sm:block">{currentLevel.subtitle}</p>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <div
              role="radiogroup"
              aria-label="Biology visual style"
              style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
              className="inline-flex items-center rounded-full border p-0.5 backdrop-blur-md"
            >
              {STYLE_LABELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={labStyle === opt.id}
                  onClick={() => onStyleChange(opt.id)}
                  style={labStyle === opt.id ? { backgroundColor: palette.accent, color: '#FFFFFF' } : { color: palette.uiMuted }}
                  className="cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition"
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => { setSelectedPartId(null); setResetTrigger((n) => n + 1) }}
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

        {/* Zoom Level Pills */}
        <div
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
          className="pointer-events-auto flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-full border p-0.5 backdrop-blur-md"
        >
          {MUSCLE_LEVELS.map((lv) => (
            <button
              key={lv.id}
              type="button"
              onClick={() => { setLevel(lv.id); setSelectedPartId(null) }}
              style={level === lv.id ? { backgroundColor: palette.accent, color: '#FFFFFF' } : { color: palette.uiMuted }}
              className="shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition"
            >
              {lv.label}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1" />

      {/* Floating Bottom Story Timeline + Contraction Slider */}
      <footer
        className={`relative z-10 px-3 pb-3 sm:px-5 sm:pb-4 transition-opacity ${selectedPart ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      >
        <div
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
          className="mx-auto max-w-2xl rounded-2xl border px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">{currentStep.title}</p>
              <p style={{ color: palette.uiMuted }} className="mt-0.5 line-clamp-2 text-[11px] leading-snug">{currentStep.summary}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => { setLevel('sarcomere'); setPlaying((p) => !p) }}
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

          {level === 'sarcomere' && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px]">
              <label className="flex min-w-[160px] flex-1 items-center gap-2">
                <span style={{ color: palette.uiMuted }} className="shrink-0 font-semibold">Contraction</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={contraction}
                  onChange={(e) => { setPlaying(false); setContraction(Number(e.target.value)) }}
                  className="w-full accent-[#1A8570]"
                />
                <span className="w-8 text-right font-bold" style={{ color: palette.accent }}>{Math.round(contraction * 100)}%</span>
              </label>
              <span className="font-semibold" style={{ color: palette.uiText }}>
                A: {bands.aBandUm.toFixed(2)} (const) · I: {bands.iBandUm.toFixed(2)} · H: {bands.hZoneUm.toFixed(2)} µm
              </span>
            </div>
          )}

          <div className="mt-2 flex items-center gap-1 overflow-x-auto pb-0.5">
            {CROSS_BRIDGE_STEPS.map((s, idx) => {
              const active = idx === stepIdx
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setLevel('sarcomere')
                    setStepIdx(idx)
                    setContraction(s.targetContraction)
                    setSelectedPartId(null)
                  }}
                  style={active ? { backgroundColor: palette.accent, color: '#FFFFFF' } : { borderColor: palette.uiBorder, color: palette.uiMuted }}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition ${active ? '' : 'border'}`}
                >
                  {s.shortLabel}
                </button>
              )
            })}
          </div>
          <p style={{ color: palette.uiMuted }} className="mt-1.5 text-[9.5px]">{MUSCLE_NOTE} · Tap any part or label</p>
        </div>
      </footer>

      {/* Slide-up Bottom Sheet */}
      {selectedPart && (
        <div
          role="dialog"
          aria-label={selectedPart.name}
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
          className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-xl rounded-t-3xl border-t px-4 pb-5 pt-2.5 shadow-2xl backdrop-blur-xl"
        >
          <div style={{ backgroundColor: palette.uiBorder }} className="mx-auto mb-2.5 h-1 w-10 rounded-full" />
          <div className="flex items-start justify-between gap-2">
            <div>
              <p style={{ color: palette.accent }} className="text-[10px] font-bold uppercase tracking-wider">{selectedPart.category}</p>
              <h2 className="font-display text-base font-bold leading-tight">{selectedPart.name}</h2>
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
                aria-label="Close"
                style={{ borderColor: palette.uiBorder, color: palette.uiMuted }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed opacity-90">{selectedPart.ncertNote}</p>
          {selectedPart.pyq && (
            <div style={{ borderColor: palette.uiBorder }} className="mt-3 rounded-xl border p-2.5 text-[11px]">
              <p style={{ color: palette.accent }} className="text-[10px] font-bold uppercase tracking-wider">Related NEET PYQ</p>
              <p className="mt-1"><span className="font-bold">{selectedPart.pyq.year}:</span> <span style={{ color: palette.uiMuted }}>{selectedPart.pyq.prompt}</span></p>
              <p className="mt-0.5 font-semibold">{selectedPart.pyq.answer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
