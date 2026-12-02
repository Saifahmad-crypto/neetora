const SOUND_KEY = 'neetora-sound-fx'

let audioCtx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  if (!audioCtx) {
    audioCtx = new Ctor()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(SOUND_KEY)
    return raw === null ? true : raw === '1'
  } catch {
    return true
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? '1' : '0')
  } catch {
    // ignore storage errors
  }
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getContext()
    if (!ctx) return
    const now = ctx.currentTime + startOffset
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  } catch {
    // ignore audio errors
  }
}

export function playCorrectSound(): void {
  playTone(523.25, 0, 0.11, 'sine', 0.07) // C5
  playTone(659.25, 0.07, 0.14, 'sine', 0.07) // E5
}

export function playComboSound(): void {
  playTone(523.25, 0, 0.09, 'triangle', 0.07) // C5
  playTone(659.25, 0.06, 0.09, 'triangle', 0.07) // E5
  playTone(783.99, 0.12, 0.18, 'triangle', 0.08) // G5
}

export function playWrongSound(): void {
  playTone(210, 0, 0.14, 'triangle', 0.06)
  playTone(155, 0.08, 0.16, 'triangle', 0.05)
}

export function playCompleteSound(): void {
  playTone(523.25, 0, 0.12, 'sine', 0.07)
  playTone(659.25, 0.08, 0.12, 'sine', 0.07)
  playTone(783.99, 0.16, 0.14, 'sine', 0.07)
  playTone(1046.5, 0.24, 0.26, 'sine', 0.08)
}
