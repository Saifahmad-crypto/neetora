import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, FileText } from 'lucide-react'
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase'
import type { NeetSubject } from '../../types/database'

interface PublishedMaterial {
  id: string
  title: string
  subject: NeetSubject
  chapter: string
  category: string
  url: string | null
  release_date: string
}

export function PublishedMaterialsCard() {
  const [items, setItems] = useState<PublishedMaterial[]>([])
  const [subject, setSubject] = useState<'All' | NeetSubject>('All')
  const [category, setCategory] = useState<string>('All')

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    const today = new Date().toISOString().slice(0, 10)
    const supabase = getSupabaseClient()
    supabase
      .from('study_materials')
      .select('id, title, subject, chapter, category, url, release_date')
      .eq('status', 'published')
      .lte('release_date', today)
      .order('release_date', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setItems(data as PublishedMaterial[])
        }
      })
    return () => {
      active = false
    }
  }, [])

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  )

  const filtered = useMemo(
    () =>
      items.filter(
        (m) =>
          (subject === 'All' || m.subject === subject) &&
          (category === 'All' || m.category === category),
      ),
    [items, subject, category],
  )

  if (items.length === 0) return null

  return (
    <section className="mb-6 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          <FileText className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
          <span>Published Study Materials ({filtered.length})</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as 'All' | NeetSubject)}
            aria-label="Filter study materials by subject"
            className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs dark:border-[#344139] dark:bg-[#111815]"
          >
            <option value="All">All Subjects</option>
            <option value="Biology">Biology</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Physics">Physics</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter study materials by category"
            className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs dark:border-[#344139] dark:bg-[#111815]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {filtered.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] px-3.5 py-2.5 text-xs dark:border-[#344139] dark:bg-[#111815]"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {m.title}
              </p>
              <p className="truncate text-[11px] text-[#626B67] dark:text-[#849188]">
                {m.subject} · {m.category} · {m.chapter}
              </p>
            </div>
            {m.url && /^https?:\/\//i.test(m.url) && (
              <a
                href={m.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#D9F0E8] px-2.5 py-1 font-semibold text-[#087F70] hover:bg-[#087F70] hover:text-white dark:bg-[#173D33] dark:text-[#20A889]"
              >
                <ExternalLink className="h-3 w-3" /> Open
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
