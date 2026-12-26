export type MechanismId = 'sn2' | 'sn1'
export type Sn1SubstrateMode = 'tbutyl' | 'chiral'

export interface MechanismStepInfo {
  title: string
  summary: string
  range: [number, number]
}

export interface MechanismSpec {
  id: MechanismId
  label: string
  equation: string
  rateLaw: string
  orderLabel: string
  stepsLabel: string
  stereochemistry: string
  solventHint: string
  reactivityOrder: string
  steps: MechanismStepInfo[]
}

export const SN2_SPEC: MechanismSpec = {
  id: 'sn2',
  label: 'SN2',
  equation: 'CH₃Br + OH⁻ → CH₃OH + Br⁻',
  rateLaw: 'Rate = k [CH₃Br][OH⁻]',
  orderLabel: '2nd order (Bimolecular)',
  stepsLabel: '1 concerted step',
  stereochemistry: 'Complete inversion (Walden inversion)',
  solventHint: 'Favoured by polar aprotic solvents (e.g., acetone, DMSO).',
  reactivityOrder: 'CH₃X > 1° > 2° > 3°',
  steps: [
    {
      title: 'Backside Approach',
      summary: 'OH⁻ attacks carbon from 180° opposite the C–Br bond to minimise repulsion from Brδ⁻.',
      range: [0, 29],
    },
    {
      title: 'Five-Coordinate TS‡',
      summary: 'Central carbon is partially bonded to both OH and Br (HO···C···Br); the three H atoms lie flat in one plane.',
      range: [30, 62],
    },
    {
      title: 'Umbrella Inversion',
      summary: 'As C–OH strengthens and C–Br breaks, the three H atoms flip to the opposite side like an umbrella.',
      range: [63, 84],
    },
    {
      title: 'Inverted Product',
      summary: 'Br⁻ departs completely, leaving CH₃OH with inverted configuration.',
      range: [85, 100],
    },
  ],
}

export const SN1_SPEC: MechanismSpec = {
  id: 'sn1',
  label: 'SN1',
  equation: '(CH₃)₃CBr + OH⁻ → (CH₃)₃COH + Br⁻',
  rateLaw: 'Rate = k [(CH₃)₃CBr]',
  orderLabel: '1st order (Unimolecular)',
  stepsLabel: '2 steps (via carbocation)',
  stereochemistry: 'Racemic mixture (50% retention + 50% inversion)',
  solventHint: 'Favoured by polar protic solvents (e.g., water, alcohol, acetic acid).',
  reactivityOrder: '3° > 2° > 1° > CH₃X',
  steps: [
    {
      title: 'Substrate Ionisation Begins',
      summary: 'C–Br bond stretches and polarises; polar protic solvent helps pull Br⁻ away.',
      range: [0, 22],
    },
    {
      title: 'TS₁ — Rate-Determining Step',
      summary: 'Slow heterolytic cleavage of C–Br. Only substrate concentration affects the rate.',
      range: [23, 41],
    },
    {
      title: 'Planar sp² Carbocation',
      summary: 'Leaving group Br⁻ has departed, leaving a flat trigonal planar carbocation with an empty p orbital.',
      range: [42, 62],
    },
    {
      title: 'Attack from Both Sides (TS₂)',
      summary: 'Nucleophile OH⁻ can attack equally from the front or back lobe of the empty p orbital.',
      range: [63, 83],
    },
    {
      title: 'Racemic Mixture (50 : 50)',
      summary: 'Equal amounts of retained and inverted products form; for a chiral halide, optical rotation cancels out.',
      range: [84, 100],
    },
  ],
}

export const SN1_CHIRAL_EQUATION = 'CH₃CH(Br)C₂H₅ + OH⁻ → (±)-CH₃CH(OH)C₂H₅ + Br⁻'

export const SN1_CHIRAL_NOTE =
  '2-Bromobutane is chiral (4 different groups on C*). Planar carbocation attack from both sides yields a 50:50 racemic mixture of (+) and (−) butan-2-ol.'

export function getActiveMechanismStep(
  mechanism: MechanismId,
  progress: number,
): MechanismStepInfo {
  const spec = mechanism === 'sn2' ? SN2_SPEC : SN1_SPEC
  const p = Math.max(0, Math.min(100, progress))
  for (const step of spec.steps) {
    if (p >= step.range[0] && p <= step.range[1]) return step
  }
  return spec.steps[spec.steps.length - 1]
}

/** Normalized energy value [0..1] for the reaction coordinate plot. */
export function sn2EnergyAt(progress: number): number {
  const t = Math.max(0, Math.min(100, progress)) / 100
  const base = 0.34 * (1 - t) + 0.14 * t
  const peak = 0.66 * Math.exp(-Math.pow((t - 0.5) / 0.18, 2))
  return Math.min(0.95, base + peak)
}

/** Normalized energy value [0..1] for the 2-step SN1 profile (TS1 > TS2). */
export function sn1EnergyAt(progress: number): number {
  const t = Math.max(0, Math.min(100, progress)) / 100
  const baseline =
    t < 0.52
      ? 0.30 + (0.50 - 0.30) * Math.pow(t / 0.52, 1.3)
      : 0.50 - (0.50 - 0.16) * Math.pow((t - 0.52) / 0.48, 1.2)
  const ts1 = 0.50 * Math.exp(-Math.pow((t - 0.30) / 0.105, 2))
  const ts2 = 0.24 * Math.exp(-Math.pow((t - 0.74) / 0.095, 2))
  return Math.min(0.94, Math.max(0.08, baseline + ts1 + ts2))
}

export function mechanismEnergyAt(mechanism: MechanismId, progress: number): number {
  return mechanism === 'sn2' ? sn2EnergyAt(progress) : sn1EnergyAt(progress)
}
