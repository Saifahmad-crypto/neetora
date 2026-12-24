import { useEffect, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export function TextDecode({ text }: { text: string }) {
  const [output, setOutput] = useState(text)

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setOutput(text)
      return
    }

    let frame = 0
    const totalFrames = Math.min(18, text.length + 4)
    const id = window.setInterval(() => {
      frame += 1
      const revealCount = Math.floor((frame / totalFrames) * text.length)
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || idx < revealCount) return ch
          return GLYPHS[(idx + frame) % GLYPHS.length]
        })
        .join('')
      setOutput(next)
      if (frame >= totalFrames) {
        setOutput(text)
        window.clearInterval(id)
      }
    }, 24)

    return () => window.clearInterval(id)
  }, [text])

  return <span>{output}</span>
}
