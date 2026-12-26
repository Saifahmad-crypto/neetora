export const R_LATM = 0.0821 // L·atm·mol^-1·K^-1

export type OsmosisMode = 'osmosis' | 'equilibrium' | 'reverse'

export interface OsmosisReadout {
  piAtm: number
  mode: OsmosisMode
  modeLabel: string
  flowLabel: string
  netDeltaAtm: number
}

export function computeOsmosis(
  concentrationM: number,
  tempK: number,
  appliedPressureAtm: number,
): OsmosisReadout {
  const piAtm = concentrationM * R_LATM * tempK
  const diff = appliedPressureAtm - piAtm

  if (Math.abs(diff) < Math.max(0.25, piAtm * 0.05)) {
    return {
      piAtm,
      mode: 'equilibrium',
      modeLabel: 'Osmotic Equilibrium (P = π)',
      flowLabel: 'No net solvent flow',
      netDeltaAtm: 0,
    }
  }

  if (appliedPressureAtm < piAtm) {
    return {
      piAtm,
      mode: 'osmosis',
      modeLabel: 'Osmosis (P < π)',
      flowLabel: 'Solvent moves left → right (into solution)',
      netDeltaAtm: piAtm - appliedPressureAtm,
    }
  }

  return {
    piAtm,
    mode: 'reverse',
    modeLabel: 'Reverse Osmosis (P > π)',
    flowLabel: 'Solvent forced right → left (purification)',
    netDeltaAtm: appliedPressureAtm - piAtm,
  }
}

export const OSMOSIS_NOTE =
  'For dilute solutions of non-electrolytes (i = 1), osmotic pressure π = CRT (R = 0.0821 L·atm·mol⁻¹·K⁻¹). Solute particles cannot pass through the semipermeable membrane.'
