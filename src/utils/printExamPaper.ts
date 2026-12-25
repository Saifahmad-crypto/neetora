import type { Exam, ExamQuestion } from '../types/database'
import { escapeHtml } from './escapeHtml'

function printViaIframe(html: string): void {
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

export function printExamDocument(
  exam: Exam,
  questions: ExamQuestion[],
  mode: 'paper' | 'key',
): void {
  const safeTitle = escapeHtml(exam.title)
  const safeDesc = escapeHtml(exam.description)
  const heading = mode === 'paper' ? 'Question Paper' : 'Answer Key & Explanations'

  const body =
    mode === 'paper'
      ? questions
          .map((q, i) => {
            const opts = q.options
              .map(
                (o, idx) =>
                  `<div><strong>(${String.fromCharCode(65 + idx)})</strong> ${escapeHtml(o)}</div>`,
              )
              .join('')
            return `<div class="q">
              <div class="qt"><strong>Q${i + 1}.</strong> <span class="sub">[${escapeHtml(q.subject)} · +${q.marks}/-${q.negative_marks}]</span> ${escapeHtml(q.question_text)}</div>
              <div class="opts">${opts}</div>
            </div>`
          })
          .join('')
      : `<table><thead><tr><th>Q#</th><th>Subject</th><th>Answer</th><th>Marks</th><th>Explanation</th></tr></thead><tbody>${questions
          .map(
            (q, i) =>
              `<tr><td>Q${i + 1}</td><td>${escapeHtml(q.subject)}</td><td><strong>${String.fromCharCode(65 + q.correct_option)}</strong></td><td>+${q.marks}/-${q.negative_marks}</td><td>${escapeHtml(q.explanation ?? '—')}</td></tr>`,
          )
          .join('')}</tbody></table>`

  const html = `<!doctype html>
<html><head><title>${safeTitle} — ${heading}</title>
<style>
  body{font-family:system-ui,sans-serif;color:#171B1A;padding:28px;line-height:1.45;font-size:12px}
  h1{margin:0;color:#087F70;font-size:20px}
  .meta{color:#626B67;margin:4px 0 18px;font-size:11px;border-bottom:1px solid #D5DFD9;padding-bottom:10px}
  .q{margin-bottom:14px;page-break-inside:avoid}
  .sub{color:#087F70;font-size:10px;font-weight:700}
  .opts{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;margin-top:6px;padding-left:18px}
  table{width:100%;border-collapse:collapse;font-size:11px}
  th,td{border-bottom:1px solid #E3E9E5;padding:7px 6px;text-align:left;vertical-align:top}
  th{background:#F8FAF8;font-weight:700}
</style></head>
<body>
  <h1>${safeTitle} — ${heading}</h1>
  <div class="meta">NEETORA · ${exam.duration_minutes} mins · ${exam.total_marks} marks${safeDesc ? ` · ${safeDesc}` : ''}</div>
  ${questions.length === 0 ? '<p>No questions added yet.</p>' : body}
</body></html>`

  printViaIframe(html)
}
