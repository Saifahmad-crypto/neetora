import { useMemo, useState, type FormEvent } from 'react'
import { BookOpen, CheckCircle2, Plus, Trash2 } from 'lucide-react'
import { CHAPTER_META_INDEX } from '../../data/pyqs/lazyCatalog'
import {
  createCustomPyqAdmin,
  deleteCustomPyqAdmin,
  updateCustomPyqStatusAdmin,
} from '../../services/adminService'
import type { CustomPyq, NeetSubject } from '../../types/database'

interface AdminPyqCmsPanelProps {
  currentUserId: string
  pyqs: CustomPyq[]
  onPyqsChange: (next: CustomPyq[]) => void
  onError: (msg: string | null) => void
}

const SUBJECTS: NeetSubject[] = ['Physics', 'Chemistry', 'Biology']

export function AdminPyqCmsPanel({
  currentUserId,
  pyqs,
  onPyqsChange,
  onError,
}: AdminPyqCmsPanelProps) {
  const [subject, setSubject] = useState<NeetSubject>('Biology')
  const [chapter, setChapter] = useState('')
  const [year, setYear] = useState(2025)
  const [questionText, setQuestionText] = useState('')
  const [opt0, setOpt0] = useState('')
  const [opt1, setOpt1] = useState('')
  const [opt2, setOpt2] = useState('')
  const [opt3, setOpt3] = useState('')
  const [correctOption, setCorrectOption] = useState(0)
  const [explanation, setExplanation] = useState('')
  const [saving, setSaving] = useState(false)

  const chapterSuggestions = useMemo(
    () =>
      CHAPTER_META_INDEX.filter((c) => c.subject === subject).map(
        (c) => c.chapter,
      ),
    [subject],
  )

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (
      chapter.trim().length < 2 ||
      questionText.trim().length < 5 ||
      !opt0.trim() ||
      !opt1.trim() ||
      !opt2.trim() ||
      !opt3.trim()
    ) {
      onError('Please fill chapter, question text, and all 4 options.')
      return
    }
    setSaving(true)
    onError(null)
    try {
      const created = await createCustomPyqAdmin(currentUserId, {
        subject,
        chapter,
        year,
        question_text: questionText,
        options: [opt0, opt1, opt2, opt3],
        correct_option: correctOption,
        explanation,
        status: 'published',
      })
      onPyqsChange([created, ...pyqs])
      setQuestionText('')
      setOpt0('')
      setOpt1('')
      setOpt2('')
      setOpt3('')
      setExplanation('')
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to create PYQ.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (item: CustomPyq) => {
    const nextStatus: CustomPyq['status'] =
      item.status === 'published' ? 'draft' : 'published'
    onError(null)
    try {
      await updateCustomPyqStatusAdmin(currentUserId, item.id, nextStatus)
      onPyqsChange(
        pyqs.map((p) => (p.id === item.id ? { ...p, status: nextStatus } : p)),
      )
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update status.')
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this custom PYQ?')) return
    onError(null)
    try {
      await deleteCustomPyqAdmin(currentUserId, id)
      onPyqsChange(pyqs.filter((p) => p.id !== id))
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete PYQ.')
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Add Custom PYQ Form */}
      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-[#19221E]/80"
      >
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-teal-600" />
          <h2 className="text-sm font-bold text-[#111111] dark:text-slate-50">
            Add PYQ to Question Bank
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#52525b] dark:text-slate-400">
              Subject
            </label>
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value as NeetSubject)
                setChapter('')
              }}
              className="w-full rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#52525b] dark:text-slate-400">
              Exam Year
            </label>
            <input
              type="number"
              min={1990}
              max={2035}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#52525b] dark:text-slate-400">
            Chapter
          </label>
          <input
            type="text"
            list="admin-pyq-chapters"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="Select or type chapter name"
            className="w-full rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
          />
          <datalist id="admin-pyq-chapters">
            {chapterSuggestions.map((ch) => (
              <option key={ch} value={ch} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#52525b] dark:text-slate-400">
            Question
          </label>
          <textarea
            rows={3}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Enter NCERT-aligned NEET question..."
            className="w-full rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[opt0, opt1, opt2, opt3].map((val, idx) => {
            const setters = [setOpt0, setOpt1, setOpt2, setOpt3]
            return (
              <input
                key={idx}
                type="text"
                value={val}
                onChange={(e) => setters[idx](e.target.value)}
                placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                className="rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
              />
            )
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#52525b] dark:text-slate-400">
              Correct Option
            </label>
            <select
              value={correctOption}
              onChange={(e) => setCorrectOption(Number(e.target.value))}
              className="w-full rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
            >
              <option value={0}>Option A</option>
              <option value={1}>Option B</option>
              <option value={2}>Option C</option>
              <option value={3}>Option D</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#52525b] dark:text-slate-400">
              Built-in Catalog
            </label>
            <div className="rounded-xl bg-[#f4f5f6] px-3 py-2 text-[11px] font-medium text-[#52525b] dark:bg-slate-800 dark:text-slate-300">
              {CHAPTER_META_INDEX.length} chapters indexed
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#52525b] dark:text-slate-400">
            NCERT Explanation (Optional)
          </label>
          <textarea
            rows={2}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Brief NCERT reference or solution..."
            className="w-full rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#111815] dark:text-slate-100"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white hover:bg-black/85 disabled:opacity-50 dark:bg-teal-600"
        >
          <Plus className="h-3.5 w-3.5" />
          {saving ? 'Publishing...' : 'Publish PYQ'}
        </button>
      </form>

      {/* Custom PYQ List */}
      <div className="space-y-3 rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-[#19221E]/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-teal-600" />
            <h2 className="text-sm font-bold text-[#111111] dark:text-slate-50">
              Published Custom PYQs ({pyqs.length})
            </h2>
          </div>
        </div>

        {pyqs.length === 0 ? (
          <p className="rounded-2xl bg-[#f8f9fa] p-6 text-center text-xs text-[#6b7280] dark:bg-[#111815]/60 dark:text-slate-400">
            No custom PYQs added yet. Use the form on the left to add new questions.
          </p>
        ) : (
          <div className="space-y-2.5">
            {pyqs.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 dark:border-slate-800 dark:bg-[#111815]/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                    {q.subject} Â· {q.chapter} ({q.year})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(q)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        q.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {q.status}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      aria-label="Delete PYQ"
                      className="cursor-pointer rounded-full p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 text-xs font-medium text-[#111111] dark:text-slate-100">
                  {q.question_text}
                </p>
                <p className="mt-1 text-[11px] text-[#6b7280] dark:text-slate-400">
                  Answer: Option {String.fromCharCode(65 + q.correct_option)} (
                  {q.options[q.correct_option]})
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
