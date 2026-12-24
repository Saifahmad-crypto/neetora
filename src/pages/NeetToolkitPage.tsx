import { useState } from 'react'
import { Atom, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { NcertMasteryTools } from '../components/toolkit/NcertMasteryTools'
import { ScienceAndOmrTools } from '../components/toolkit/ScienceAndOmrTools'
import { QuickReferencePack } from '../components/toolkit/QuickReferencePack'

type ToolkitTab = 'bio' | 'phychem'

export function NeetToolkitPage() {
  const [tab, setTab] = useState<ToolkitTab>('bio')
  const [highlightColor, setHighlightColor] = useState<'yellow' | 'green'>('yellow')
  const [highlightedLines, setHighlightedLines] = useState<Record<number, boolean>>({})
  const [arReveal, setArReveal] = useState(false)
  const [matchSelected, setMatchSelected] = useState<Record<string, string>>({})

  return (
    <AppShell
      title="NEET Subject Toolkit"
      subtitle="Focused Biology NCERT & Physics/Chemistry study utilities"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'bio', label: 'Biology & NCERT', icon: BookOpen },
              { id: 'phychem', label: 'Physics & Chemistry', icon: Atom },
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
                    ? 'bg-[#087F70] text-white shadow-sm'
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
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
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
                          ? 'bg-[#087F70] text-white'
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
              <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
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

              <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
                <h3 className="text-sm font-bold">3. Assertion–Reason Mode</h3>
                <p className="mt-1 text-xs">
                  <strong>A:</strong> Bryophytes are called amphibians of plant kingdom.
                  <br />
                  <strong>R:</strong> They live in soil but depend on water for sexual reproduction.
                </p>
                <button
                  type="button"
                  onClick={() => setArReveal((v) => !v)}
                  className="mt-3 rounded-xl bg-[#087F70] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {arReveal ? 'Both A & R true, R explains A' : 'Reveal Answer'}
                </button>
              </div>
            </div>

            {/* 4. Match the Following + 5. Scientists */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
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

              <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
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
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">6. Units &amp; Dimensions</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>• Force: [M¹ L¹ T⁻²] (Newton)</li>
                <li>• Energy / Work: [M¹ L² T⁻²] (Joule)</li>
                <li>• Planck&apos;s Constant (h): [M¹ L² T⁻¹]</li>
              </ul>
            </div>
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">7. Organic Named Reactions</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>• <strong>Aldol:</strong> α-H aldehyde/ketone + dil. NaOH → β-hydroxy</li>
                <li>• <strong>Cannizzaro:</strong> No α-H aldehyde + conc. NaOH → Alcohol + Salt</li>
                <li>• <strong>Wurtz:</strong> R-X + 2Na (dry ether) → R-R</li>
              </ul>
            </div>
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">8. Periodic Trends &amp; Exceptions</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                IE₁: N &gt; O (half-filled 2p³), Be &gt; B (2s²). Electron Affinity: Cl &gt; F.
              </p>
            </div>
            <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#0d152a]">
              <h3 className="text-sm font-bold">9 &amp; 10. Numerical Guide &amp; Inorganic Vault</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                Always convert cm → m, g → kg first. Cr ([Ar] 3d⁵ 4s¹) &amp; Cu ([Ar] 3d¹⁰ 4s¹).
              </p>
            </div>
            <ScienceAndOmrTools />
            <QuickReferencePack />
          </div>
        )}

        {/* Quick Shortcuts to Relocated Tools */}
        <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#0d152a]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#626B67] dark:text-slate-400">
            Other Tools Relocated to Their Dedicated Pages
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
            {[
              { label: 'Cutoff & OMR Calculator → Analytics', to: '/analytics' },
              { label: 'High-Weightage & Pattern → Mock Tests', to: '/mock-tests' },
              { label: 'Checklist & Partner → Study Planner', to: '/study-planner' },
              { label: 'Session Log → Study Tracker', to: '/tracker' },
              { label: 'Mnemonics & Audio → Revision Centre', to: '/revision-centre' },
              { label: 'Cheat Sheets & Print → Notes', to: '/notes-bank' },
              { label: 'View & Battery Saver → Settings', to: '/settings' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-1.5 font-semibold text-[#087F70] transition-colors hover:border-[#087F70] hover:bg-[#D9F0E8]/60 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-300"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  )
}
