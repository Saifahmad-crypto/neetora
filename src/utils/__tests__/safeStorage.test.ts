import { describe, expect, it, vi } from 'vitest'
import { safeSetItem } from '../safeStorage'

describe('safeSetItem', () => {
  it('stores value when localStorage succeeds', () => {
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { setItem, length: 0, key: () => null, removeItem: vi.fn() })
    expect(safeSetItem('k', 'v')).toBe(true)
    expect(setItem).toHaveBeenCalledWith('k', 'v')
    vi.unstubAllGlobals()
  })
})
