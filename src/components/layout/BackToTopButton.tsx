import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useThrottle } from '../../hooks/useThrottle'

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

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed right-5 bottom-20 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition hover:bg-slate-100 lg:bottom-6 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  )
}
