/**
 * Wrapper around `fetch` that aborts the request if it exceeds `timeoutMs`
 * and throws a user-friendly Error.
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 18_000,
): Promise<Response> {
  const controller = new AbortController()
  const existingSignal = init.signal

  if (existingSignal) {
    if (existingSignal.aborted) {
      controller.abort()
    } else {
      existingSignal.addEventListener('abort', () => controller.abort(), {
        once: true,
      })
    }
  }

  const timer = globalThis.setTimeout(() => {
    controller.abort()
  }, timeoutMs)

  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.')
    }
    throw err
  } finally {
    globalThis.clearTimeout(timer)
  }
}
