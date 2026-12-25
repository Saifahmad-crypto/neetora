import { useMemo, useState } from 'react'
import { AlertTriangle, BarChart3, Download, Printer } from 'lucide-react'
import type { AdminAttemptRow } from '../../services/examService'
import type { Exam, StudentProfile } from '../../types/database'

interface AdminAnalyticsPanelProps {
  users: StudentProfile[]
  exams: Exam[]
  attempts: AdminAttemptRow[]
}

export function AdminAnalyticsPanel({
  users,
  exams,
  attempts,
}: AdminAnalyticsPanelProps) {
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const filteredAttempts = useMemo(() => {
    const fromTs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null
    const toTs = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : null
    return attempts.filter((a) => {
      const ts = new Date(a.started_at).getTime()
      if (fromTs && ts < fromTs) return false
      if (toTs && ts > toTs) return false
      return true
    })
  }, [attempts, dateFrom, dateTo])

  const examStats = useMemo(() => {
    return exams.map((exam) => {
      const ea = filteredAttempts.filter((a) => a.exam_id === exam.id)
      const scores = ea.map((a) => a.verified_score ?? a.raw_score ?? 0)
      const avg = scores.length
        ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length)
        : 0
      const high = scores.length ? Math.max(...scores) : 0
      return { exam, count: ea.length, avg, high }
    })
  }, [exams, filteredAttempts])

  const attentionStudents = useMemo(() => {
    return users
      .filter((u) => u.role === 'student')
      .map((u) => {
        const ua = filteredAttempts.filter((a) => a.user_id === u.id)
        const scores = ua.map((a) => a.verified_score ?? a.raw_score ?? 0)
        const avg = scores.length
          ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length)
          : null
        return { user: u, attempts: ua.length, avg }
      })
      .filter((r) => r.attempts === 0 || (r.avg !== null && r.avg < 40))
      .slice(0, 12)
  }, [users, filteredAttempts])

  const exportCsv = () => {
    const header = 'Attempt ID,User ID,Exam,Raw Score,Verified Score,Status,Date'
    const rows = filteredAttempts.map((a) =>
      [
        a.id,
        a.user_id,
        `"${(a.exams?.title ?? a.exam_id).replace(/"/g, '""')}"`,
        a.raw_score ?? 0,
        a.verified_score ?? '',
        a.status,
        new Date(a.started_at).toISOString().slice(0, 10),
      ].join(','),
    )
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'neetora-admin-report.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            Date Filter:
          </span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Filter from date"
            className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-xs dark:border-[#344139] dark:bg-[#111815]"
          />
          <span className="text-[#434D48] dark:text-[#AAB7AE]">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="Filter to date"
            className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-xs dark:border-[#344139] dark:bg-[#111815]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#087F70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFD9] bg-white px-3.5 py-2 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#222D27] dark:text-[#F1F5F2]"
          >
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          <BarChart3 className="h-4 w-4 text-[#087F70] dark:text-[#20A889]" />
          <span>Test Performance Summary</span>
        </h2>
        {examStats.length === 0 ? (
          <p className="mt-3 text-xs text-[#434D48] dark:text-[#AAB7AE]">
            No exams created yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D5DFD9] text-[11px] font-semibold uppercase tracking-wide text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]">
                  <th className="py-2 pr-3">Exam</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3 text-right">Attempts</th>
                  <th className="py-2 pr-3 text-right">Avg Score</th>
                  <th className="py-2 text-right">Highest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5DFD9] dark:divide-[#344139]">
                {examStats.map(({ exam, count, avg, high }) => (
                  <tr key={exam.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                      {exam.title}
                    </td>
                    <td className="py-2.5 pr-3 capitalize text-[#434D48] dark:text-[#AAB7AE]">
                      {exam.status}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{count}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums text-[#087F70] dark:text-[#20A889]">
                      {avg} / {exam.total_marks}
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-[#171B1A] dark:text-[#F1F5F2]">
                      {high}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#D5DFD9] bg-white p-5 dark:border-[#344139] dark:bg-[#19221E]">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#171B1A] dark:text-[#F1F5F2]">
          <AlertTriangle className="h-4 w-4 text-[#F28C28]" />
          <span>Students Requiring Attention ({attentionStudents.length})</span>
        </h2>
        <p className="mt-0.5 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
          Registered students with zero test attempts or average score below 40 in selected range.
        </p>
        {attentionStudents.length === 0 ? (
          <p className="mt-3 text-xs text-[#434D48] dark:text-[#AAB7AE]">
            All active students are on track right now.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#D5DFD9] text-xs dark:divide-[#344139]">
            {attentionStudents.map(({ user: u, attempts: count, avg }) => (
              <li key={u.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    {u.full_name}
                  </p>
                  <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                    NEET {u.neet_attempt_year} · {u.preparation_mode}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-[#F28C28]/15 px-2 py-0.5 font-semibold text-[#b45309] dark:text-[#F0A34A]">
                  {count === 0 ? 'No attempts yet' : `Avg ${avg}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
