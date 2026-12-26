export interface LeChatelierState {
  n2: number
  h2: number
  nh3: number
  pressureAtm: number
  tempK: number
  catalystOn: boolean
  shiftLabel: string
}

export interface ConcSample {
  n2: number
  h2: number
  nh3: number
}

/** Qualitative equilibrium target concentrations for N2 + 3H2 <-> 2NH3 (exothermic, 4 mol -> 2 mol). */
export function computeEquilibriumTarget(
  pressureAtm: number,
  tempK: number,
  nBias: number,
  hBias: number,
): ConcSample {
  // Higher pressure favors fewer moles (2 NH3); lower temp favors exothermic forward reaction
  const pFactor = Math.min(1.6, Math.max(0.45, Math.pow(pressureAtm / 150, 0.36)))
  const tFactor = Math.min(1.45, Math.max(0.42, Math.pow(550 / tempK, 0.85)))
  const yieldFrac = Math.max(0.14, Math.min(0.84, 0.44 * pFactor * tFactor + 0.08 * (nBias + hBias - 2)))

  const totalBase = 1.0 + Math.max(0, nBias - 1) * 0.25 + Math.max(0, hBias - 1) * 0.25
  const nh3 = Math.max(0.12, Math.min(0.95, yieldFrac * totalBase * 0.88))
  const n2 = Math.max(0.1, Math.min(0.92, (1 - yieldFrac) * 0.58 * nBias))
  const h2 = Math.max(0.12, Math.min(0.98, (1 - yieldFrac) * 0.78 * hBias))
  return { n2, h2, nh3 }
}

export const LE_CHATELIER_NOTE =
  'Haber process: N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH = −92.4 kJ/mol. Increasing pressure favours fewer moles (forward → NH₃). Increasing temperature favours endothermic reverse direction. A catalyst (Fe) speeds up both rates equally — NO shift in equilibrium!'
