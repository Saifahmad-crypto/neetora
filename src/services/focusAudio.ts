/**
 * Persistent background Focus Sound singleton.
 * - Survives React route navigation (lives outside component state).
 * - Uses a looping in-memory brown-noise WAV via HTMLAudioElement + Media Session API
 *   so mobile browsers keep audio playing when switching apps or locking the screen.
 */

let audioEl: HTMLAudioElement | null = null
let objectUrl: string | null = null
let isPlaying = false
const listeners = new Set<(playing: boolean) => void>()

function emit() {
  for (const fn of listeners) fn(isPlaying)
}

function buildBrownNoiseWavUrl(durationSeconds = 8, sampleRate = 22050): string {
  const numSamples = durationSeconds * sampleRate
  const dataSize = numSamples * 2 // 16-bit mono PCM
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
  }

  // RIFF/WAV header
  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true) // PCM chunk size
  view.setUint16(20, 1, true) // PCM format
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true) // byte rate
  view.setUint16(32, 2, true) // block align
  view.setUint16(34, 16, true) // bits per sample
  writeStr(36, 'data')
  view.setUint32(40, dataSize, true)

  // Generate warm brown noise with short crossfade at edges for seamless looping
  const samples = new Float32Array(numSamples)
  let lastOut = 0
  for (let i = 0; i < numSamples; i++) {
    const white = Math.random() * 2 - 1
    lastOut = (lastOut + 0.02 * white) / 1.02
    samples[i] = lastOut
  }

  // Normalize gently so volume is soft & comfortable
  let maxAbs = 0
  for (let i = 0; i < numSamples; i++) {
    const a = Math.abs(samples[i])
    if (a > maxAbs) maxAbs = a
  }
  const scale = maxAbs > 0 ? 0.35 / maxAbs : 0

  const fadeLen = Math.min(2048, Math.floor(numSamples / 10))
  for (let i = 0; i < numSamples; i++) {
    let s = samples[i] * scale
    if (i < fadeLen) {
      const t = i / fadeLen
      s = s * t + samples[numSamples - fadeLen + i] * scale * (1 - t)
    }
    const clamped = Math.max(-1, Math.min(1, s))
    view.setInt16(44 + i * 2, clamped * 0x7fff, true)
  }

  const blob = new Blob([buffer], { type: 'audio/wav' })
  return URL.createObjectURL(blob)
}

function ensureAudioElement(): HTMLAudioElement {
  if (audioEl) return audioEl
  objectUrl = buildBrownNoiseWavUrl(8, 22050)
  const el = new Audio(objectUrl)
  el.loop = true
  el.preload = 'auto'
  el.volume = 0.65

  el.addEventListener('play', () => {
    isPlaying = true
    emit()
  })
  el.addEventListener('pause', () => {
    isPlaying = false
    emit()
  })

  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'Focus Sound (Brown Noise)',
        artist: 'NEETORA',
        album: 'Deep Study Mode',
      })
      navigator.mediaSession.setActionHandler('play', () => {
        void startFocusAudio()
      })
      navigator.mediaSession.setActionHandler('pause', () => {
        stopFocusAudio()
      })
    } catch {
      // Ignore unsupported MediaSession implementations
    }
  }

  audioEl = el
  return el
}

export function isFocusAudioPlaying(): boolean {
  return isPlaying
}

export function subscribeFocusAudio(listener: (playing: boolean) => void): () => void {
  listeners.add(listener)
  listener(isPlaying)
  return () => {
    listeners.delete(listener)
  }
}

export async function startFocusAudio(): Promise<boolean> {
  try {
    const el = ensureAudioElement()
    await el.play()
    isPlaying = true
    emit()
    return true
  } catch {
    isPlaying = false
    emit()
    return false
  }
}

export function stopFocusAudio(): void {
  if (audioEl) {
    audioEl.pause()
  }
  isPlaying = false
  emit()
}

export async function toggleFocusAudio(): Promise<boolean> {
  if (isPlaying) {
    stopFocusAudio()
    return false
  }
  return startFocusAudio()
}

// Re-export helper so lint/tooling sees cleanup path if ever needed
export function _disposeFocusAudioForTests(): void {
  stopFocusAudio()
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl)
    objectUrl = null
  }
  audioEl = null
}
