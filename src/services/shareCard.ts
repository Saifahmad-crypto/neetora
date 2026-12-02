export interface ScoreCardPayload {
  title: string
  score: number
  maxScore: number
  accuracyPct: number
  correct: number
  wrong: number
  streakDays: number
}

export async function downloadOrShareScoreCard(
  payload: ScoreCardPayload,
): Promise<'shared' | 'downloaded'> {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 560
  const ctx = canvas.getContext('2d')
  if (!ctx) return 'downloaded'

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 560)
  grad.addColorStop(0, '#0b1324')
  grad.addColorStop(1, '#112536')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1080, 560)

  // Accent glow circle
  ctx.fillStyle = 'rgba(20, 184, 166, 0.16)'
  ctx.beginPath()
  ctx.arc(920, 110, 220, 0, Math.PI * 2)
  ctx.fill()

  // Brand badge
  ctx.fillStyle = '#d9f53b'
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif'
  ctx.fillText('NEETORA · NEET UG PREP', 64, 82)

  // Title
  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 42px system-ui, -apple-system, sans-serif'
  const safeTitle =
    payload.title.length > 36 ? `${payload.title.slice(0, 35)}…` : payload.title
  ctx.fillText(safeTitle, 64, 150)

  // Score Box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.fillRect(64, 195, 952, 210)
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)'
  ctx.lineWidth = 2
  ctx.strokeRect(64, 195, 952, 210)

  ctx.fillStyle = '#2dd4bf'
  ctx.font = 'bold 88px system-ui, -apple-system, sans-serif'
  ctx.fillText(`${payload.score} / ${payload.maxScore}`, 104, 305)

  ctx.fillStyle = '#cbd5e1'
  ctx.font = '600 26px system-ui, -apple-system, sans-serif'
  ctx.fillText(
    `${payload.accuracyPct}% Accuracy  ·  ${payload.correct} Correct  ·  ${payload.wrong} Wrong`,
    104,
    365,
  )

  // Streak & Footer
  ctx.fillStyle = '#fbbf24'
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif'
  ctx.fillText(`🔥 ${payload.streakDays}-Day Study Streak`, 64, 480)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '500 24px system-ui, -apple-system, sans-serif'
  ctx.fillText('Practice free at neetora.vercel.app', 620, 480)

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  )
  if (!blob) return 'downloaded'

  const file = new File([blob], 'neetora-score-card.png', { type: 'image/png' })
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: 'My NEETORA Score Card',
        text: `Scored ${payload.score}/${payload.maxScore} (${payload.accuracyPct}% accuracy) on NEETORA!`,
        files: [file],
      })
      return 'shared'
    } catch {
      // fall through to download
    }
  }

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'neetora-score-card.png'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  return 'downloaded'
}
