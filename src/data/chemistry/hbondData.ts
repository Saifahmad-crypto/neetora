export type HBondMode = 'water' | 'ice' | 'hf' | 'nitrophenol'

export interface HBondSpec {
  id: HBondMode
  label: string
  shortLabel: string
  bondType: 'Intermolecular' | 'Intramolecular vs Intermolecular'
  summary: string
  keyFact: string
}

export const HBOND_MODES: HBondSpec[] = [
  {
    id: 'water',
    label: 'Liquid Water',
    shortLabel: 'Water',
    bondType: 'Intermolecular',
    summary: 'Water molecules pack closer together with constantly breaking and reforming dashed O···H hydrogen bonds.',
    keyFact: 'Higher density (~1.00 g/cm³ at 4 °C) because molecules can move into open spaces.',
  },
  {
    id: 'ice',
    label: 'Ice (Open Cage)',
    shortLabel: 'Ice Cage',
    bondType: 'Intermolecular',
    summary: 'Each H₂O forms 4 tetrahedral H-bonds, locking molecules into an open hexagonal cage with vacant space.',
    keyFact: 'Why ice floats: open cage increases volume, so ice (~0.92 g/cm³) is less dense than liquid water.',
  },
  {
    id: 'hf',
    label: 'HF Zigzag Chain',
    shortLabel: 'HF Chain',
    bondType: 'Intermolecular',
    summary: 'Strong F···H hydrogen bonds link HF molecules into a zigzag chain even in the solid/liquid phase.',
    keyFact: 'Very electronegative F creates strong dipoles, giving HF a much higher boiling point than HCl.',
  },
  {
    id: 'nitrophenol',
    label: 'o- vs p-Nitrophenol',
    shortLabel: 'Nitrophenols',
    bondType: 'Intramolecular vs Intermolecular',
    summary: 'o-Nitrophenol forms an internal (intramolecular) H-bond ring; p-nitrophenol forms intermolecular H-bonds with neighbours.',
    keyFact: 'Why o-nitrophenol is more volatile: weak attraction between separate molecules lowers its boiling point (steam volatile).',
  },
]

export function getHBondSpec(id: HBondMode): HBondSpec {
  return HBOND_MODES.find((m) => m.id === id) ?? HBOND_MODES[0]
}
