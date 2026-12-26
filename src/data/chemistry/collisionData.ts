export const EA_UNCATALYSED_KJ = 55
export const EA_CATALYSED_KJ = 35

export function activeActivationEnergy(catalystOn: boolean): number {
  return catalystOn ? EA_CATALYSED_KJ : EA_UNCATALYSED_KJ
}

/** Qualitative Maxwell–Boltzmann kinetic energy distribution for display. */
export function maxwellDistribution(energyKj: number, tempK: number): number {
  const kT = Math.max(8, tempK * 0.068)
  const x = Math.max(0, energyKj) / kT
  return Math.sqrt(x) * Math.exp(-x)
}

/** Fraction of molecules with E >= Ea (approximate visual readout). */
export function effectiveFractionPct(tempK: number, eaKj: number): number {
  const kT = Math.max(8, tempK * 0.068)
  return Math.min(92, Math.max(0.5, 100 * Math.exp(-eaKj / kT)))
}

export const COLLISION_NOTE =
  'Simplified model of Collision Theory: Rate = P · Z_AB · e^(−Eₐ/RT). A collision is effective only when molecules have energy ≥ Eₐ and proper orientation. A catalyst provides an alternate path with lower Eₐ.'
