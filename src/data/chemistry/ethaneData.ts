/**
 * Single source of truth for NCERT Class 11 Chemistry Ch 13 (Hydrocarbons)
 * — Conformations of Ethane (C2H6).
 */

export const ETHANE_BARRIER_KJ = 12.5

export type EthaneView = 'sawhorse' | 'newman'

/** Potential energy (kJ/mol) relative to staggered (0 kJ/mol). */
export function ethaneEnergyKj(deg: number): number {
  const rad = (deg * Math.PI) / 180
  return (ETHANE_BARRIER_KJ / 2) * (1 + Math.cos(3 * rad))
}

export function classifyEthaneConformation(
  deg: number,
): 'Eclipsed' | 'Staggered' | 'Skew' {
  const mod = ((deg % 120) + 120) % 120
  if (mod <= 8 || mod >= 112) return 'Eclipsed'
  if (Math.abs(mod - 60) <= 8) return 'Staggered'
  return 'Skew'
}

export const ETHANE_INFO = {
  formula: 'C₂H₆ (Ethane)',
  barrier: '12.5 kJ/mol',
  note:
    'In the staggered conformation (60°, 180°, 300°), C–H electron clouds are farthest apart (minimum torsional strain). In the eclipsed conformation (0°, 120°, 240°, 360°), repulsion raises energy by 12.5 kJ/mol.',
} as const
