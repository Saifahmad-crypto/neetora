import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Calendar,
  ExternalLink,
  FileText,
  FolderPlus,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  createStudyMaterialAdmin,
  deleteStudyMaterialAdmin,
  fetchStudyMaterialsAdmin,
  updateStudyMaterialStatusAdmin,
  type StudyMaterialCategory,
  type StudyMaterialRow,
  type StudyMaterialStatus,
} from '../../services/adminService'
import type { NeetSubject } from '../../types/database'
import { showToast } from '../ui/Toast'

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']
const CATEGORIES: StudyMaterialCategory[] = [
  'Notes PDF',
  'Formula Sheet',
  'Revision Deck',
  'Practice Sheet',
]

export function AdminMaterialsPanel() {
  const { user } = useAuth()
  const [items, setItems] = useState<StudyMaterialRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState<NeetSubject>('Biology')
  const [chapter, setChapter] = useState('')
  const [category, setCategory] = useState<StudyMaterialCategory>('Notes PDF')
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState<StudyMaterialStatus>('published')
  const [releaseDate, setReleaseDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  )
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState<'All' | NeetSubject>('All')
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchStudyMaterialsAdmin()
      .then((rows) => {
        if (active) setItems(rows)
      })
      .catch((err) => {
        if (active) {
          setFormError(err instanceof Error ? err.message : 'Failed to load study materials.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    if (title.trim().length < 3) {
      setFormError('Title must be at least 3 characters.')
      return
    }
    if (chapter.trim().length < 2) {
      setFormError('Please specify a chapter name.')
      return
    }
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) {
      setFormError('Resource URL must start with http:// or https://')
      return
    }

    setSaving(true)
    try {
      const created = await createStudyMaterialAdmin(user?.id ?? null, {
        title,
        subject,
        chapter,
        category,
        url: url.trim() || null,
        status,
        release_date: releaseDate,
      })
      setItems((prev) => [created, ...prev])
      setTitle('')
      setChapter('')
      setUrl('')
      showToast('Study material saved to Supabase')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save study material.')
    } finally {
      setSaving(false)
    }
  }

  const togglePublish = async (id: string, current: StudyMaterialStatus) => {
    const next: StudyMaterialStatus = current === 'published' ? 'draft' : 'published'
    setItems((prev) => prev.map((m) => (m.id === id ? { ...m, status: next } : m)))
    try {
      await updateStudyMaterialStatusAdmin(user?.id ?? null, id, next)
      showToast('Publication status updated')
    } catch (err) {
      setItems((prev) => prev.map((m) => (m.id === id ? { ...m, status: current } : m)))
      showToast(err instanceof Error ? err.message : 'Update failed', 'error')
    }
  }

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!window.confirm(`Delete "${itemTitle}"?`)) return
    const prevItems = items
    setItems((prev) => prev.filter((m) => m.id !== id))
    try {
      await deleteStudyMaterialAdmin(user?.id ?? null, id)
      showToast('Material removed', 'info')
    } catch (err) {
      setItems(prevItems)
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error')
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((m) => {
      if (filterSubject !== 'All' && m.subject !== filterSubject) return false
      if (!q) return true
      return (
        m.title.toLowerCase().includes(q) ||
        m.chapter.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      )
    })
  }, [items, search, filterSubject])

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]"
      >
        <div className="flex items-center gap-2">
          <FolderPlus className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
          <h2 className="text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            Add Study Material / Formula Sheet
          </h2>
        </div>

        {formError && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
            {formError}
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Material title (e.g. Electrostatics Formula Sheet)"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          />
          <input
            type="text"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="Chapter (e.g. Electrostatics)"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as NeetSubject)}
            aria-label="Material subject"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as StudyMaterialCategory)}
            aria-label="Material category"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="PDF / Drive / Notes URL (https://...)"
            className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          />
          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StudyMaterialStatus)}
              aria-label="Release status"
              className="flex-1 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
            </select>
            <input
              type="date"
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              aria-label="Release date"
              className="w-36 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-2 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
            Synced directly with Supabase (<code>public.study_materials</code>).
          </p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-60 dark:bg-[#20A889] dark:text-[#111815]"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{saving ? 'Saving…' : 'Save Material'}</span>
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            <FileText className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
            <span>Study Resources ({filtered.length})</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            <label className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#434D48]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search resources…"
                className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 pr-3 pl-8 text-xs text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
              />
            </label>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value as 'All' | NeetSubject)}
              aria-label="Filter by subject"
              className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-xs text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
            >
              <option value="All">All Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#D5DFD9] p-6 text-xs text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading study materials…</span>
          </div>
        ) : filtered.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#D5DFD9] p-6 text-center text-xs text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]">
            No study materials added yet. Add your first PDF, formula sheet, or revision deck above.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#D5DFD9] dark:divide-[#344139]">
            {filtered.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                      {m.title}
                    </span>
                    <span className="rounded-md bg-[#D9F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                      {m.subject} · {m.category}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                    <span>{m.chapter}</span>
                    <span>·</span>
                    <Calendar className="h-3 w-3" />
                    <span>Release: {m.release_date}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {m.url && (
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D5DFD9] px-2.5 py-1 font-semibold text-[#087F70] hover:bg-[#D9F0E8]/50 dark:border-[#344139] dark:text-[#20A889]"
                    >
                      <ExternalLink className="h-3 w-3" /> Open
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => togglePublish(m.id, m.status)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 font-semibold capitalize ${
                      m.status === 'published'
                        ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                        : 'bg-[#F28C28]/15 text-[#b45309] dark:text-[#F0A34A]'
                    }`}
                  >
                    {m.status}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${m.title}`}
                    onClick={() => handleDelete(m.id, m.title)}
                    className="cursor-pointer rounded-lg p-1.5 text-[#434D48] hover:bg-red-50 hover:text-red-600 dark:text-[#AAB7AE] dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
