/**
 * Safe localStorage wrapper with QuotaExceededError guard.
 * Automatically clears non-essential temp caches if storage is full.
 */
export function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22)
    ) {
      // Clear temporary/non-essential keys
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i)
        if (k && (k.startsWith('temp_') || k.startsWith('cache_'))) {
          localStorage.removeItem(k)
        }
      }
      try {
        localStorage.setItem(key, value)
        return true
      } catch {
        return false
      }
    }
    return false
  }
}
