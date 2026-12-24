import { useCallback, useEffect, useRef } from 'react'

/**
 * Returns a throttled callback that invokes `fn` at most once per `limitMs`,
 * with a trailing call if invoked during the cooldown window.
 */
export function useThrottle<Args extends unknown[]>(
  fn: (...args: Args) => void,
  limitMs = 150,
): (...args: Args) => void {
  const fnRef = useRef(fn)
  fnRef.current = fn

  const lastRunRef = useRef(0)
  const trailingRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (trailingRef.current !== null) {
        window.clearTimeout(trailingRef.current)
      }
    }
  }, [])

  return useCallback(
    (...args: Args) => {
      const now = Date.now()
      const elapsed = now - lastRunRef.current

      if (elapsed >= limitMs) {
        lastRunRef.current = now
        fnRef.current(...args)
        return
      }

      if (trailingRef.current !== null) {
        window.clearTimeout(trailingRef.current)
      }

      trailingRef.current = window.setTimeout(() => {
        lastRunRef.current = Date.now()
        trailingRef.current = null
        fnRef.current(...args)
      }, limitMs - elapsed)
    },
    [limitMs],
  )
}
