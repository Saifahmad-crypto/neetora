export const LCR_V_RMS = 100 // V (source RMS voltage)

export interface LcrParams {
  rOhm: number // 10..200 Ω
  lMh: number // 5..100 mH
  cUf: number // 10..200 µF
  freqHz: number // 20..400 Hz
}

export interface LcrReadout {
  omega: number
  xlOhm: number
  xcOhm: number
  zOhm: number
  iRmsA: number
  vrV: number
  vlV: number
  vcV: number
  phiDeg: number
  phiRad: number
  f0Hz: number
  qFactor: number
  powerFactor: number
  regime: 'Inductive' | 'Capacitive' | 'At resonance'
  atResonance: boolean
}

export function computeLcr(params: LcrParams): LcrReadout {
  const L = params.lMh * 1e-3
  const C = params.cUf * 1e-6
  const R = params.rOhm
  const f = params.freqHz
  const omega = 2 * Math.PI * f
  const xlOhm = omega * L
  const xcOhm = 1 / (omega * C)
  const diff = xlOhm - xcOhm
  const zOhm = Math.sqrt(R * R + diff * diff)
  const iRmsA = LCR_V_RMS / zOhm
  const vrV = iRmsA * R
  const vlV = iRmsA * xlOhm
  const vcV = iRmsA * xcOhm
  const phiRad = Math.atan2(diff, R)
  const phiDeg = (phiRad * 180) / Math.PI
  const f0Hz = 1 / (2 * Math.PI * Math.sqrt(L * C))
  const qFactor = (1 / R) * Math.sqrt(L / C)
  const powerFactor = Math.cos(phiRad)

  const atResonance = Math.abs(f - f0Hz) / Math.max(1, f0Hz) < 0.03
  const regime: LcrReadout['regime'] = atResonance
    ? 'At resonance'
    : xlOhm > xcOhm
      ? 'Inductive'
      : 'Capacitive'

  return {
    omega,
    xlOhm,
    xcOhm,
    zOhm,
    iRmsA,
    vrV,
    vlV,
    vcV,
    phiDeg,
    phiRad,
    f0Hz,
    qFactor,
    powerFactor,
    regime,
    atResonance,
  }
}

export function currentAtFreq(params: LcrParams, fHz: number): number {
  const L = params.lMh * 1e-3
  const C = params.cUf * 1e-6
  const omega = 2 * Math.PI * fHz
  const xl = omega * L
  const xc = 1 / (omega * C)
  const z = Math.sqrt(params.rOhm * params.rOhm + (xl - xc) * (xl - xc))
  return LCR_V_RMS / z
}

export const LCR_NOTE =
  'NCERT Class 12 Ch. 7: At resonance f₀ = 1/(2π√LC), Xʟ = Xᴄ, Z = R (min), current I is maximum, and V is in phase with I. Quality factor Q = (1/R)√(L/C).'
