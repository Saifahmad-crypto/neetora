export type ResonanceMoleculeId = 'benzene' | 'ozone'
export type ResonanceStage = 'canonical1' | 'canonical2' | 'hybrid'

export interface ResonanceMoleculeSpec {
  id: ResonanceMoleculeId
  name: string
  formula: string
  bondOrderCanonical: string
  bondOrderHybrid: string
  singleBondPm: number
  doubleBondPm: number
  hybridBondPm: number
  angleLabel: string
  hybridNote: string
  canonical1Label: string
  canonical2Label: string
}

export const RESONANCE_MOLECULES: ResonanceMoleculeSpec[] = [
  {
    id: 'benzene',
    name: 'Benzene',
    formula: 'C₆H₆',
    bondOrderCanonical: 'Alternating 1 and 2',
    bondOrderHybrid: '1.5 (all 6 C–C bonds equal)',
    singleBondPm: 154,
    doubleBondPm: 134,
    hybridBondPm: 139,
    angleLabel: '120° (planar hexagonal)',
    hybridNote:
      'All six C–C bonds are identical at 139 pm — intermediate between C–C (154 pm) and C=C (134 pm). Six π electrons are delocalised above and below the ring.',
    canonical1Label: 'Canonical Structure I (Kekulé)',
    canonical2Label: 'Canonical Structure II (Kekulé)',
  },
  {
    id: 'ozone',
    name: 'Ozone',
    formula: 'O₃',
    bondOrderCanonical: 'One 1, one 2',
    bondOrderHybrid: '1.5 (both O–O bonds equal)',
    singleBondPm: 148,
    doubleBondPm: 121,
    hybridBondPm: 128,
    angleLabel: '117° (bent)',
    hybridNote:
      'Both O–O bonds are identical at 128 pm — intermediate between O–O (148 pm) and O=O (121 pm). The π electron cloud is delocalised over all three oxygen atoms.',
    canonical1Label: 'Canonical Structure I (O=O–O)',
    canonical2Label: 'Canonical Structure II (O–O=O)',
  },
]

export const RESONANCE_STAGES: { id: ResonanceStage; label: string; short: string }[] = [
  { id: 'canonical1', label: 'Canonical I', short: 'Form I' },
  { id: 'canonical2', label: 'Canonical II', short: 'Form II' },
  { id: 'hybrid', label: 'Resonance Hybrid', short: 'Hybrid' },
]

export const RESONANCE_IMPORTANT_NOTE =
  'Important (NCERT): The molecule does NOT flip or oscillate between canonical structures. Canonical forms are hypothetical representations on paper; the actual molecule exists permanently as the single resonance hybrid.'

export function getResonanceMolecule(id: ResonanceMoleculeId): ResonanceMoleculeSpec {
  return RESONANCE_MOLECULES.find((m) => m.id === id) ?? RESONANCE_MOLECULES[0]
}
