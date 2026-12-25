import { useMemo } from 'react'
import { Printer, Sparkles } from 'lucide-react'
import { escapeHtml } from '../../utils/escapeHtml'
import { showToast } from '../ui/Toast'

interface WeeklyReportCardProps {
  studentName: string
  dailyCounts: Record<string, number>
  completedTasksCount: number
  bestAccuracyPct: number | null
}

export function WeeklyReportCard({
  studentName,
  dailyCounts,
  completedTasksCount,
  bestAccuracyPct,
}: WeeklyReportCardProps) {
  const stats = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    let activities = 0
    let activeDays = 0
    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getTime() - i * 86400000)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const key = `${y}-${m}-${day}`
      const c = dailyCounts[key] ?? 0
      if (c > 0) {
        activities += c
        activeDays += 1
      }
    }
    return { activities, activeDays }
  }, [dailyCounts])

  const handlePrint = () => {
    const w = window.open('', '_blank', 'width=640,height=640')
    if (!w) {
      showToast('Please allow pop-ups to print your Weekly Report Card', 'info')
      return
    }
    const safeName = escapeHtml(studentName || 'NEET Aspirant')
    const accText = bestAccuracyPct !== null ? `${bestAccuracyPct}%` : '—'
    w.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>NEETORA Weekly Study Card — ${safeName}</title>
          <style>
            body { font-family: system-ui, sans-serif; background: #F8FAF8; padding: 32px; color: #171B1A; }
            .card { max-width: 480px; margin: 0 auto; background: #FFFFFF; border: 2px solid #087F70; border-radius: 20px; padding: 28px; }
            .brand { color: #087F70; font-size: 12px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; }
            h1 { margin: 8px 0 4px; font-size: 24px; }
            .sub { font-size: 12px; color: #626B67; margin-bottom: 20px; }
            .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
            .box { background: #F1F5F2; border-radius: 12px; padding: 14px; }
            .lbl { font-size: 10px; text-transform: uppercase; color: #626B67; font-weight: 700; }
            .val { font-size: 22px; font-weight: 800; color: #087F70; margin-top: 4px; }
            .foot { margin-top: 20px; font-size: 11px; color: #626B67; text-align: center; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="brand">NEETORA · Weekly Study Report</div>
            <h1>${safeName}</h1>
            <div class="sub">Generated ${escapeHtml(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }))}</div>
            <div class="grid">
              <div class="box"><div class="lbl">7-Day Activities</div><div class="val">${stats.activities}</div></div>
              <div class="box"><div class="lbl">Active Days</div><div class="val">${stats.activeDays} / 7</div></div>
              <div class="box"><div class="lbl">Tasks Completed</div><div class="val">${completedTasksCount}</div></div>
              <div class="box"><div class="lbl">Practice Accuracy</div><div class="val">${escapeHtml(accText)}</div></div>
            </div>
            <div class="foot">Keep showing up every day · neetora.vercel.app</div>
          </div>
        </body>
      </html>
    `)
    w.document.close()
    w.focus()
    w.print()
  }

  return (
    <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <h4 className="text-xs font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            Weekly Study Report Card
          </h4>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          <Printer className="h-3 w-3" />
          <span>Share / PDF</span>
        </button>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-xl bg-[#F8FAF8] p-2 dark:bg-[#111815]">
          <p className="text-base font-bold tabular-nums text-[#087F70] dark:text-[#20A889]">
            {stats.activities}
          </p>
          <p className="text-[10px] text-[#626B67] dark:text-[#849188]">7d Activity</p>
        </div>
        <div className="rounded-xl bg-[#F8FAF8] p-2 dark:bg-[#111815]">
          <p className="text-base font-bold tabular-nums text-[#171B1A] dark:text-[#F1F5F2]">
            {stats.activeDays}/7
          </p>
          <p className="text-[10px] text-[#626B67] dark:text-[#849188]">Active Days</p>
        </div>
        <div className="rounded-xl bg-[#F8FAF8] p-2 dark:bg-[#111815]">
          <p className="text-base font-bold tabular-nums text-[#F28C28]">
            {bestAccuracyPct !== null ? `${bestAccuracyPct}%` : '—'}
          </p>
          <p className="text-[10px] text-[#626B67] dark:text-[#849188]">Accuracy</p>
        </div>
      </div>
    </div>
  )
}
