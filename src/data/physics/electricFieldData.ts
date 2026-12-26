/**
 * Single source of truth for NCERT Class 12 Physics Ch 1
 * — Electric Charges, Field Lines, and Dipole in a Uniform Electric Field.
 */

export type ElectricMode = 'single' | 'like' | 'dipole'

export interface DipoleParams {
  q: number // arbitrary charge scale
  twoA: number // dipole length 2a
  E: number // uniform field magnitude along +x
  thetaDeg: number // angle between p and E (0..180)
}

export function computeDipoleReadout(p: DipoleParams) {
  const rad = (p.thetaDeg * Math.PI) / 180
  const dipoleP = p.q * p.twoA
  const torque = dipoleP * p.E * Math.sin(rad)
  const energy = -dipoleP * p.E * Math.cos(rad)

  const equilibrium: 'Stable equilibrium' | 'Unstable equilibrium' | 'Restoring torque' =
    p.thetaDeg <= 4
      ? 'Stable equilibrium'
      : p.thetaDeg >= 176
        ? 'Unstable equilibrium'
        : 'Restoring torque'

  return { dipoleP, torque, energy, equilibrium }
}

export const ELECTRIC_FIELD_NOTE =
  'Electric field lines start on +q and end on −q, never crossing each other. In a uniform field E, net force on a dipole is zero, while torque τ = pE sinθ aligns p with E.'
