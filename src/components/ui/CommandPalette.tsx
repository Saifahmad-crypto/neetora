import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Archive,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  CalendarDays,
  Home,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CHAPTER_META_INDEX } from '../../data/pyqs/lazyCatalog'
import { useDebounce } from '../../hooks/useDebounce'

interface CommandItem {
  id: string
  label: string
  subtitle: string
  to: string
  group: 'Pages' | 'Quick Actions' | 'NCERT Chapters'
  icon: typeof Home
}

const STATIC_ITEMS: CommandItem[] = [
  { id: 'page-home', label: 'Dashboard / Today', subtitle: 'Daily targets & study overview', to: '/dashboard', group: 'Pages', icon: Home },
  { id: 'page-practice', label: 'NCERT PYQ Practice', subtitle: '80 NCERT chapters with PYQs', to: '/ncert-practice', group: 'Pages', icon: BookOpen },
  { id: 'page-mocks', label: 'Mock Tests', subtitle: 'NTA 720-mark & custom proctored tests', to: '/mock-tests', group: 'Pages', icon: BarChart3 },
  { id: 'page-tutor', label: 'AI NEET Tutor', subtitle: 'Doubts, Hinglish buddy & flashcards', to: '/ai-tutor', group: 'Pages', icon: Bot },
  { id: 'page-planner', label: 'Study Planner', subtitle: 'Daily tasks, reminders & partner invite', to: '/study-planner', group: 'Pages', icon: CalendarDays },
  { id: 'page-analytics', label: 'Analytics', subtitle: 'Accuracy trends, weak chapters & time', to: '/analytics', group: 'Pages', icon: BarChart3 },
  { id: 'page-revision', label: 'Revision Centre', subtitle: 'Mnemonics, flashcards & NCERT audio', to: '/revision-centre', group: 'Pages', icon: RotateCcw },
  { id: 'page-notes', label: 'Notes & Formulas', subtitle: 'Formula bank & 1-page cheat sheets', to: '/notes-bank', group: 'Pages', icon: BookMarked },
  { id: 'page-backlog', label: 'Backlog Manager', subtitle: 'Prioritize pending chapters', to: '/backlog', group: 'Pages', icon: Archive },
  { id: 'page-toolkit', label: 'NEET Toolkit', subtitle: 'Diagrams, reactions, units & drills', to: '/neet-toolkit', group: 'Pages', icon: Sparkles },
  { id: 'page-leaderboard', label: 'Leaderboard', subtitle: 'Aspirants & streak standings', to: '/leaderboard', group: 'Pages', icon: BarChart3 },
  { id: 'page-tracker', label: 'Study Tracker', subtitle: 'Daily study session logs', to: '/tracker', group: 'Pages', icon: BarChart3 },
  { id: 'page-profile', label: 'My Profile', subtitle: 'Student identity, badges & stats', to: '/onboarding', group: 'Pages', icon: User },
  { id: 'page-settings', label: 'Settings', subtitle: 'Goals, reminders & theme preferences', to: '/settings', group: 'Pages', icon: Settings },
  { id: 'act-sprint', label: 'Start 5-Min Sprint', subtitle: '10 mixed PYQs right now', to: '/ncert-practice?mode=sprint', group: 'Quick Actions', icon: Sparkles },
  { id: 'act-biohack', label: 'BioHack Active Recall', subtitle: 'Rapid NCERT Biology drill', to: '/bio-hack', group: 'Quick Actions', icon: BookOpen },
  { id: 'act-phyhack', label: 'PhyHack Formulas', subtitle: 'Physics numericals & concepts', to: '/phy-hack', group: 'Quick Actions', icon: BookOpen },
  { id: 'act-chemhack', label: 'ChemHack Reactions', subtitle: 'Organic & Inorganic recall', to: '/chem-hack', group: 'Quick Actions', icon: BookOpen },
]

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const prefersReducedMotion = useReducedMotion()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 120)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const results = useMemo<CommandItem[]>(() => {
    const q = debouncedQuery.trim().toLowerCase()
    if (!q) {
      return STATIC_ITEMS.slice(0, 8)
    }

    const matchedStatic = STATIC_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q),
    )

    const matchedChapters: CommandItem[] = CHAPTER_META_INDEX.filter(
      (c) =>
        c.chapter.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q),
    )
      .slice(0, 6)
      .map((c) => ({
        id: `chap-${c.slug}`,
        label: c.chapter,
        subtitle: `${c.subject} · Class ${c.classLevel}`,
        to: `/ncert-practice?chapter=${encodeURIComponent(c.slug)}`,
        group: 'NCERT Chapters',
        icon: BookOpen,
      }))

    return [...matchedStatic, ...matchedChapters].slice(0, 12)
  }, [debouncedQuery])

  useEffect(() => {
    setActiveIndex(0)
  }, [results.length])

  const handleSelect = (item: CommandItem) => {
    onClose()
    navigate(item.to)
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault()
                onClose()
              } else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActiveIndex((i) =>
                  results.length ? (i - 1 + results.length) % results.length : 0,
                )
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault()
                handleSelect(results[activeIndex])
              }
            }}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E3E9E5] bg-white shadow-2xl dark:border-[#344139] dark:bg-[#19221E]"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E3E9E5] px-4 py-3 dark:border-[#344139]">
              <Search className="h-4 w-4 shrink-0 text-[#087F70] dark:text-[#20A889]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to page, chapter, or tool…"
                aria-label="Search commands, pages, and NCERT chapters"
                className="w-full bg-transparent text-sm text-[#171B1A] placeholder:text-[#626B67] focus:outline-none dark:text-[#F1F5F2] dark:placeholder:text-[#849188]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#626B67] hover:bg-slate-100 hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[#626B67] dark:text-[#AAB7AE]">
                  No matching pages or chapters found.
                </p>
              ) : (
                <ul role="listbox" aria-label="Command results" className="space-y-0.5">
                  {results.map((item, idx) => {
                    const Icon = item.icon
                    const isActive = idx === activeIndex
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelect(item)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                            isActive
                              ? 'bg-[#D9F0E8]/75 text-[#087F70] dark:bg-[#173D33] dark:text-[#F1F5F2]'
                              : 'text-[#171B1A] hover:bg-slate-50 dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Icon className="h-4 w-4 shrink-0 text-[#087F70] dark:text-[#20A889]" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold">
                                {item.label}
                              </p>
                              <p className="truncate text-[11px] text-[#626B67] dark:text-[#AAB7AE]">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md border border-[#E3E9E5] px-1.5 py-0.5 text-[10px] font-medium text-[#626B67] dark:border-[#344139] dark:text-[#AAB7AE]">
                            {item.group}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#E3E9E5] bg-[#F8FAF8] px-4 py-2 text-[10px] text-[#626B67] dark:border-[#344139] dark:bg-[#111815] dark:text-[#849188]">
              <span>↑↓ navigate · ↵ open · Esc close</span>
              <span className="font-semibold">Ctrl/⌘ + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
