export const FLUID_RHO = 1000 // kg/m³ (water)
export const FLUID_G = 9.8 // m/s²
export const INLET_PRESSURE_KPA = 160 // kPa (reference static pressure at Section 1)

export interface BernoulliParams {
  r1Cm: number // 4..10 cm
  r2Cm: number // 2.5..10 cm
  h2M: number // 0..3.0 m (height of Section 2 relative to Section 1 at h1 = 0)
  v1Ms: number // 0.5..3.5 m/s
}

export interface BernoulliReadout {
  a1Cm2: number
  a2Cm2: number
  v1Ms: number
  v2Ms: number
  flowRateLs: number // L/s
  p1Kpa: number
  p2Kpa: number
  dynamic1Kpa: number
  dynamic2Kpa: number
  potential2Kpa: number
  totalHeadKpa: number
  cavitationNote: boolean
}

export function computeBernoulli(params: BernoulliParams): BernoulliReadout {
  const r1M = params.r1Cm * 1e-2
  const r2M = params.r2Cm * 1e-2
  const a1M2 = Math.PI * r1M * r1M
  const a2M2 = Math.PI * r2M * r2M

  const v1Ms = params.v1Ms
  const qM3s = a1M2 * v1Ms
  const v2Ms = qM3s / a2M2

  const p1Pa = INLET_PRESSURE_KPA * 1000
  const dyn1Pa = 0.5 * FLUID_RHO * v1Ms * v1Ms
  const dyn2Pa = 0.5 * FLUID_RHO * v2Ms * v2Ms
  const pot2Pa = FLUID_RHO * FLUID_G * params.h2M
  const totalPa = p1Pa + dyn1Pa // h1 = 0
  const rawP2Pa = totalPa - dyn2Pa - pot2Pa
  const cavitationNote = rawP2Pa < 0
  const p2Pa = Math.max(0, rawP2Pa)

  return {
    a1Cm2: a1M2 * 1e4,
    a2Cm2: a2M2 * 1e4,
    v1Ms,
    v2Ms,
    flowRateLs: qM3s * 1000,
    p1Kpa: p1Pa / 1000,
    p2Kpa: p2Pa / 1000,
    dynamic1Kpa: dyn1Pa / 1000,
    dynamic2Kpa: dyn2Pa / 1000,
    potential2Kpa: pot2Pa / 1000,
    totalHeadKpa: totalPa / 1000,
    cavitationNote,
  }
}

export const BERNOULLI_NOTE =
  'NCERT Class 11 Ch. 10: For an ideal (incompressible, non-viscous, streamline) fluid, Continuity A₁v₁ = A₂v₂ and Bernoulli’s theorem P + ½ρv² + ρgh = constant.'
