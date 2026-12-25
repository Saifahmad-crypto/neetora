import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Bookmark,
  BookMarked,
  Loader2,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react'
import { QuickReferencePack } from '../components/toolkit/QuickReferencePack'
import { PublishedMaterialsCard } from '../components/student/PublishedMaterialsCard'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { useDebounce } from '../hooks/useDebounce'
import {
  createNote,
  deleteNote,
  fetchNotes,
  toggleNoteBookmark,
} from '../services/studyService'
import type { NeetSubject, NoteFormula } from '../types/database'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function NotesBankPage() {
  const { user } = useAuth()
  const [notes, setNotes] = useState<NoteFormula[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [subject, setSubject] = useState<NeetSubject>('Physics')
  const [chapter, setChapter] = useState('')
  const [title, setTitle] = useState('')
  const [formulaText, setFormulaText] = useState('')
  const [content, setContent] = useState('')

  const [filterSubject, setFilterSubject] = useState<'All' | NeetSubject>('All')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 180)

  useEffect(() => {
    if (!user) {
      return
    }
    let active = true
    fetchNotes(user.id)
      .then((rows) => {
        if (active) setNotes(rows)
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load notes.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || title.trim().length < 2 || !content.trim()) return
    setError(null)
    setSaving(true)
    try {
      const created = await createNote(user.id, {
        subject,
        chapter: chapter.trim(),
        title: title.trim(),
        content: content.trim(),
        formula_text: formulaText.trim() || null,
      })
      setNotes((prev) => [created, ...prev])
      setTitle('')
      setChapter('')
      setFormulaText('')
      setContent('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save note.')
    } finally {
      setSaving(false)
    }
  }

  const handleBookmark = async (note: NoteFormula) => {
    try {
      await toggleNoteBookmark(note.id, note.is_bookmarked)
      setNotes((prev) =>
        prev.map((n) =>
          n.id === note.id ? { ...n, is_bookmarked: !n.is_bookmarked } : n,
        ),
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update bookmark.',
      )
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteNote(id)
      setNotes((prev) => prev.filter((n) => n.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete note.')
    }
  }

  const q = debouncedSearch.trim().toLowerCase()
  const filtered = notes
    .filter((n) => {
      const matchSubject = filterSubject === 'All' || n.subject === filterSubject
      const matchSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.chapter.toLowerCase().includes(q)
      return matchSubject && matchSearch
    })
    .sort((a, b) => Number(b.is_bookmarked) - Number(a.is_bookmarked))

  return (
    <AppShell
      title="Notes & Formula Bank"
      subtitle="Save key NCERT takeaways, derivations, and high-yield formulas"
      actions={
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E9E5] bg-white px-3.5 py-2 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] hover:bg-[#D9F0E8]/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Printer className="h-3.5 w-3.5 text-[#087F70]" aria-hidden="true" />
          <span>Print Notes (A4)</span>
        </button>
      }
    >
      <PublishedMaterialsCard />
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreate}
          className="h-fit space-y-3.5 rounded-xl border border-[#E3E9E5] bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#19221E]"
        >
          <h2 className="text-base font-semibold">Add note or formula</h2>
          <div className="grid grid-cols-2 gap-3">
            <select
              aria-label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as NeetSubject)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="Chapter"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
            />
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Gauss's Law & Flux)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
          />
          <input
            type="text"
            value={formulaText}
            onChange={(e) => setFormulaText(e.target.value)}
            placeholder="Key formula (optional, e.g. Φ = q / ε₀)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
          />
          <textarea
            required
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write concise notes or NCERT exceptions..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#222D27]"
          />
          <button
            type="submit"
            disabled={saving || title.trim().length < 2 || !content.trim()}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#087F70] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#06695C] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Save to Bank</span>
          </button>
        </form>

        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...SUBJECTS] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterSubject(tab)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium ${
                    filterSubject === tab
                      ? 'bg-[#087F70] text-white'
                      : 'bg-white text-slate-600 dark:bg-[#19221E] dark:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                className="rounded-full border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#19221E]"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Loading notes...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E3E9E5] bg-white p-10 text-center dark:border-slate-800 dark:bg-[#19221E]">
              <BookMarked
                className="mx-auto h-7 w-7 text-[#087F70]"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold">No notes saved yet</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Add formulas or NCERT highlights to build your personal quick
                revision bank.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {filtered.map((note) => (
                  <motion.article
                    key={note.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }}
                    transition={{ duration: 0.22 }}
                    className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]"
                  >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                          {note.subject}
                        </span>
                        {note.chapter && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {note.chapter}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-base font-semibold">
                        {note.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <motion.button
                        type="button"
                        onClick={() => handleBookmark(note)}
                        aria-label={note.is_bookmarked ? 'Unpin bookmark' : 'Pin & bookmark note'}
                        whileTap={{ scale: 0.82 }}
                        animate={
                          note.is_bookmarked
                            ? { scale: [1, 1.24, 1], rotate: [0, -8, 0] }
                            : { scale: 1, rotate: 0 }
                        }
                        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                        className={`cursor-pointer rounded-lg p-1.5 ${
                          note.is_bookmarked
                            ? 'text-amber-500'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${
                            note.is_bookmarked ? 'fill-amber-500' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </motion.button>
                      <button
                        type="button"
                        onClick={() => handleDelete(note.id)}
                        aria-label={`Delete ${note.title}`}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {note.formula_text && (
                    <div className="mt-3 rounded-xl bg-slate-100 px-3.5 py-2 font-mono text-xs text-[#087F70] dark:bg-[#222D27] dark:text-teal-300">
                      {note.formula_text}
                    </div>
                  )}

                  <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-slate-600 dark:text-slate-300">
                    {note.content}
                  </p>
                </motion.article>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Physical Constants & 1-Page Cheat Sheet */}
      <div className="mt-8 space-y-4 border-t border-[#E3E9E5] pt-6 dark:border-slate-800">
        <div className="rounded-xl border border-[#E3E9E5] bg-white p-5 dark:border-slate-800 dark:bg-[#19221E]">
          <h2 className="text-sm font-semibold text-[#171B1A] dark:text-white">
            1-Page High-Yield Cheat Sheet
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#626B67] dark:text-slate-300">
            <strong>Physics:</strong> v = u + at · F = ma · W = ΔK · P = I²R · E = hν · λ = h/p ·{' '}
            <strong>Chemistry:</strong> PV = nRT · ΔG = ΔH − TΔS · pH = −log[H⁺] · E°cell = E°cathode − E°anode ·{' '}
            <strong>Biology:</strong> Mitosis = equational (2n→2n), Meiosis = reductional (2n→n) · 1 turn Calvin cycle = 3 ATP + 2 NADPH.
          </p>
        </div>
        <QuickReferencePack />
      </div>
    </AppShell>
  )
}
