import { useEffect, useRef, useState } from 'react'
import {
  Atom,
  BookOpen,
  CheckSquare,
  Copy,
  Eraser,
  FileText,
  Keyboard,
  Layers,
  Sparkles,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { ExamStrategyTools } from '../components/exam/ExamStrategyTools'
import { NcertMasteryTools } from '../components/toolkit/NcertMasteryTools'
import { ScienceAndOmrTools } from '../components/toolkit/ScienceAndOmrTools'
import { QuickReferencePack } from '../components/toolkit/QuickReferencePack'
import { NeetRevisionHub } from '../components/toolkit/NeetRevisionHub'
import { StudentPowerHub } from '../components/toolkit/StudentPowerHub'
import { FunStudyZone } from '../components/toolkit/FunStudyZone'
import { CommunityAndRoadmapTools } from '../components/toolkit/CommunityAndRoadmapTools'
import { showToast } from '../components/ui/Toast'

type ToolkitTab = 'bio' | 'phychem' | 'exam' | 'prod' | 'revision'

const CHECKLIST_KEY = 'neetora_exam_day_checklist_v1'
const DEFAULT_CHECKLIST = [
  'Admit Card (2 colour printouts) + Passport Photo',
  'Original Photo ID (Aadhaar / PAN / Passport)',
  'Transparent Water Bottle & Ballpoint Pen',
  'Light half-sleeve clothes (no metallic items/watches)',
  'Reach exam centre 90 minutes before reporting time',
]

export function NeetToolkitPage() {
  const [tab, setTab] = useState<ToolkitTab>('bio')
  const [highlightColor, setHighlightColor] = useState<'yellow' | 'green'>('yellow')
  const [highlightedLines, setHighlightedLines] = useState<Record<number, boolean>>({})
  const [arReveal, setArReveal] = useState(false)
  const [matchSelected, setMatchSelected] = useState<Record<string, string>>({})
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'PYQ-Only'>('PYQ-Only')
  const [bookmarkFolder, setBookmarkFolder] = useState('Revise Before Exam')
  const [checklist, setChecklist] = useState<Record<number, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_KEY)
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })

  // Canvas Rough Pad
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawing = useRef(false)

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklist))
    } catch {
      // ignore
    }
  }, [checklist])

  const startDraw = (x: number, y: number) => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    drawing.current = true
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const moveDraw = (x: number, y: number) => {
    if (!drawing.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#144d2b'
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const clearCanvas = () => {
    const c = canvasRef.current
    const ctx = c?.getContext('2d')
    if (c && ctx) ctx.clearRect(0, 0, c.width, c.height)
  }

  return (
    <AppShell
      title="NEET 20-in-1 Toolkit"
      subtitle="NCERT Highlighter, Named Reactions, Rough Pad, Exam Checklist & more"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'bio', label: 'Biology & NCERT (1–5)', icon: BookOpen },
              { id: 'phychem', label: 'Phy & Chem (6–10)', icon: Atom },
              { id: 'exam', label: 'Exam & Analytics (11–15)', icon: Layers },
              { id: 'prod', label: 'Productivity & Pad (16–20)', icon: Sparkles },
              { id: 'revision', label: 'Revision & AI', icon: BookOpen },
            ] as const
          ).map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0d152a] dark:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>

        {tab === 'bio' && (
          <div className="space-y-4">
            {/* 1. NCERT Line Highlighter */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">1. NCERT Line-by-Line Highlighter</h3>
                <div className="flex gap-1.5">
                  {(['yellow', 'green'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setHighlightColor(c)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${
                        highlightColor === c
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                {[
                  'Ernst Mayr is called the Darwin of the 20th century.',
                  'Photoperiod affects reproduction in seasonal breeders, both plants and animals.',
                  'Metabolism is a defining feature of all living organisms without exception.',
                ].map((line, i) => (
                  <p
                    key={i}
                    onClick={() =>
                      setHighlightedLines((p) => ({ ...p, [i]: !p[i] }))
                    }
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 transition ${
                      highlightedLines[i]
                        ? highlightColor === 'yellow'
                          ? 'bg-yellow-200/80 text-slate-900'
                          : 'bg-emerald-200/80 text-slate-900'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* 2. Diagram Labeling + 3. Assertion-Reason */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h3 className="text-sm font-bold">2. Diagram Labeling Quick Quiz</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Nephron: Bowman&apos;s Capsule → PCT → Loop of Henle → DCT → Collecting Duct
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['Glomerulus', 'PCT', 'Henle Loop', 'DCT'].map((part) => (
                    <span
                      key={part}
                      className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                      ✓ {part}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h3 className="text-sm font-bold">3. Assertion–Reason Mode</h3>
                <p className="mt-1 text-xs">
                  <strong>A:</strong> Bryophytes are called amphibians of plant kingdom.
                  <br />
                  <strong>R:</strong> They live in soil but depend on water for sexual reproduction.
                </p>
                <button
                  type="button"
                  onClick={() => setArReveal((v) => !v)}
                  className="mt-3 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {arReveal ? 'Both A & R true, R explains A' : 'Reveal Answer'}
                </button>
              </div>
            </div>

            {/* 4. Match the Following + 5. Scientists */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h3 className="text-sm font-bold">4. Match-the-Following Drill</h3>
                <div className="mt-2 space-y-2 text-xs">
                  {[
                    { k: 'Mitochondria', v: 'ATP synthesis' },
                    { k: 'Ribosome', v: 'Protein synthesis' },
                    { k: 'Lysosome', v: 'Hydrolytic enzymes' },
                  ].map((row) => (
                    <div key={row.k} className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{row.k}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setMatchSelected((p) => ({ ...p, [row.k]: row.v }))
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] dark:border-slate-700"
                      >
                        {matchSelected[row.k] ?? 'Tap to match'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h3 className="text-sm font-bold">5. Scientists &amp; Discoveries</h3>
                <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <li>• <strong>R.H. Whittaker (1969):</strong> Five Kingdom Classification</li>
                  <li>• <strong>Watson &amp; Crick (1953):</strong> Double-helix DNA model</li>
                  <li>• <strong>Robert Brown (1831):</strong> Discovered Nucleus</li>
                </ul>
              </div>
            </div>
            <NcertMasteryTools />
          </div>
        )}

        {tab === 'phychem' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">6. Units &amp; Dimensions</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>• Force: [M¹ L¹ T⁻²] (Newton)</li>
                <li>• Energy / Work: [M¹ L² T⁻²] (Joule)</li>
                <li>• Planck&apos;s Constant (h): [M¹ L² T⁻¹]</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">7. Organic Named Reactions</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>• <strong>Aldol:</strong> α-H aldehyde/ketone + dil. NaOH → β-hydroxy</li>
                <li>• <strong>Cannizzaro:</strong> No α-H aldehyde + conc. NaOH → Alcohol + Salt</li>
                <li>• <strong>Wurtz:</strong> R-X + 2Na (dry ether) → R-R</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">8. Periodic Trends &amp; Exceptions</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                IE₁: N &gt; O (half-filled 2p³), Be &gt; B (2s²). Electron Affinity: Cl &gt; F.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">9 &amp; 10. Numerical Guide &amp; Inorganic Vault</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                Always convert cm → m, g → kg first. Cr ([Ar] 3d⁵ 4s¹) &amp; Cu ([Ar] 3d¹⁰ 4s¹).
              </p>
            </div>
            <ScienceAndOmrTools />
            <QuickReferencePack />
          </div>
        )}

        {tab === 'exam' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">11–14. Exam Pattern, Difficulty &amp; Folders</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(['Easy', 'Medium', 'Hard', 'PYQ-Only'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      difficulty === d
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold">Bookmark Folder:</span>
                {['Revise Before Exam', 'Silly Mistakes', 'Tough Concepts'].map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBookmarkFolder(f)}
                      className={`rounded-lg px-2.5 py-1 ${
                        bookmarkFolder === f
                          ? 'bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {f}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">15. Last 10 Years High-Weightage Chapters</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                Biology: Genetics &amp; Biotech (~18 Qs), Human Physiology (~16 Qs) · Physics: Current Electricity &amp; Optics · Chemistry: GOC &amp; Coordination Compounds.
              </p>
            </div>
            <ExamStrategyTools />
          </div>
        )}

        {tab === 'prod' && (
          <div className="space-y-4">
            {/* 16. Exam Day Checklist */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-bold">16. Exam Day Checklist</h3>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                {DEFAULT_CHECKLIST.map((item, idx) => (
                  <label key={idx} className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={Boolean(checklist[idx])}
                      onChange={(e) =>
                        setChecklist((p) => ({ ...p, [idx]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-emerald-600"
                    />
                    <span className={checklist[idx] ? 'line-through text-slate-400' : ''}>
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 18. Quick Rough Pad */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-bold">18. Quick Rough Pad (Scratchpad)</h3>
                </div>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={600}
                height={200}
                onMouseDown={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  startDraw(e.clientX - r.left, e.clientY - r.top)
                }}
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  moveDraw(e.clientX - r.left, e.clientY - r.top)
                }}
                onMouseUp={() => {
                  drawing.current = false
                }}
                onMouseLeave={() => {
                  drawing.current = false
                }}
                className="mt-3 w-full cursor-crosshair rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            {/* 19. Parent Share + 20. Keyboard Mode */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <div className="flex items-center gap-2 text-xs">
                <Keyboard className="h-4 w-4 text-emerald-600" />
                <span>
                  <strong>Keyboard Mode:</strong> Use ← / → and Space in BioHack
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    'NEETORA Weekly Progress: 120 Qs Solved · 5-Day Streak · 84% Accuracy',
                  )
                  showToast('Progress summary copied for Parent/Mentor!')
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Share Progress Summary</span>
              </button>
            </div>
            <StudentPowerHub />
            <FunStudyZone />
            <CommunityAndRoadmapTools />
          </div>
        )}

        {tab === 'revision' && (
          <div className="pt-2">
            <NeetRevisionHub />
          </div>
        )}
      </div>
    </AppShell>
  )
}
