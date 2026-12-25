/**
 * Single source of truth for NCERT Class 12 Physics Ch 4
 * — Magnetic Field due to Current (Straight wire, Circular loop, Solenoid).
 */

export type CurrentTab = 'straight' | 'loop' | 'solenoid'

export const MU_0 = 4 * Math.PI * 1e-7 // T·m/A

export interface CurrentFieldParams {
  tab: CurrentTab
  currentA: number // A
  reversed: boolean
  /** Probe distance r (cm) for straight wire */
  probeRCm: number
  /** Loop radius R (cm) for circular loop */
  loopRCm: number
  /** Turns per metre n (m^-1) for solenoid */
  turnsPerM: number
  /** Probe axial position (-1..1 normalized) for solenoid */
  solenoidProbeZ: number
}

export function computeCurrentFieldT(p: CurrentFieldParams): {
  formula: string
  bTesla: number
  formatted: string
  ruleNote: string
} {
  let bTesla = 0
  let formula = ''
  let ruleNote = ''

  if (p.tab === 'straight') {
    const r = Math.max(p.probeRCm / 100, 0.01)
    bTesla = (MU_0 * p.currentA) / (2 * Math.PI * r)
    formula = 'B = μ₀I / (2πr)'
    ruleNote =
      'Right-hand thumb rule: thumb along conventional current I, curled fingers show circular B field lines.'
  } else if (p.tab === 'loop') {
    const R = Math.max(p.loopRCm / 100, 0.01)
    bTesla = (MU_0 * p.currentA) / (2 * R)
    formula = 'B = μ₀I / (2R)'
    ruleNote =
      'At the centre of a circular loop, all current elements add along the axis perpendicular to the loop plane.'
  } else {
    bTesla = MU_0 * p.turnsPerM * p.currentA
    formula = 'B = μ₀nI'
    ruleNote =
      'Inside a long solenoid, magnetic field lines are parallel and nearly uniform along the axis (n = turns per metre).'
  }

  const formatted =
    bTesla >= 1e-3
      ? `${(bTesla * 1e3).toFixed(2)} mT`
      : `${(bTesla * 1e6).toFixed(1)} μT`

  return { formula, bTesla, formatted, ruleNote }
}
