import { motion, useReducedMotion } from 'framer-motion'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

interface DepthCarouselProps<T> {
  items: T[]
  getKey: (item: T) => string
  renderItem: (item: T, isActive: boolean) => ReactNode
  ariaLabel?: string
  className?: string
}

export function DepthCarousel<T>({
  items,
  getKey,
  renderItem,
  ariaLabel = 'Carousel',
  className = '',
}: DepthCarouselProps<T>) {
  const prefersReducedMotion = useReducedMotion()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const updateActive = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const children = Array.from(el.children) as HTMLElement[]
    if (children.length === 0) return

    const containerCenter = el.scrollLeft + el.clientWidth / 2
    let closestIdx = 0
    let minDistance = Number.POSITIVE_INFINITY

    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2
      const distance = Math.abs(containerCenter - childCenter)
      if (distance < minDistance) {
        minDistance = distance
        closestIdx = idx
      }
    })

    setActiveIndex(closestIdx)
  }, [])

  useEffect(() => {
    updateActive()
  }, [items.length, updateActive])

  return (
    <div className={className}>
      <div
        ref={scrollRef}
        role="region"
        aria-label={ariaLabel}
        onScroll={() => {
          window.requestAnimationFrame(updateActive)
        }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIndex
          const distance = Math.abs(idx - activeIndex)
          const targetScale = prefersReducedMotion
            ? 1
            : isActive
              ? 1
              : distance === 1
                ? 0.94
                : 0.9
          const targetOpacity = prefersReducedMotion
            ? 1
            : isActive
              ? 1
              : 0.78

          return (
            <motion.div
              key={getKey(item)}
              animate={{
                scale: targetScale,
                opacity: targetOpacity,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              style={{ zIndex: isActive ? 2 : 1 }}
              className="w-[82%] shrink-0 snap-center"
            >
              {renderItem(item, isActive)}
            </motion.div>
          )
        })}
      </div>

      {items.length > 1 && (
        <div
          className="mt-2 flex items-center justify-center gap-1.5"
          aria-hidden="true"
        >
          {items.map((item, idx) => (
            <span
              key={getKey(item)}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === activeIndex
                  ? 'w-4 bg-[#087F70] dark:bg-emerald-400'
                  : 'w-1.5 bg-[#D1DBD6] dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
