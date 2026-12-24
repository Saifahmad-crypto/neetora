import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchWithTimeout } from '../fetchWithTimeout'

describe('fetchWithTimeout', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('resolves when fetch completes before timeout', async () => {
    const mockRes = new Response(JSON.stringify({ ok: true }), { status: 200 })
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(mockRes)

    const res = await fetchWithTimeout('/api/test', {}, 5000)
    expect(res.status).toBe(200)
  })

  it('throws a friendly timeout error when request exceeds timeoutMs', async () => {
    vi.useFakeTimers()
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'))
          })
        }),
    )

    const promise = fetchWithTimeout('/api/slow', {}, 100)
    const assertion = expect(promise).rejects.toThrow(/timed out/i)
    await vi.advanceTimersByTimeAsync(120)
    await assertion
  })
})
