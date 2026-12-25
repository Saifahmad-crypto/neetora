import { useEffect, useMemo, useState } from 'react'
import { Loader2, Plus, Search, X } from 'lucide-react'
import { NCERT_QUESTION_BANK, type NcertMcq } from '../../data/ncertQuestions'
import {
  CHAPTER_META_INDEX,
  loadChapterQuestions,
  loadSubjectQuestions,
} from '../../data/pyqs/lazyCatalog'
import { createExamQuestion } from '../../services/examService'
import type { CustomPyq, Exam, ExamQuestion, NeetSubject } from '../../types/database'
import { showToast } from '../ui/Toast'

interface AdminQuestionBankPickerModalProps {
  exam: Exam
  existingQuestions: ExamQuestion[]
  customPyqs: CustomPyq[]
  onClose: () => void
  onImported: (created: ExamQuestion[]) => void
  onError: (msg: string | null) => void
}

interface PickerItem {
  id: string
  subject: NeetSubject
  chapter: string
  year?: number
  question: string
  options: string[]
  correctIndex: number
  explanation?: string
  imageUrl?: string
}

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function AdminQuestionBankPickerModal({
  exam,
  existingQuestions,
  customPyqs,
  onClose,
  onImported,
  onError,
}: AdminQuestionBankPickerModalProps) {
  const [subject, setSubject] = useState<NeetSubject>('Biology')
  const [chapterKey, setChapterKey] = useState<string>('ALL_SUBJECT')
  const [search, setSearch] = useState('')
  const [pool, setPool] = useState<PickerItem[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const chaptersForSubject = useMemo(
    () => CHAPTER_META_INDEX.filter((c) => c.subject === subject),
    [subject],
  )

  const totalCatalogCount = useMemo(
    () => CHAPTER_META_INDEX.reduce((s, c) => s + c.count, 0),
    [],
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    setSelectedIds([])

    const toPickerItem = (q: NcertMcq): PickerItem | null => {
      if (q.correctIndex === null || q.options.length < 4) return null
      return {
        id: q.id,
        subject: q.subject,
        chapter: q.chapter,
        year: q.year,
        question: q.question,
        options: q.options.slice(0, 4),
        correctIndex: q.correctIndex,
        explanation: q.explanation || undefined,
        imageUrl: q.imageUrl,
      }
    }

    const load = async () => {
      try {
        let items: PickerItem[] = []
        if (chapterKey === 'CUSTOM_PYQS') {
          items = customPyqs
            .filter((c) => c.subject === subject && c.options.length >= 4)
            .map((c) => ({
              id: `custom-${c.id}`,
              subject: c.subject,
              chapter: c.chapter,
              year: c.year,
              question: c.question_text,
              options: c.options.slice(0, 4),
              correctIndex: c.correct_option,
              explanation: c.explanation || undefined,
            }))
        } else if (chapterKey === 'JEE_MAIN') {
          const { JEE_PRACTICE_CHAPTERS } = await import('../../data/jee/jeePracticeData')
          items = JEE_PRACTICE_CHAPTERS.filter((ch) => ch.subject === subject).flatMap((ch) =>
            ch.items
              .filter((q) => q.options.length >= 4 && typeof q.answerIndex === 'number')
              .map((q) => ({
                id: `jee-${q.id}`,
                subject: ch.subject,
                chapter: `${ch.title} (${q.tag})`,
                question: q.question,
                options: q.options.slice(0, 4),
                correctIndex: q.answerIndex,
              })),
          )
        } else if (chapterKey === 'PRACTICE_SHEETS') {
          const { PRACTICE_SHEETS } = await import('../../data/sheets/practiceSheetsData')
          items = PRACTICE_SHEETS.filter((sh) => sh.subject === subject).flatMap((sh) =>
            sh.items
              .filter((q) => q.options.length >= 4 && typeof q.answerIndex === 'number')
              .map((q) => ({
                id: `sheet-${q.id}`,
                subject: sh.subject,
                chapter: `${sh.title} (${sh.source})`,
                question: q.question,
                options: q.options.slice(0, 4),
                correctIndex: q.answerIndex as number,
              })),
          )
        } else if (chapterKey === 'STARTER') {
          items = NCERT_QUESTION_BANK.filter((q) => q.subject === subject)
            .map(toPickerItem)
            .filter((x): x is PickerItem => x !== null)
        } else if (chapterKey === 'ALL_SUBJECT') {
          const rows = await loadSubjectQuestions(subject)
          items = rows.map(toPickerItem).filter((x): x is PickerItem => x !== null)
        } else {
          const rows = await loadChapterQuestions(subject, chapterKey)
          items = rows.map(toPickerItem).filter((x): x is PickerItem => x !== null)
        }
        if (active) setPool(items)
      } catch (err) {
        if (active) {
          setPool([])
          onError(err instanceof Error ? err.message : 'Failed to load question bank.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [subject, chapterKey, customPyqs, onError])

  const existingNormSet = useMemo(
    () => new Set(existingQuestions.map((q) => norm(q.question_text))),
    [existingQuestions],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return pool.filter((item) => {
      if (!q) return true
      return (
        item.question.toLowerCase().includes(q) ||
        item.chapter.toLowerCase().includes(q)
      )
    })
  }, [pool, search])

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const selectAllVisible = () => {
    const toAdd = filtered
      .filter((i) => !existingNormSet.has(norm(i.question)))
      .slice(0, 100)
      .map((i) => i.id)
    setSelectedIds(toAdd)
  }

  const handleImport = async () => {
    if (selectedIds.length === 0) return
    setImporting(true)
    onError(null)
    try {
      const chosen = pool.filter(
        (i) => selectedIds.includes(i.id) && !existingNormSet.has(norm(i.question)),
      )
      const created: ExamQuestion[] = []
      const baseIndex = existingQuestions.length
      for (let i = 0; i < chosen.length; i++) {
        const q = chosen[i]
        const row = await createExamQuestion({
          exam_id: exam.id,
          subject: q.subject,
          question_text: q.question,
          image_url: q.imageUrl ?? null,
          options: q.options,
          correct_option: q.correctIndex,
          marks: 4,
          negative_marks: 1,
          explanation: q.explanation ?? null,
          order_index: baseIndex + i + 1,
        })
        created.push(row)
      }
      showToast(`Imported ${created.length} question(s) into ${exam.title}`)
      onImported(created)
      onClose()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not import questions.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import from full NEET PYQ bank"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D5DFD9] bg-white shadow-2xl dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex items-center justify-between border-b border-[#E3E9E5] px-5 py-4 dark:border-[#344139]">
          <div>
            <h3 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              Full NEET PYQ Bank ({totalCatalogCount.toLocaleString()}+ Questions)
            </h3>
            <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
              NEET PYQs ({CHAPTER_META_INDEX.length} chapters) + JEE Main + Practice Sheets + Custom PYQs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close question bank picker"
            className="cursor-pointer rounded-lg p-1 text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-2 border-b border-[#E3E9E5] bg-[#F8FAF8] p-3.5 text-xs sm:grid-cols-3 dark:border-[#344139] dark:bg-[#111815]">
          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value as NeetSubject)
              setChapterKey('ALL_SUBJECT')
            }}
            aria-label="Filter by subject"
            className="rounded-xl border border-[#D5DFD9] bg-white px-2.5 py-2 dark:border-[#344139] dark:bg-[#19221E]"
          >
            <option value="Biology">Biology</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Physics">Physics</option>
          </select>

          <select
            value={chapterKey}
            onChange={(e) => setChapterKey(e.target.value)}
            aria-label="Filter by chapter"
            className="rounded-xl border border-[#D5DFD9] bg-white px-2.5 py-2 dark:border-[#344139] dark:bg-[#19221E]"
          >
            <option value="ALL_SUBJECT">All {subject} PYQs</option>
            <option value="JEE_MAIN">JEE Main Practice ({subject})</option>
            <option value="PRACTICE_SHEETS">Practice Sheets ({subject})</option>
            <option value="CUSTOM_PYQS">Admin Custom PYQs ({customPyqs.filter((c) => c.subject === subject).length})</option>
            <option value="STARTER">Starter NCERT Bank</option>
            {chaptersForSubject.map((c) => (
              <option key={c.slug} value={c.chapter}>
                {c.chapter} ({c.count})
              </option>
            ))}
          </select>

          <label className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#626B67]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions…"
              className="w-full rounded-xl border border-[#D5DFD9] bg-white py-2 pr-3 pl-8 dark:border-[#344139] dark:bg-[#19221E]"
            />
          </label>
        </div>

        {/* Select bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3E9E5] px-5 py-2 text-[11px] text-[#626B67] dark:border-[#344139] dark:text-[#AAB7AE]">
          <span>
            Showing <strong>{filtered.length}</strong> question(s) · <strong>{selectedIds.length}</strong> selected
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={selectAllVisible}
              className="cursor-pointer font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
            >
              Select Visible (max 100)
            </button>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="cursor-pointer font-semibold text-[#626B67] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Question list */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4 text-xs">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-[#626B67]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#087F70] dark:text-[#20A889]" />
              Loading chapter PYQs…
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-[#626B67] dark:text-[#849188]">
              No matching questions found in this selection.
            </p>
          ) : (
            filtered.slice(0, 150).map((item) => {
              const alreadyAdded = existingNormSet.has(norm(item.question))
              const checked = selectedIds.includes(item.id)
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                    alreadyAdded
                      ? 'cursor-not-allowed border-[#E3E9E5] opacity-55 dark:border-[#344139]'
                      : checked
                        ? 'border-[#087F70] bg-[#D9F0E8]/40 dark:border-[#20A889] dark:bg-[#173D33]/40'
                        : 'border-[#E3E9E5] bg-[#F8FAF8] hover:border-[#087F70]/50 dark:border-[#344139] dark:bg-[#111815]'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={alreadyAdded}
                    checked={checked}
                    onChange={() => toggleId(item.id)}
                    className="mt-0.5 accent-[#087F70]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">
                      {item.question}
                    </p>
                    <p className="mt-1 text-[10px] text-[#626B67] dark:text-[#849188]">
                      {item.subject} · {item.chapter}
                      {item.year ? ` · NEET ${item.year}` : ''}
                      {alreadyAdded ? ' · Already in exam' : ''}
                    </p>
                  </div>
                </label>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E3E9E5] px-5 py-3 dark:border-[#344139]">
          <span className="text-xs text-[#626B67] dark:text-[#AAB7AE]">
            {selectedIds.length} ready to import
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={importing || selectedIds.length === 0}
              onClick={() => void handleImport()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
            >
              {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{importing ? 'Importing…' : `Add Selected (${selectedIds.length})`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
