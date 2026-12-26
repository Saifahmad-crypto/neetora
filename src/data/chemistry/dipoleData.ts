export type DipoleMoleculeId = 'CO2' | 'H2O' | 'BF3' | 'CH4' | 'NH3' | 'NF3'

export interface DipoleMoleculeSpec {
  id: DipoleMoleculeId
  formula: string
  geometry: string
  bondAngle: string
  dipoleDebye: number
  dipoleSI: string // NCERT C·m
  polarLabel: 'Non-polar (μ = 0)' | 'Polar (μ ≠ 0)'
  lonePairs: number
  bondDipoleNote: string
  reason: string
}

export const DIPOLE_MOLECULES: DipoleMoleculeSpec[] = [
  {
    id: 'CO2',
    formula: 'CO₂',
    geometry: 'Linear',
    bondAngle: '180°',
    dipoleDebye: 0,
    dipoleSI: '0 C·m',
    polarLabel: 'Non-polar (μ = 0)',
    lonePairs: 0,
    bondDipoleNote: 'Two equal C=O dipoles point in opposite directions.',
    reason: 'Symmetric linear geometry makes the two bond dipoles cancel completely.',
  },
  {
    id: 'H2O',
    formula: 'H₂O',
    geometry: 'Bent',
    bondAngle: '104.5°',
    dipoleDebye: 1.85,
    dipoleSI: '6.17 × 10⁻³⁰ C·m',
    polarLabel: 'Polar (μ ≠ 0)',
    lonePairs: 2,
    bondDipoleNote: 'Both O–H bond dipoles point toward O and add with the 2 lone pairs.',
    reason: 'Bent structure prevents cancellation; lone pairs reinforce the resultant dipole.',
  },
  {
    id: 'BF3',
    formula: 'BF₃',
    geometry: 'Trigonal planar',
    bondAngle: '120°',
    dipoleDebye: 0,
    dipoleSI: '0 C·m',
    polarLabel: 'Non-polar (μ = 0)',
    lonePairs: 0,
    bondDipoleNote: 'Three equal B–F dipoles lie in one plane at 120°.',
    reason: 'The resultant of any two B–F dipoles is equal and opposite to the third, so μ = 0.',
  },
  {
    id: 'CH4',
    formula: 'CH₄',
    geometry: 'Tetrahedral',
    bondAngle: '109.5°',
    dipoleDebye: 0,
    dipoleSI: '0 C·m',
    polarLabel: 'Non-polar (μ = 0)',
    lonePairs: 0,
    bondDipoleNote: 'Four symmetric C–H bond dipoles point toward C.',
    reason: 'Regular tetrahedral symmetry cancels all four bond dipole vectors.',
  },
  {
    id: 'NH3',
    formula: 'NH₃',
    geometry: 'Trigonal pyramidal',
    bondAngle: '107°',
    dipoleDebye: 1.47,
    dipoleSI: '4.90 × 10⁻³⁰ C·m',
    polarLabel: 'Polar (μ ≠ 0)',
    lonePairs: 1,
    bondDipoleNote: 'N is more electronegative than H: all 3 N–H bond dipoles point UP toward N.',
    reason: 'Orbital dipole of the lone pair points in the SAME direction as the resultant of 3 N–H bonds — they ADD up!',
  },
  {
    id: 'NF3',
    formula: 'NF₃',
    geometry: 'Trigonal pyramidal',
    bondAngle: '102.5°',
    dipoleDebye: 0.23,
    dipoleSI: '0.80 × 10⁻³⁰ C·m',
    polarLabel: 'Polar (μ ≠ 0)',
    lonePairs: 1,
    bondDipoleNote: 'F is more electronegative than N: all 3 N–F bond dipoles point DOWN toward F.',
    reason: 'Orbital dipole of the lone pair points OPPOSITE to the resultant of 3 N–F bonds — they partially CANCEL!',
  },
]

export const NH3_NF3_COMPARE_NOTE =
  'NCERT Key Fact: Both NH₃ and NF₃ are pyramidal with 1 lone pair, yet μ(NH₃) = 4.90 × 10⁻³⁰ C·m (1.47 D) is ~6× larger than μ(NF₃) = 0.80 × 10⁻³⁰ C·m (0.23 D) because the lone pair dipole adds with N–H dipoles but opposes N–F dipoles.'

export function getDipoleMolecule(id: DipoleMoleculeId): DipoleMoleculeSpec {
  return DIPOLE_MOLECULES.find((m) => m.id === id) ?? DIPOLE_MOLECULES[4]
}
