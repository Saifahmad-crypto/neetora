import { motion, useReducedMotion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Atom, BookOpen, ChevronDown, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useDebounce } from '../hooks/useDebounce'
import { NcertMasteryTools } from '../components/toolkit/NcertMasteryTools'
import { ScienceAndOmrTools } from '../components/toolkit/ScienceAndOmrTools'
import { QuickReferencePack } from '../components/toolkit/QuickReferencePack'

type ToolkitTab = 'all' | 'bio' | 'phychem'

export function NeetToolkitPage() {
  const prefersReducedMotion = useReducedMotion()
  const [tab, setTab] = useState<ToolkitTab>('all')
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 180)
  const [highlightColor, setHighlightColor] = useState<'yellow' | 'green'>('yellow')
  const [highlightedLines, setHighlightedLines] = useState<Record<number, boolean>>({})
  const [arReveal, setArReveal] = useState(false)
  const [matchSelected, setMatchSelected] = useState<Record<string, string>>({})

  const normalizedQuery = debouncedQuery.trim().toLowerCase()
  const matches = useMemo(() => {
    const q = normalizedQuery
    const check = (keywords: string) => !q || keywords.toLowerCase().includes(q)
    return {
      highlighter: check('ncert line highlighter biology'),
      diagram: check('diagram labeling nephron quiz biology'),
      assertion: check('assertion reason mode bryophytes biology'),
      match: check('match following drill mitochondria ribosome lysosome biology'),
      ncertMastery: check('ncert summary boxes biology scientists quiz chemistry formula physics derivations diagram zoom'),
      units: check('units dimensions physics force energy planck'),
      reactions: check('organic named reactions aldol cannizzaro wurtz chemistry'),
      periodic: check('periodic trends exceptions ionization electron affinity chemistry'),
      numerical: check('numerical guide inorganic vault si units cr cu physics chemistry'),
      sciencePack: check('unit converter reaction mechanism physical chemistry biology terminology'),
    }
  }, [normalizedQuery])

  const showBio = tab === 'all' || tab === 'bio'
  const showPhyChem = tab === 'all' || tab === 'phychem'

  const hasBioVisible =
    showBio &&
    (matches.highlighter ||
      matches.diagram ||
      matches.assertion ||
      matches.match ||
      matches.ncertMastery)

  const hasPhyChemVisible =
    showPhyChem &&
    (matches.units ||
      matches.reactions ||
      matches.periodic ||
      matches.numerical ||
      matches.sciencePack)

  return (
    <AppShell
      title="NEET Subject Toolkit"
      subtitle="Interactive Biology NCERT drills, Physics & Chemistry reference utilities"
      actions={
        <Link
          to="/ncert-practice"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C]"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Practice PYQs</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Category Switcher + Compact Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Toolkit categories"
            className="inline-flex w-full overflow-x-auto rounded-xl border border-[#E3E9E5] bg-white p-0.5 sm:w-auto dark:border-slate-800 dark:bg-[#19221E]"
          >
            {(
              [
                { id: 'all', label: 'All Tools', icon: Sparkles },
                { id: 'bio', label: 'Biology & NCERT', icon: BookOpen },
                { id: 'phychem', label: 'Physics & Chemistry', icon: Atom },
              ] as const
            ).map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:flex-initial ${
                    tab === t.id
                      ? 'text-white'
                      : 'text-[#626B67] hover:text-[#171B1A] dark:hover:text-[#F1F5F2] dark:text-slate-300'
                  }`}
                >
                  {tab === t.id && (
                    <motion.span
                      layoutId="toolkit-tab-pill"
                      aria-hidden="true"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-lg bg-[#087F70] dark:bg-[#20A889]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{t.label}</span>
                </button>
              )
            })}
          </div>

          <label className="relative flex w-full items-center sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#626B67]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools (e.g. Reactions, Units)..."
              className="h-9 w-full rounded-xl border border-[#E3E9E5] bg-white pr-3 pl-8 text-xs text-[#171B1A] placeholder:text-[#626B67] focus:border-[#087F70] focus:ring-2 focus:ring-[#D9F0E8] focus:outline-none dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-100"
            />
          </label>
        </div>

        {/* Empty Search State */}
        {!hasBioVisible && !hasPhyChemVisible && (
          <div className="rounded-xl border border-dashed border-[#E3E9E5] bg-white p-8 text-center dark:border-slate-800 dark:bg-[#19221E]">
            <p className="text-sm font-semibold text-[#171B1A] dark:text-white">
              No matching subject tools found
            </p>
            <p className="mt-1 text-xs text-[#626B67] dark:text-slate-400">
              Try searching for &ldquo;Highlighter&rdquo;, &ldquo;Reactions&rdquo;, &ldquo;Units&rdquo;, or &ldquo;Scientists&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setTab('all')
              }}
              className="mt-3 cursor-pointer rounded-xl bg-[#087F70] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C]"
            >
              Reset Filter
            </button>
          </div>
        )}

        {/* Biology & NCERT Section */}
        {hasBioVisible && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E3E9E5] pb-2 dark:border-slate-800">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
                Biology &amp; NCERT Drills
              </h2>
              <span className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">
                Tap lines &amp; options to practice
              </span>
            </div>

            {matches.highlighter && (
              <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                      NCERT Line-by-Line Highlighter
                    </h3>
                    <span className="rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#087F70]">
                      Interactive
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    {(['yellow', 'green'] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setHighlightColor(c)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${
                          highlightColor === c
                            ? 'bg-[#087F70] text-white'
                            : 'border border-[#E3E9E5] bg-[#F8FAF8] text-[#626B67] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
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
                      className={`cursor-pointer rounded-lg border border-transparent px-3 py-2 transition ${
                        highlightedLines[i]
                          ? highlightColor === 'yellow'
                            ? 'border-amber-300 bg-amber-100 text-[#171B1A]'
                            : 'border-[#087F70]/40 bg-[#D9F0E8] text-[#171B1A]'
                          : 'bg-[#F8FAF8] text-[#171B1A] hover:border-[#E3E9E5] dark:bg-[#19221E]/60 dark:text-slate-200'
                      }`}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {(matches.diagram || matches.assertion) && (
              <div className="grid gap-4 sm:grid-cols-2">
                {matches.diagram && (
                  <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
                    <h3 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                      Diagram Labeling Sequence
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#626B67] dark:text-slate-300">
                      Nephron Flow: Bowman&apos;s Capsule → PCT → Loop of Henle → DCT → Collecting Duct
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['Glomerulus', 'PCT', 'Henle Loop', 'DCT'].map((part) => (
                        <span
                          key={part}
                          className="rounded-md bg-[#D9F0E8] px-2.5 py-1 text-[11px] font-semibold text-[#087F70] dark:bg-emerald-950/50 dark:text-emerald-300"
                        >
                          ✓ {part}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {matches.assertion && (
                  <div className="flex flex-col justify-between rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                          Assertion–Reason Mode
                        </h3>
                        <span className="rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#087F70]">
                          Interactive
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#171B1A] dark:text-slate-200">
                        <strong>A:</strong> Bryophytes are called amphibians of plant kingdom.
                        <br />
                        <strong>R:</strong> They live in soil but depend on water for sexual reproduction.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setArReveal((v) => !v)}
                      className="mt-3 w-fit cursor-pointer rounded-xl bg-[#087F70] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C]"
                    >
                      {arReveal ? 'Both A & R true, R explains A' : 'Reveal Answer'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {matches.match && (
              <div className="rounded-xl border border-[#E3E9E5] bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#19221E]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#171B1A] dark:text-white">
                    Match-the-Following Drill
                  </h3>
                  <span className="rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#087F70]">
                    Interactive
                  </span>
                </div>
                <div className="mt-3 space-y-2 text-xs">
                  {[
                    { k: 'Mitochondria', v: 'ATP synthesis' },
                    { k: 'Ribosome', v: 'Protein synthesis' },
                    { k: 'Lysosome', v: 'Hydrolytic enzymes' },
                  ].map((row) => (
                    <div
                      key={row.k}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] px-3 py-2 dark:border-slate-800 dark:bg-[#19221E]/60"
                    >
                      <span className="font-semibold text-[#171B1A] dark:text-white">{row.k}</span>
                      <select
                        aria-label={`Match ${row.k}`}
                        value={matchSelected[row.k] ?? ''}
                        onChange={(e) =>
                          setMatchSelected((p) => ({ ...p, [row.k]: e.target.value }))
                        }
                        className="rounded-lg border border-[#E3E9E5] bg-white px-2.5 py-1 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value="">Select match...</option>
                        <option value="ATP synthesis">ATP synthesis</option>
                        <option value="Protein synthesis">Protein synthesis</option>
                        <option value="Hydrolytic enzymes">Hydrolytic enzymes</option>
                      </select>
                      {matchSelected[row.k] && (
                        <span
                          className={`font-semibold ${
                            matchSelected[row.k] === row.v ? 'text-[#087F70]' : 'text-[#F28C28]'
                          }`}
                        >
                          {matchSelected[row.k] === row.v ? '✓ Correct' : '✗ Try again'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {matches.ncertMastery && <NcertMasteryTools />}
          </section>
        )}

        {/* Physics & Chemistry Section */}
        {hasPhyChemVisible && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E3E9E5] pb-2 dark:border-slate-800">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#087F70] dark:text-emerald-400">
                Physics &amp; Chemistry Reference
              </h2>
              <span className="text-[11px] font-medium text-[#626B67] dark:text-slate-400">
                Expand cards for quick formulas
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {matches.units && (
                <details open className="group rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#171B1A] dark:text-white">
                    <span>Units &amp; Dimensions</span>
                    <ChevronDown className="h-4 w-4 text-[#626B67] transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="mt-2.5 space-y-1 text-xs text-[#626B67] dark:text-slate-300">
                    <li>• Force: [M¹ L¹ Tâ»²] (Newton)</li>
                    <li>• Energy / Work: [M¹ L² Tâ»²] (Joule)</li>
                    <li>• Planck&apos;s Constant (h): [M¹ L² Tâ»¹]</li>
                  </ul>
                </details>
              )}

              {matches.reactions && (
                <details open className="group rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#171B1A] dark:text-white">
                    <span>Organic Named Reactions</span>
                    <ChevronDown className="h-4 w-4 text-[#626B67] transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="mt-2.5 space-y-1 text-xs text-[#626B67] dark:text-slate-300">
                    <li>• <strong className="text-[#171B1A] dark:text-white">Aldol:</strong> Î±-H aldehyde/ketone + dil. NaOH → Î²-hydroxy</li>
                    <li>• <strong className="text-[#171B1A] dark:text-white">Cannizzaro:</strong> No Î±-H aldehyde + conc. NaOH → Alcohol + Salt</li>
                    <li>• <strong className="text-[#171B1A] dark:text-white">Wurtz:</strong> R-X + 2Na (dry ether) → R-R</li>
                  </ul>
                </details>
              )}

              {matches.periodic && (
                <details className="group rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#171B1A] dark:text-white">
                    <span>Periodic Trends &amp; Exceptions</span>
                    <ChevronDown className="h-4 w-4 text-[#626B67] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-xs text-[#626B67] dark:text-slate-300">
                    IEâ‚: N &gt; O (half-filled 2p³), Be &gt; B (2s²). Electron Affinity: Cl &gt; F.
                  </p>
                </details>
              )}

              {matches.numerical && (
                <details className="group rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#171B1A] dark:text-white">
                    <span>Numerical Guide &amp; Inorganic Vault</span>
                    <ChevronDown className="h-4 w-4 text-[#626B67] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-xs text-[#626B67] dark:text-slate-300">
                    Always convert cm → m, g → kg first. Cr ([Ar] 3dâµ 4s¹) &amp; Cu ([Ar] 3d¹â° 4s¹).
                  </p>
                </details>
              )}
            </div>

            {matches.sciencePack && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="mb-3 flex justify-end print:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const wasDark = document.documentElement.classList.contains('dark')
                      if (wasDark) document.documentElement.classList.remove('dark')
                      window.print()
                      if (wasDark) document.documentElement.classList.add('dark')
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFD9] bg-white px-3 py-1.5 text-xs font-semibold text-[#171B1A] transition hover:border-[#087F70] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Print OMR (Light A4)
                  </button>
                </div>
                <ScienceAndOmrTools />
                <QuickReferencePack />
              </div>
            )}
          </section>
        )}

        {/* Quick Shortcuts to Relocated Tools */}
        <section className="rounded-xl border border-[#E3E9E5] bg-white p-4 dark:border-slate-800 dark:bg-[#19221E]">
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
