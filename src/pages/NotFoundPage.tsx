import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Home, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [pupil, setPupil] = useState({ x: 0, y: 0 })
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  )

  const toggleTheme = () => {
    const next = !isDark
    setIsDark(next)
    document.documentElement.classList.toggle('dark', next)
  }

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const rect = cardRef.current?.getBoundingClientRect()
      if (!rect) return
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height * 0.36
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const angle = Math.atan2(dy, dx)
      const dist = Math.min(4.5, Math.hypot(dx, dy) / 36)
      setPupil({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist })
    }
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F2EE] p-5 transition-colors dark:bg-[#111614]">
      <div
        ref={cardRef}
        className="w-full max-w-md rounded-[32px] bg-[#F3F2EE] px-8 py-12 text-center shadow-[18px_18px_36px_#d8d6cf,-18px_-18px_36px_#ffffff] dark:bg-[#171E1B] dark:shadow-[18px_18px_36px_#0b0e0d,-18px_-18px_36px_#232e29]"
      >
        {/* Top window dots */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E2DFD7] shadow-inner dark:bg-[#26302B]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E2DFD7] shadow-inner dark:bg-[#26302B]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E2DFD7] shadow-inner dark:bg-[#26302B]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#ECEAE4] px-3 py-1 text-[10px] font-medium text-slate-500 shadow-[inset_2px_2px_5px_#d5d3cc,inset_-2px_-2px_5px_#ffffff] dark:bg-[#121815] dark:text-slate-400 dark:shadow-none">
              neetoraa / 404
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#ECEAE4] text-slate-600 shadow-[3px_3px_6px_#d5d3cc,-3px_-3px_6px_#ffffff] transition active:shadow-[inset_2px_2px_4px_#d5d3cc,inset_-2px_-2px_4px_#ffffff] dark:bg-[#1D2521] dark:text-amber-300 dark:shadow-[3px_3px_6px_#080b0a,-3px_-3px_6px_#2c3832]"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Extruded 4 0 4 with draggable googly-eye 0 */}
        <div className="flex select-none items-center justify-center gap-3 py-2">
          <span className="text-7xl font-black tracking-tight text-[#EAE8E2] [text-shadow:7px_7px_14px_#c5c3bc,-7px_-7px_14px_#ffffff] sm:text-8xl dark:text-[#212A26] dark:[text-shadow:7px_7px_14px_#080b0a,-7px_-7px_14px_#2c3832]">
            4
          </span>

          <motion.div
            drag
            dragSnapToOrigin
            dragElastic={0.45}
            whileHover={{ scale: 1.04 }}
            whileDrag={{ scale: 1.08, cursor: 'grabbing' }}
            className="relative flex h-24 w-20 cursor-grab items-center justify-center rounded-full bg-[#ECEAE4] shadow-[12px_12px_24px_#c5c3bc,-12px_-12px_24px_#ffffff] sm:h-28 sm:w-24 dark:bg-[#212A26] dark:shadow-[12px_12px_24px_#080b0a,-12px_-12px_24px_#2c3832]"
            title="Drag me!"
          >
            <div className="flex h-12 w-10 items-center justify-center gap-1 rounded-full bg-[#E0DDD6] shadow-[inset_5px_5px_10px_#bfbdb6,inset_-5px_-5px_10px_#ffffff] sm:h-14 sm:w-12 dark:bg-[#121815] dark:shadow-[inset_5px_5px_10px_#080b0a,inset_-5px_-5px_10px_#28342e]">
              {[0, 1].map((eye) => (
                <div
                  key={eye}
                  className="relative flex h-4 w-4 items-center justify-center rounded-full bg-white shadow-sm"
                >
                  <div
                    className="h-2 w-2 rounded-full bg-slate-950 transition-transform duration-75"
                    style={{ transform: `translate(${pupil.x}px, ${pupil.y}px)` }}
                  />
                </div>
              ))}
            </div>
          </motion.div>

          <span className="text-7xl font-black tracking-tight text-[#EAE8E2] [text-shadow:7px_7px_14px_#c5c3bc,-7px_-7px_14px_#ffffff] sm:text-8xl dark:text-[#212A26] dark:[text-shadow:7px_7px_14px_#080b0a,-7px_-7px_14px_#2c3832]">
            4
          </span>
        </div>

        <h1 className="mt-6 text-xl font-bold text-slate-950 dark:text-white">
          Lost in the soft void
        </h1>
        <p className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          The page you&apos;re looking for drifted away. (Try dragging the 0!)
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/overview"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#ECEAE4] px-6 py-3 text-xs font-semibold text-slate-900 shadow-[7px_7px_15px_#c5c3bc,-7px_-7px_15px_#ffffff] transition active:shadow-[inset_4px_4px_8px_#c5c3bc,inset_-4px_-4px_8px_#ffffff] dark:bg-[#212A26] dark:text-white dark:shadow-[7px_7px_15px_#080b0a,-7px_-7px_15px_#2c3832]"
          >
            <Home className="h-3.5 w-3.5 text-[#087F70]" />
            <span>Take me home</span>
          </Link>
          <Link
            to="/3d-lab"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#ECEAE4] px-5 py-3 text-xs font-semibold text-slate-700 shadow-[7px_7px_15px_#c5c3bc,-7px_-7px_15px_#ffffff] transition active:shadow-[inset_4px_4px_8px_#c5c3bc,inset_-4px_-4px_8px_#ffffff] dark:bg-[#212A26] dark:text-slate-200 dark:shadow-[7px_7px_15px_#080b0a,-7px_-7px_15px_#2c3832]"
          >
            <span>Explore 3D Lab</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
