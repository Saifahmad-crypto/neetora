export type ShmMode = 'spring' | 'pendulum' | 'circle' | 'waves'
export type WaveType = 'transverse' | 'longitudinal' | 'standing'

export interface ShmState {
  phaseRad: number // ωt
  amplitude: number // A (normalized display / m)
  x: number
  v: number
  a: number
  ke: number
  pe: number
  te: number
  omega: number
  period: number
}

export const SHM_GRAVITY = 9.8

export function computeSpringShm(
  phaseRad: number,
  amplitudeM: number,
  k: number,
  massKg: number,
): ShmState {
  const omega = Math.sqrt(k / Math.max(0.2, massKg))
  const period = (2 * Math.PI) / omega
  const x = amplitudeM * Math.cos(phaseRad)
  const v = -amplitudeM * omega * Math.sin(phaseRad)
  const a = -amplitudeM * omega * omega * Math.cos(phaseRad)
  const te = 0.5 * k * amplitudeM * amplitudeM
  const pe = 0.5 * k * x * x
  const ke = Math.max(0, te - pe)
  return { phaseRad, amplitude: amplitudeM, x, v, a, ke, pe, te, omega, period }
}

export function computePendulumShm(
  phaseRad: number,
  thetaMaxDeg: number,
  lengthM: number,
  massKg: number,
): ShmState {
  const omega = Math.sqrt(SHM_GRAVITY / Math.max(0.3, lengthM))
  const period = (2 * Math.PI) / omega
  const aRad = (thetaMaxDeg * Math.PI) / 180
  const amplitude = lengthM * aRad
  const x = amplitude * Math.cos(phaseRad)
  const v = -amplitude * omega * Math.sin(phaseRad)
  const a = -amplitude * omega * omega * Math.cos(phaseRad)
  const kEff = massKg * omega * omega
  const te = 0.5 * kEff * amplitude * amplitude
  const pe = 0.5 * kEff * x * x
  const ke = Math.max(0, te - pe)
  return { phaseRad, amplitude, x, v, a, ke, pe, te, omega, period }
}

export function computeWaveReadout(frequencyHz: number, wavelengthM: number) {
  return {
    speed: frequencyHz * wavelengthM,
    period: 1 / Math.max(0.1, frequencyHz),
  }
}

export const SHM_NOTE =
  'In SHM, acceleration is always directed toward the mean position: a = −ω²x. Total mechanical energy E = KE + PE = ½kA² remains constant.'

export const WAVES_NOTE =
  'Wave speed v = f λ. In standing waves, nodes (N) have zero amplitude and antinodes (A) have maximum amplitude. Distance between adjacent nodes is λ/2.'
