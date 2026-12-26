import { ArrowLeft, Maximize2, Minimize2, Pause, Play, RotateCcw, X } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { getBioAtlasPalette } from '../../../data/biology/bioAtlasTheme'
import {
  CELL_DIV_NOTE,
  CELL_DIV_PARTS,
  MEIOSIS_STAGES,
  MITOSIS_STAGES,
  type CellDivMode,
} from '../../../data/biology/cellDivisionData'
import type { LabStyle } from '../labTheme'
import { CellDivisionGraph } from './CellDivisionGraph'
import type { LeaderAnchor } from './DnaAtlasCanvas'

const CellDivisionCanvas = lazy(() =>
  import('./CellDivisionCanvas').then((m) => ({ default: m.CellDivisionCanvas })),
)

interface BioAtlasCellDivisionViewProps {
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

export function BioAtlasCellDivisionView({
  labStyle,
  onStyleChange,
  isDark,
  isFullscreen,
  onToggleFullscreen,
  onBackToGallery,
}: BioAtlasCellDivisionViewProps) {
  const [mode, setMode] = useState<CellDivMode>('mitosis')
  const [stageIdx, setStageIdx] = useState<number>(2) // Metaphase default
  const [playing, setPlaying] = useState<boolean>(false)
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const [resetTrigger, setResetTrigger] = useState<number>(0)
  const [anchors, setAnchors] = useState<LeaderAnchor[]>([])

  const palette = useMemo(() => getBioAtlasPalette(labStyle, isDark), [labStyle, isDark])
  const stages = mode === 'mitosis' ? MITOSIS_STAGES : MEIOSIS_STAGES
  const maxStage = stages.length - 1
  const currentStage = stages[Math.min(stageIdx, maxStage)] ?? stages[0]
  const selectedPart = selectedPartId ? CELL_DIV_PARTS[selectedPartId] ?? null : null

  const handleAnchors = useCallback((next: LeaderAnchor[]) => setAnchors(next), [])

  useEffect(() => {
    if (!playing || selectedPartId) return
    const id = window.setInterval(() => {
      setStageIdx((s) => (s >= maxStage ? 0 : s + 1))
    }, Math.round(2200 / speed))
    return () => window.clearInterval(id)
  }, [playing, speed, maxStage, selectedPartId])

  const handleMode = (m: CellDivMode) => {
    setMode(m)
    setStageIdx(m === 'mitosis' ? 2 : m === 'meiosis' ? 2 : 2)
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
      {/* Full-bleed Hero Canvas */}
      <div className="absolute inset-0">
        <Suspense fallback={<div className="flex h-full items-center justify-center text-xs opacity-70">Loading Cell Division atlas...</div>}>
          <CellDivisionCanvas
            mode={mode}
            stageIdx={Math.min(stageIdx, maxStage)}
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

      {/* Thin Leader-Line Annotations */}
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

      {/* Floating Top Bar */}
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
              <h1 className="font-display text-sm font-bold tracking-tight sm:text-base">Cell Division</h1>
              <p style={{ color: palette.uiMuted }} className="hidden text-[10.5px] sm:block">Animal cell · 2n = 4 · Maternal vs Paternal</p>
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

        {/* Mode Toggle + Compact Live DNA/Chr Graph */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
            className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border p-0.5 backdrop-blur-md"
          >
            {(['mitosis', 'meiosis', 'compare'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleMode(m)}
                style={mode === m ? { backgroundColor: palette.accent, color: '#FFFFFF' } : { color: palette.uiMuted }}
                className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize transition"
              >
                {m}
              </button>
            ))}
          </div>

          <div className="pointer-events-auto hidden w-56 sm:block">
            <CellDivisionGraph stages={stages} activeIdx={Math.min(stageIdx, maxStage)} palette={palette} />
          </div>
        </div>
      </header>

      <div className="flex-1" />

      {/* Floating Story Timeline */}
      <footer
        className={`relative z-10 px-3 pb-3 sm:px-5 sm:pb-4 transition-opacity ${selectedPart ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      >
        <div
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }}
          className="mx-auto max-w-2xl rounded-2xl border px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">{currentStage.title}</p>
              <p style={{ color: palette.uiMuted }} className="mt-0.5 line-clamp-2 text-[11px] leading-snug">
                {currentStage.summary}
              </p>
              <p className="mt-1 text-[10.5px] font-semibold sm:hidden" style={{ color: palette.accent }}>
                DNA: {currentStage.dnaLabel} · Chr: {currentStage.chromosomesLabel}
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

          <div className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
            {stages.map((s, idx) => {
              const active = idx === Math.min(stageIdx, maxStage)
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { setStageIdx(idx); setSelectedPartId(null) }}
                  style={active ? { backgroundColor: palette.accent, color: '#FFFFFF' } : { borderColor: palette.uiBorder, color: palette.uiMuted }}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition ${active ? '' : 'border'}`}
                >
                  {s.shortLabel}
                </button>
              )
            })}
          </div>
          <p style={{ color: palette.uiMuted }} className="mt-1.5 text-[9.5px]">{CELL_DIV_NOTE} · Tap any part or label</p>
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
