import { useMemo, useState } from 'react'
import { Download, Printer, Share2, Sparkles } from 'lucide-react'
import { escapeHtml } from '../../utils/escapeHtml'
import { showToast } from '../ui/Toast'

interface WeeklyReportCardProps {
  studentName: string
  dailyCounts: Record<string, number>
  completedTasksCount: number
  bestAccuracyPct: number | null
}

function buildReportCanvas(params: {
  name: string
  dateLabel: string
  activities: number
  activeDays: number
  completedTasks: number
  accuracyText: string
}): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 680
  const ctx = canvas.getContext('2d')!

  // Background
  ctx.fillStyle = '#F8FAF8'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Outer card
  ctx.fillStyle = '#FFFFFF'
  ctx.strokeStyle = '#087F70'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.roundRect(40, 40, 880, 600, 36)
  ctx.fill()
  ctx.stroke()

  // Brand tag
  ctx.fillStyle = '#087F70'
  ctx.font = 'bold 20px system-ui, sans-serif'
  ctx.fillText('NEETORA · WEEKLY STUDY REPORT', 92, 114)

  // Name
  ctx.fillStyle = '#171B1A'
  ctx.font = 'bold 46px system-ui, sans-serif'
  ctx.fillText(params.name.slice(0, 28), 92, 178)

  // Date subtitle
  ctx.fillStyle = '#626B67'
  ctx.font = '22px system-ui, sans-serif'
  ctx.fillText(params.dateLabel, 92, 218)

  // Stat boxes (2x2)
  const boxes = [
    { label: '7-DAY ACTIVITIES', value: String(params.activities), color: '#087F70' },
    { label: 'ACTIVE DAYS', value: `${params.activeDays} / 7`, color: '#171B1A' },
    { label: 'TASKS COMPLETED', value: String(params.completedTasks), color: '#087F70' },
    { label: 'PRACTICE ACCURACY', value: params.accuracyText, color: '#F28C28' },
  ]
  boxes.forEach((box, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const x = 92 + col * 400
    const y = 268 + row * 145
    ctx.fillStyle = '#F1F5F2'
    ctx.beginPath()
    ctx.roundRect(x, y, 376, 122, 22)
    ctx.fill()

    ctx.fillStyle = '#626B67'
    ctx.font = 'bold 16px system-ui, sans-serif'
    ctx.fillText(box.label, x + 28, y + 42)

    ctx.fillStyle = box.color
    ctx.font = 'bold 44px system-ui, sans-serif'
    ctx.fillText(box.value, x + 28, y + 94)
  })

  // Footer
  ctx.fillStyle = '#626B67'
  ctx.font = '18px system-ui, sans-serif'
  ctx.fillText('Keep showing up every day · neetora.vercel.app', 92, 594)

  return canvas
}

export function WeeklyReportCard({
  studentName,
  dailyCounts,
  completedTasksCount,
  bestAccuracyPct,
}: WeeklyReportCardProps) {
  const [busy, setBusy] = useState(false)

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

  const accuracyText = bestAccuracyPct !== null ? `${bestAccuracyPct}%` : '—'
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const handleShareOrDownload = async () => {
    setBusy(true)
    try {
      const canvas = buildReportCanvas({
        name: studentName || 'NEET Aspirant',
        dateLabel,
        activities: stats.activities,
        activeDays: stats.activeDays,
        completedTasks: completedTasksCount,
        accuracyText,
      })
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      )
      if (!blob) throw new Error('Could not generate card image')
      const file = new File([blob], 'neetora-weekly-report.png', { type: 'image/png' })

      if (
        typeof navigator !== 'undefined' &&
        navigator.share &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({
          title: 'My NEETORA Weekly Study Report',
          text: `${stats.activities} activities & ${stats.activeDays}/7 active days this week on NEETORA!`,
          files: [file],
        })
        return
      }

      // Direct download fallback (works everywhere, no popup blocker)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'neetora-weekly-report.png'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      showToast('Weekly report card downloaded!')
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        showToast('Could not share report card', 'error')
      }
    } finally {
      setBusy(false)
    }
  }

  // Popup-blocker-safe PDF / Print using a hidden iframe
  const handlePrintPdf = () => {
    const safeName = escapeHtml(studentName || 'NEET Aspirant')
    const html = `<!doctype html>
<html><head><title>NEETORA Weekly Report — ${safeName}</title>
<style>
  body{font-family:system-ui,sans-serif;background:#F8FAF8;padding:32px;color:#171B1A;margin:0}
  .card{max-width:520px;margin:0 auto;background:#fff;border:2px solid #087F70;border-radius:18px;padding:28px}
  .brand{color:#087F70;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
  h1{margin:8px 0 4px;font-size:24px}.sub{font-size:12px;color:#626B67;margin-bottom:20px}
  .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
  .box{background:#F1F5F2;border-radius:12px;padding:14px}
  .lbl{font-size:10px;text-transform:uppercase;color:#626B67;font-weight:700}
  .val{font-size:22px;font-weight:800;color:#087F70;margin-top:4px}
  .foot{margin-top:20px;font-size:11px;color:#626B67;text-align:center}
</style></head>
<body><div class="card">
  <div class="brand">NEETORA · Weekly Study Report</div>
  <h1>${safeName}</h1>
  <div class="sub">Generated ${escapeHtml(dateLabel)}</div>
  <div class="grid">
    <div class="box"><div class="lbl">7-Day Activities</div><div class="val">${stats.activities}</div></div>
    <div class="box"><div class="lbl">Active Days</div><div class="val">${stats.activeDays} / 7</div></div>
    <div class="box"><div class="lbl">Tasks Completed</div><div class="val">${completedTasksCount}</div></div>
    <div class="box"><div class="lbl">Practice Accuracy</div><div class="val">${escapeHtml(accuracyText)}</div></div>
  </div>
  <div class="foot">Keep showing up every day · neetora.vercel.app</div>
</div></body></html>`

    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    document.body.appendChild(iframe)

    const doc = iframe.contentDocument || iframe.contentWindow?.document
    if (!doc) {
      iframe.remove()
      showToast('Print preview unavailable on this device — use Share / Save Image instead', 'info')
      return
    }
    doc.open()
    doc.write(html)
    doc.close()

    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus()
        iframe.contentWindow?.print()
      } finally {
        window.setTimeout(() => iframe.remove(), 1500)
      }
    }, 150)
  }

  return (
    <div className="rounded-2xl border border-[#D5DFD9] bg-white p-4 dark:border-[#344139] dark:bg-[#19221E]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <h4 className="text-xs font-bold text-[#171B1A] dark:text-[#F1F5F2]">
            Weekly Study Report Card
          </h4>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleShareOrDownload()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#087F70] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#06695C] disabled:opacity-60 dark:bg-[#20A889] dark:text-[#111815]"
          >
            {typeof navigator !== 'undefined' && 'share' in navigator ? (
              <Share2 className="h-3 w-3" />
            ) : (
              <Download className="h-3 w-3" />
            )}
            <span>{busy ? 'Creating…' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D5DFD9] px-2 py-1 text-[11px] font-semibold text-[#171B1A] hover:bg-[#F1F5F2] dark:border-[#344139] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
          >
            <Printer className="h-3 w-3" />
            <span>PDF</span>
          </button>
        </div>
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
            {accuracyText}
          </p>
          <p className="text-[10px] text-[#626B67] dark:text-[#849188]">Accuracy</p>
        </div>
      </div>
    </div>
  )
}
