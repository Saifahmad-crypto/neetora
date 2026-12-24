import { useEffect, useRef, useState } from 'react'

interface NumberOdometerProps {
  value: number
  durationMs?: number
  suffix?: string
}

export function NumberOdometer({
  value,
  durationMs = 360,
  suffix = '',
}: NumberOdometerProps) {
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    const startVal = prevRef.current
    if (startVal === value) return

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setDisplay(value)
      prevRef.current = value
      return
    }

    let raf = 0
    const startTime = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(startVal + (value - startVal) * eased))
      if (progress < 1) {
        raf = requestAnimationFrame(step)
      } else {
        prevRef.current = value
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, durationMs])

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  )
}
