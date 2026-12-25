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

function connectWithPan(
  ctx: AudioContext,
  node: AudioNode,
  pan: number,
): void {
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner()
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime)
    node.connect(panner)
    panner.connect(ctx.destination)
    return
  }
  node.connect(ctx.destination)
}

let lastReceiveSoundAt = 0

/**
 * Studio-style send sound:
 * - Upward pitch glide (matches bubble flying up)
 * - Size-aware weight (short text = light, long text/image = warmer & deeper)
 * - Slight random pitch jitter (±5%) so consecutive sends stay natural
 * - Right-biased stereo pan (+0.35) matching outgoing message side
 * - Soft volume so it feels tactile and never harsh
 */
export function playMessageSendSound(options?: {
  hasImage?: boolean
  textLength?: number
}): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const jitter = 0.95 + Math.random() * 0.1
    const hasImage = Boolean(options?.hasImage)
    const isLong = (options?.textLength ?? 0) > 120

    const startFreq = (hasImage ? 270 : isLong ? 420 : 520) * jitter
    const endFreq = (hasImage ? 510 : isLong ? 700 : 880) * jitter
    const duration = hasImage ? 0.155 : isLong ? 0.12 : 0.095
    const peakGain = hasImage ? 0.06 : isLong ? 0.048 : 0.04

    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = hasImage ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(startFreq, now)
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.78)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(hasImage ? 1400 : 2200, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    osc.connect(filter)
    filter.connect(gain)
    connectWithPan(ctx, gain, 0.35)

    osc.start(now)
    osc.stop(now + duration + 0.02)
  } catch {
    // ignore audio errors
  }
}

/**
 * Studio-style receive sound:
 * - Left-biased stereo pan (-0.35) matching incoming AI bubble side
 * - Gentle upward glide with slight pitch variation & cooldown
 */
export function playMessageReceiveSound(): void {
  if (!isSoundEnabled()) return
  const ts = Date.now()
  if (ts - lastReceiveSoundAt < 180) return
  lastReceiveSoundAt = ts
  try {
    const ctx = getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const jitter = 0.96 + Math.random() * 0.08

    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(390 * jitter, now)
    osc.frequency.exponentialRampToValueAtTime(560 * jitter, now + 0.11)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1800, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(0.036, now + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14)

    osc.connect(filter)
    filter.connect(gain)
    connectWithPan(ctx, gain, -0.35)

    osc.start(now)
    osc.stop(now + 0.16)
  } catch {
    // ignore audio errors
  }
}
