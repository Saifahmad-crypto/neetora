import { ArrowLeft, Camera, Check, ChevronLeft, ChevronRight, Eye, EyeOff, HelpCircle, Keyboard, Maximize2, Minimize2, Pause, Play, RotateCcw, Share2, X } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { getBioAtlasPalette } from '../../../data/biology/bioAtlasTheme'
import type { BioOrganConfig } from '../../../data/biology/bioOrgansData'
import type { LabStyle } from '../labTheme'
import type { LeaderAnchor } from './DnaAtlasCanvas'

const BioGlbCanvas = lazy(() =>
  import('./BioGlbCanvas').then((m) => ({ default: m.BioGlbCanvas })),
)

interface BioAtlasGlbViewProps {
  organ: BioOrganConfig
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

export function BioAtlasGlbView({
  organ,
  labStyle,
  onStyleChange,
  isDark,
  isFullscreen,
  onToggleFullscreen,
  onBackToGallery,
}: BioAtlasGlbViewProps) {
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const [playing, setPlaying] = useState<boolean>(true)
  const [showLabels, setShowLabels] = useState<boolean>(true)
  const [showHint, setShowHint] = useState<boolean>(true)
  const [quizMode, setQuizMode] = useState<boolean>(false)
  const [quizTargetId, setQuizTargetId] = useState<string | null>(null)
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 })
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null)
  const [resetTrigger, setResetTrigger] = useState<number>(0)
  const [anchors, setAnchors] = useState<LeaderAnchor[]>([])
  const [editMode, setEditMode] = useState<boolean>(false)
  const [dragPartId, setDragPartId] = useState<string | null>(null)
  const [copied, setCopied] = useState<boolean>(false)
  const [linkCopied, setLinkCopied] = useState<boolean>(false)
  const [customAnchors, setCustomAnchors] = useState<Record<string, [number, number, number]>>({})

  const storageKey = `neetora_bio_hotspots_v1_${organ.id}`

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      setCustomAnchors(raw ? JSON.parse(raw) : {})
    } catch {
      setCustomAnchors({})
    }
  }, [storageKey])

  useEffect(() => {
    if (!dragPartId) return
    const stop = () => setDragPartId(null)
    window.addEventListener('pointerup', stop)
    return () => window.removeEventListener('pointerup', stop)
  }, [dragPartId])

  const handleUpdateAnchor = useCallback(
    (partId: string, anchor: [number, number, number]) => {
      setCustomAnchors((prev) => {
        const next = { ...prev, [partId]: anchor }
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })
    },
    [storageKey],
  )

  const handleCopyAnchors = () => {
    const payload = Object.fromEntries(
      organ.parts.map((p) => [p.id, customAnchors[p.id] ?? p.anchor]),
    )
    navigator.clipboard?.writeText(JSON.stringify(payload, null, 2)).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const palette = useMemo(() => getBioAtlasPalette(labStyle, isDark), [labStyle, isDark])
  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(false), 3500)
    return () => window.clearTimeout(t)
  }, [organ.id])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'r' || e.key === 'R') {
        setSelectedPartId(null)
        setResetTrigger((n) => n + 1)
      } else if (e.key === 'l' || e.key === 'L') {
        setShowLabels((v) => !v)
      } else if (e.key === ' ') {
        e.preventDefault()
        setPlaying((p) => !p)
      } else if (e.key === 'ArrowRight' && selectedPartId) {
        const idx = organ.parts.findIndex((p) => p.id === selectedPartId)
        const next = organ.parts[(idx + 1) % organ.parts.length]
        if (next) setSelectedPartId(next.id)
      } else if (e.key === 'ArrowLeft' && selectedPartId) {
        const idx = organ.parts.findIndex((p) => p.id === selectedPartId)
        const prev = organ.parts[(idx - 1 + organ.parts.length) % organ.parts.length]
        if (prev) setSelectedPartId(prev.id)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [organ.id, organ.parts, selectedPartId])

  const handleSelectPart = useCallback(
    (partId: string | null) => {
      if (quizMode && partId) {
        const tapped = organ.parts.find((p) => p.id === partId)
        if (partId === quizTargetId) {
          setQuizScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }))
          setQuizFeedback(`Correct! ${tapped?.shortLabel ?? ''}`)
          const others = organ.parts.filter((p) => p.id !== quizTargetId)
          const next = others[Math.floor(Math.random() * others.length)] ?? organ.parts[0]
          setQuizTargetId(next?.id ?? null)
        } else {
          setQuizScore((s) => ({ ...s, total: s.total + 1 }))
          setQuizFeedback(`Not quite — that was ${tapped?.shortLabel ?? 'another part'}`)
        }
        return
      }
      setSelectedPartId(partId)
    },
    [organ.parts, quizMode, quizTargetId],
  )

  const selectedPart = selectedPartId ? organ.parts.find((p) => p.id === selectedPartId) ?? null : null
  const selectedPyqs = selectedPart
    ? selectedPart.pyqs ?? (selectedPart.pyq ? [selectedPart.pyq] : [])
    : []
  const handleAnchors = useCallback((next: LeaderAnchor[]) => setAnchors(next), [])

  useEffect(() => {
    setSelectedPartId(null)
    setResetTrigger((n) => n + 1)
  }, [organ.id])

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.uiText }}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-300'
          : 'relative -mx-4 -mt-3 flex min-h-[calc(100svh-3.5rem)] flex-col overflow-hidden transition-colors duration-300 sm:-mx-6'
      }
    >
      {/* Full-bleed Hero GLB Canvas */}
      <div className="absolute inset-0">
        <Suspense fallback={<div className="flex h-full items-center justify-center text-xs opacity-70">Loading {organ.title}...</div>}>
          <BioGlbCanvas
            organ={organ}
            labStyle={labStyle}
            isDark={isDark}
            playing={playing && !editMode}
            selectedPartId={selectedPartId}
            resetTrigger={resetTrigger}
            customAnchors={customAnchors}
            dragPartId={dragPartId}
            onUpdateAnchor={handleUpdateAnchor}
            onSelectPart={handleSelectPart}
            onAnchorsUpdate={handleAnchors}
          />
        </Suspense>
      </div>

      {/* Thin SVG Leader-Line Annotations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg className="h-full w-full">
          {anchors.map((a) => {
            if (!a.visible) return null
            const active = selectedPartId === a.id
            const dimmed = selectedPartId !== null && !active
            return (
              <g key={a.id} opacity={dimmed ? 0.2 : 1}>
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
            <div key={`pin-wrap-${a.id}`}>
              {/* Tappable hotspot pin sitting directly on the organ surface */}
              <button
                type="button"
                aria-label={editMode ? `Drag ${a.label} dot` : `Inspect ${a.label}`}
                onPointerDown={(e) => {
                  if (editMode) {
                    e.stopPropagation()
                    setDragPartId(a.id)
                  }
                }}
                onClick={() => {
                  if (!editMode) setSelectedPartId(active ? null : a.id)
                }}
                style={{
                  left: a.x,
                  top: a.y,
                  transform: 'translate(-50%, -50%)',
                  borderColor: editMode ? '#E68A3E' : palette.accent,
                  backgroundColor: editMode ? '#E68A3E' : active ? palette.accent : palette.uiSurface,
                  opacity: dimmed && !editMode ? 0.22 : 1,
                }}
                className={`pointer-events-auto absolute h-4 w-4 rounded-full border-2 shadow-sm transition-transform hover:scale-125 ${editMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
              />
              <button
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
            </div>
          )
        })}
      </div>

      {/* Floating Minimal Top Bar */}
      <header className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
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
            <h1 className="font-display text-sm font-bold tracking-tight sm:text-base">{organ.title}</h1>
            <p style={{ color: palette.uiMuted }} className="hidden text-[10.5px] sm:block">{organ.subtitle}</p>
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
          {organ.parts.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setQuizMode((q) => {
                  const next = !q
                  if (next) {
                    setSelectedPartId(null)
                    setQuizScore({ correct: 0, total: 0 })
                    setQuizFeedback(null)
                    setQuizTargetId(organ.parts[0]?.id ?? null)
                  }
                  return next
                })
              }}
              aria-label="Toggle 3D Quiz Mode"
              title="Quiz Me (tap parts without labels)"
              style={
                quizMode
                  ? { backgroundColor: palette.accent, borderColor: palette.accent, color: '#FFFFFF' }
                  : { backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }
              }
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-semibold backdrop-blur-md"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quiz</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const canvas = document.querySelector('canvas')
              if (!canvas) return
              const link = document.createElement('a')
              link.download = `${organ.id}-3d.png`
              link.href = canvas.toDataURL('image/png')
              link.click()
            }}
            aria-label="Save 3D snapshot"
            title="Save 3D snapshot (PNG)"
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
          {organ.parts.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setQuizMode((q) => {
                  const next = !q
                  if (next) {
                    setSelectedPartId(null)
                    setQuizScore({ correct: 0, total: 0 })
                    setQuizFeedback(null)
                    setQuizTargetId(organ.parts[0]?.id ?? null)
                  }
                  return next
                })
              }}
              aria-label="Toggle 3D Quiz Mode"
              title="Quiz Me (tap parts without labels)"
              style={
                quizMode
                  ? { backgroundColor: palette.accent, borderColor: palette.accent, color: '#FFFFFF' }
                  : { backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }
              }
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-semibold backdrop-blur-md"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quiz</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => { setEditMode((e) => !e); setSelectedPartId(null) }}
            style={editMode ? { backgroundColor: '#E68A3E', color: '#FFFFFF', borderColor: '#E68A3E' } : { backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
            className="inline-flex h-7 cursor-pointer items-center rounded-full border px-2 text-[10px] font-semibold backdrop-blur-md"
          >
            {editMode ? 'Done' : 'Edit Dots'}
          </button>
          {editMode && (
            <>
              <button
                type="button"
                onClick={handleCopyAnchors}
                style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.accent }}
                className="inline-flex h-7 cursor-pointer items-center rounded-full border px-2 text-[10px] font-semibold backdrop-blur-md"
              >
                {copied ? 'Copied!' : 'Copy JSON'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomAnchors({})
                  try { window.localStorage.removeItem(storageKey) } catch { /* ignore */ }
                }}
                style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiMuted }}
                className="inline-flex h-7 cursor-pointer items-center rounded-full border px-2 text-[10px] font-semibold backdrop-blur-md"
              >
                Reset
              </button>
            </>
          )}
          {organ.parts.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setQuizMode((q) => {
                  const next = !q
                  if (next) {
                    setSelectedPartId(null)
                    setQuizScore({ correct: 0, total: 0 })
                    setQuizFeedback(null)
                    setQuizTargetId(organ.parts[0]?.id ?? null)
                  }
                  return next
                })
              }}
              aria-label="Toggle 3D Quiz Mode"
              title="Quiz Me (tap parts without labels)"
              style={
                quizMode
                  ? { backgroundColor: palette.accent, borderColor: palette.accent, color: '#FFFFFF' }
                  : { backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }
              }
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-semibold backdrop-blur-md"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quiz</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const canvas = document.querySelector('canvas')
              if (!canvas) return
              const link = document.createElement('a')
              link.download = `${organ.id}-3d.png`
              link.href = canvas.toDataURL('image/png')
              link.click()
            }}
            aria-label="Save 3D snapshot"
            title="Save 3D snapshot (PNG)"
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
          {organ.parts.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setQuizMode((q) => {
                  const next = !q
                  if (next) {
                    setSelectedPartId(null)
                    setQuizScore({ correct: 0, total: 0 })
                    setQuizFeedback(null)
                    setQuizTargetId(organ.parts[0]?.id ?? null)
                  }
                  return next
                })
              }}
              aria-label="Toggle 3D Quiz Mode"
              title="Quiz Me (tap parts without labels)"
              style={
                quizMode
                  ? { backgroundColor: palette.accent, borderColor: palette.accent, color: '#FFFFFF' }
                  : { backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }
              }
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-semibold backdrop-blur-md"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quiz</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).then(() => {
                setLinkCopied(true)
                window.setTimeout(() => setLinkCopied(false), 1800)
              }).catch(() => {})
            }}
            aria-label="Copy simulator link"
            title="Copy simulator link"
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: linkCopied ? palette.accent : palette.uiText }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
          >
            {linkCopied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            aria-label={showLabels ? 'Hide labels' : 'Show labels'}
            title={showLabels ? 'Hide labels' : 'Show labels'}
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: showLabels ? palette.accent : palette.uiMuted }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
          >
            {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause rotation' : 'Play rotation'}
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          {organ.parts.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setQuizMode((q) => {
                  const next = !q
                  if (next) {
                    setSelectedPartId(null)
                    setQuizScore({ correct: 0, total: 0 })
                    setQuizFeedback(null)
                    setQuizTargetId(organ.parts[0]?.id ?? null)
                  }
                  return next
                })
              }}
              aria-label="Toggle 3D Quiz Mode"
              title="Quiz Me (tap parts without labels)"
              style={
                quizMode
                  ? { backgroundColor: palette.accent, borderColor: palette.accent, color: '#FFFFFF' }
                  : { backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }
              }
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-semibold backdrop-blur-md"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quiz</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const canvas = document.querySelector('canvas')
              if (!canvas) return
              const link = document.createElement('a')
              link.download = `${organ.id}-3d.png`
              link.href = canvas.toDataURL('image/png')
              link.click()
            }}
            aria-label="Save 3D snapshot"
            title="Save 3D snapshot (PNG)"
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
          {organ.parts.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setQuizMode((q) => {
                  const next = !q
                  if (next) {
                    setSelectedPartId(null)
                    setQuizScore({ correct: 0, total: 0 })
                    setQuizFeedback(null)
                    setQuizTargetId(organ.parts[0]?.id ?? null)
                  }
                  return next
                })
              }}
              aria-label="Toggle 3D Quiz Mode"
              title="Quiz Me (tap parts without labels)"
              style={
                quizMode
                  ? { backgroundColor: palette.accent, borderColor: palette.accent, color: '#FFFFFF' }
                  : { backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }
              }
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-semibold backdrop-blur-md"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quiz</span>
            </button>
          )}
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
            aria-label="Keyboard shortcuts: R Reset, L Labels, Space Play/Pause, Left/Right Prev/Next"
            title="Shortcuts: R Reset · L Labels · Space Play/Pause · ←/→ Prev/Next"
            style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiMuted }}
            className="hidden h-7 w-7 cursor-help items-center justify-center rounded-full border backdrop-blur-md sm:inline-flex"
          >
            <Keyboard className="h-3.5 w-3.5" />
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
      </header>

      <div className="flex-1" />

      {showHint && !selectedPart && (
        <div className="pointer-events-none relative z-10 mx-auto mb-2 rounded-full border border-black/10 bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md dark:border-white/15">
          Drag to rotate · Pinch to zoom · Double-tap to zoom
        </div>
      )}

      {quizMode && quizTargetId && (
        <div
          style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder, color: palette.uiText }}
          className="relative z-20 mx-auto mb-3 flex w-[92%] max-w-md flex-col gap-1 rounded-2xl border px-4 py-2.5 text-center shadow-lg backdrop-blur-xl"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span style={{ color: palette.accent }}>3D QUIZ MODE</span>
            <span>
              Score: {quizScore.correct}/{quizScore.total}
            </span>
          </div>
          <p className="text-sm font-bold">
            Tap on: {organ.parts.find((p) => p.id === quizTargetId)?.shortLabel}
          </p>
          {quizFeedback && (
            <p className="text-[11px] font-medium opacity-80">{quizFeedback}</p>
          )}
        </div>
      )}

      {/* Bottom Named-Part Tour Bar */}
      <footer className={`relative z-10 px-3 pb-3 sm:px-5 sm:pb-4 transition-opacity ${selectedPart ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        <div style={{ backgroundColor: palette.uiSurface, borderColor: palette.uiBorder }} className="mx-auto max-w-2xl rounded-2xl border px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {organ.parts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPartId(p.id)}
                style={{ borderColor: palette.uiBorder, color: palette.uiText }}
                className="shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition hover:opacity-80"
              >
                {p.shortLabel}
              </button>
            ))}
          </div>
          <p style={{ color: palette.uiMuted }} className="mt-1.5 text-[9.5px]">{organ.chapterNote} · Tap any label to zoom in</p>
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
                onClick={() => {
                  const idx = organ.parts.findIndex((p) => p.id === selectedPart.id)
                  const prev = organ.parts[(idx - 1 + organ.parts.length) % organ.parts.length]
                  if (prev) setSelectedPartId(prev.id)
                }}
                aria-label="Previous structure"
                title="Previous structure"
                style={{ borderColor: palette.uiBorder, color: palette.uiText }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = organ.parts.findIndex((p) => p.id === selectedPart.id)
                  const next = organ.parts[(idx + 1) % organ.parts.length]
                  if (next) setSelectedPartId(next.id)
                }}
                aria-label="Next structure"
                title="Next structure"
                style={{ borderColor: palette.uiBorder, color: palette.uiText }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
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
          {selectedPyqs.length > 0 && (
            <div style={{ borderColor: palette.uiBorder }} className="mt-3 space-y-2 rounded-xl border p-2.5 text-[11px]">
              <p style={{ color: palette.accent }} className="text-[10px] font-bold uppercase tracking-wider">
                Related PYQ{selectedPyqs.length > 1 ? 's' : ''} (From Question Bank)
              </p>
              {selectedPyqs.map((pyq, i) => (
                <div key={`${pyq.year}-${i}`} className={i > 0 ? 'border-t border-current/10 pt-2' : ''}>
                  <p><span className="font-bold">{pyq.year}:</span> <span style={{ color: palette.uiMuted }}>{pyq.prompt}</span></p>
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
