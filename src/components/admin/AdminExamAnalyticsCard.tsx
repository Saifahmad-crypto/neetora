import { useMemo } from 'react'
import { BarChart3, Clock, Users } from 'lucide-react'
import type { AdminAttemptRow } from '../../services/examService'
import type { Exam, ExamQuestion, NeetSubject } from '../../types/database'

interface AdminExamAnalyticsCardProps {
  exam: Exam
  questions: ExamQuestion[]
  attempts: AdminAttemptRow[]
}

export function AdminExamAnalyticsCard({
  exam,
  questions,
  attempts,
}: AdminExamAnalyticsCardProps) {
  const examAttempts = useMemo(
    () => attempts.filter((a) => a.exam_id === exam.id),
    [attempts, exam.id],
  )

  const scores = useMemo(
    () =>
      examAttempts
        .map((a) => a.verified_score ?? a.raw_score)
        .filter((s): s is number => typeof s === 'number'),
    [examAttempts],
  )

  const avgScore = scores.length
    ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length)
    : null
  const highScore = scores.length ? Math.max(...scores) : null
  const lowScore = scores.length ? Math.min(...scores) : null

  const avgTimeMins = useMemo(() => {
    const valid = examAttempts
      .filter((a) => a.submitted_at)
      .map((a) => Math.max(0, exam.duration_minutes * 60 - (a.time_remaining_seconds ?? 0)))
    if (valid.length === 0) return null
    return Math.round(valid.reduce((s, x) => s + x, 0) / valid.length / 60)
  }, [examAttempts, exam.duration_minutes])

  const subjectCounts = useMemo(() => {
    const subjects: NeetSubject[] = ['Biology', 'Chemistry', 'Physics']
    return subjects.map((subject) => ({
      subject,
      count: questions.filter((q) => q.subject === subject).length,
    }))
  }, [questions])

  const questionAccuracy = useMemo(() => {
    if (questions.length === 0 || examAttempts.length === 0) return []
    return questions.map((q, idx) => {
      let correct = 0
      let wrong = 0
      let skipped = 0
      for (const a of examAttempts) {
        const picked = a.answers?.[q.id]
        if (picked === undefined || picked === null) {
          skipped += 1
        } else if (picked === q.correct_option) {
          correct += 1
        } else {
          wrong += 1
        }
      }
      const answered = correct + wrong
      const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : null
      return { id: q.id, num: idx + 1, subject: q.subject, correct, wrong, skipped, accuracy }
    })
  }, [questions, examAttempts])

  return (
    <section className="space-y-4 rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          <BarChart3 className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
          <span>Test Analytics — {exam.title}</span>
        </h4>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#D9F0E8] px-2.5 py-0.5 text-[11px] font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
          <Users className="h-3 w-3" /> {examAttempts.length} attempt(s)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-[#F8FAF8] p-3 dark:bg-[#111815]">
          <span className="text-[11px] text-[#626B67] dark:text-[#849188]">Avg Score</span>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">
            {avgScore !== null ? avgScore : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-[#F8FAF8] p-3 dark:bg-[#111815]">
          <span className="text-[11px] text-[#626B67] dark:text-[#849188]">Highest</span>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#171B1A] dark:text-[#F1F5F2]">
            {highScore !== null ? highScore : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-[#F8FAF8] p-3 dark:bg-[#111815]">
          <span className="text-[11px] text-[#626B67] dark:text-[#849188]">Lowest</span>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#F28C28]">
            {lowScore !== null ? lowScore : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-[#F8FAF8] p-3 dark:bg-[#111815]">
          <span className="flex items-center gap-1 text-[11px] text-[#626B67] dark:text-[#849188]">
            <Clock className="h-3 w-3" /> Avg Time
          </span>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#171B1A] dark:text-[#F1F5F2]">
            {avgTimeMins !== null ? `${avgTimeMins}m` : '—'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-[11px]">
        {subjectCounts.map((sc) => (
          <span
            key={sc.subject}
            className="rounded-lg border border-[#E3E9E5] bg-[#F8FAF8] px-2.5 py-1 font-semibold text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          >
            {sc.subject}: {sc.count} Qs
          </span>
        ))}
      </div>

      {questionAccuracy.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E3E9E5] text-[11px] text-[#626B67] dark:border-[#344139] dark:text-[#849188]">
                <th className="py-1.5 pr-3">Q#</th>
                <th className="py-1.5 pr-3">Subject</th>
                <th className="py-1.5 pr-3">Correct</th>
                <th className="py-1.5 pr-3">Wrong</th>
                <th className="py-1.5 pr-3">Skipped</th>
                <th className="py-1.5">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E9E5] dark:divide-[#2A3630]">
              {questionAccuracy.slice(0, 20).map((row) => (
                <tr key={row.id}>
                  <td className="py-1.5 pr-3 font-semibold">Q{row.num}</td>
                  <td className="py-1.5 pr-3">{row.subject}</td>
                  <td className="py-1.5 pr-3 text-[#087F70] dark:text-[#20A889]">{row.correct}</td>
                  <td className="py-1.5 pr-3 text-red-600 dark:text-red-400">{row.wrong}</td>
                  <td className="py-1.5 pr-3 text-[#626B67] dark:text-[#849188]">{row.skipped}</td>
                  <td className="py-1.5 font-bold tabular-nums">
                    {row.accuracy !== null ? `${row.accuracy}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
