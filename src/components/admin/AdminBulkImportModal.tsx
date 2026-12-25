import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { Download, Loader2, Upload, X } from 'lucide-react'
import { createExamQuestion } from '../../services/examService'
import type { Exam, ExamQuestion } from '../../types/database'
import {
  parseBulkQuestions,
  SAMPLE_BULK_CSV,
} from '../../utils/parseBulkQuestions'
import { showToast } from '../ui/Toast'

interface AdminBulkImportModalProps {
  exam: Exam
  existingQuestions: ExamQuestion[]
  onClose: () => void
  onImported: (created: ExamQuestion[]) => void
  onError: (msg: string | null) => void
}

export function AdminBulkImportModal({
  exam,
  existingQuestions,
  onClose,
  onImported,
  onError,
}: AdminBulkImportModalProps) {
  const [rawText, setRawText] = useState('')
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const parsed = useMemo(() => {
    if (!rawText.trim()) return { valid: [], duplicates: 0, errors: [] }
    return parseBulkQuestions(
      rawText,
      existingQuestions.map((q) => q.question_text),
    )
  }, [rawText, existingQuestions])

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setRawText(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.readAsText(file)
  }

  const downloadSample = () => {
    const blob = new Blob([SAMPLE_BULK_CSV], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'neetora-bulk-questions-template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async () => {
    if (parsed.valid.length === 0) return
    setImporting(true)
    onError(null)
    try {
      const created: ExamQuestion[] = []
      const baseIndex = existingQuestions.length
      for (let i = 0; i < parsed.valid.length; i++) {
        const q = parsed.valid[i]
        const row = await createExamQuestion({
          exam_id: exam.id,
          subject: q.subject,
          question_text: q.question_text,
          image_url: null,
          options: q.options,
          correct_option: q.correct_option,
          marks: q.marks,
          negative_marks: q.negative_marks,
          explanation: q.explanation,
          order_index: baseIndex + i + 1,
        })
        created.push(row)
      }
      showToast(`Imported ${created.length} question(s) into ${exam.title}`)
      onImported(created)
      onClose()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Bulk import failed.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bulk import questions"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D5DFD9] bg-white shadow-2xl dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex items-center justify-between border-b border-[#E3E9E5] px-5 py-4 dark:border-[#344139]">
          <div>
            <h3 className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">
              Bulk Import Questions (CSV / JSON)
            </h3>
            <p className="text-[11px] text-[#626B67] dark:text-[#849188]">
              Target exam: {exam.title} · Automatic duplicate detection enabled
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk import modal"
            className="cursor-pointer rounded-lg p-1 text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3.5 overflow-y-auto p-5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D9F0E8] px-3 py-2 font-semibold text-[#087F70] hover:bg-[#087F70] hover:text-white dark:bg-[#173D33] dark:text-[#20A889]">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload .csv / .json</span>
              <input
                type="file"
                accept=".csv,.json,text/csv,application/json"
                onChange={handleFile}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={downloadSample}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFD9] px-3 py-2 font-semibold text-[#171B1A] hover:bg-[#F1F5F2] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Sample CSV Template</span>
            </button>
          </div>

          <textarea
            rows={7}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste CSV (with header row) or JSON array of questions here…"
            className="w-full rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 font-mono text-[11px] text-[#171B1A] focus:border-[#087F70] focus:outline-none dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          />

          {rawText.trim() && (
            <div className="space-y-2 rounded-xl border border-[#E3E9E5] bg-[#F8FAF8] p-3 dark:border-[#344139] dark:bg-[#111815]">
              <div className="flex flex-wrap gap-2 font-semibold">
                <span className="rounded bg-[#D9F0E8] px-2 py-0.5 text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
                  {parsed.valid.length} ready
                </span>
                <span className="rounded bg-[#F28C28]/15 px-2 py-0.5 text-[#b45309] dark:text-[#F0A34A]">
                  {parsed.duplicates} duplicate(s) skipped
                </span>
                {parsed.errors.length > 0 && (
                  <span className="rounded bg-red-100 px-2 py-0.5 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    {parsed.errors.length} error(s)
                  </span>
                )}
              </div>
              {parsed.errors.length > 0 && (
                <ul className="max-h-24 space-y-0.5 overflow-y-auto text-[11px] text-red-600 dark:text-red-400">
                  {parsed.errors.slice(0, 8).map((err, i) => (
                    <li key={i}>• {err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E3E9E5] px-5 py-3 dark:border-[#344139]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#626B67] hover:bg-[#F1F5F2] dark:text-[#AAB7AE] dark:hover:bg-[#222D27]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={importing || parsed.valid.length === 0}
            onClick={() => void handleImport()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06695C] disabled:opacity-50 dark:bg-[#20A889] dark:text-[#111815]"
          >
            {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {importing
                ? 'Importing…'
                : `Import ${parsed.valid.length} Question${parsed.valid.length === 1 ? '' : 's'}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
