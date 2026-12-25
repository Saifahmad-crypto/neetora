import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useThrottle } from '../../hooks/useThrottle'

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false)

  const checkScroll = useThrottle(() => {
    setVisible(window.scrollY > 400)
  }, 150)

  useEffect(() => {
    window.addEventListener('scroll', checkScroll, { passive: true })
    return () => window.removeEventListener('scroll', checkScroll)
  }, [checkScroll])

  if (!visible) return null

  const scrollToTop = () => {
    const startY = window.scrollY
    if (startY <= 0) return

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion) {
      window.scrollTo(0, 0)
      return
    }

    // Long trip: scale duration proportionally with scroll distance (320ms - 850ms)
    const duration = Math.min(850, Math.max(320, Math.round(startY * 0.35)))
    const startTime = performance.now()

    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      window.scrollTo(0, Math.round(startY * (1 - easeInOutCubic(progress))))
      if (progress < 1) {
        window.requestAnimationFrame(step)
      }
    }

    window.requestAnimationFrame(step)
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className="fixed right-5 bottom-20 z-40 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E3E9E5] bg-white text-[#171B1A] shadow-lg transition hover:border-[#087F70] hover:text-[#087F70] lg:bottom-6 dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2] dark:hover:border-[#20A889]"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  )
}
