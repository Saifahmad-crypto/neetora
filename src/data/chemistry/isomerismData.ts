/**
 * Single source of truth for NCERT Class 11/12 Organic Chemistry — Isomerism
 * (Geometrical: cis/trans but-2-ene; Optical: butan-2-ol enantiomers).
 */

export type IsomerTab = 'geometrical' | 'optical'
export type Vec3 = [number, number, number]

export const GEOMETRICAL_INFO = {
  formula: 'C₄H₈ (but-2-ene)',
  bondType: 'C=C double bond (1 σ + 1 π)',
  rotationNote:
    'Rotating around the C=C bond pulls the parallel 2p orbitals out of alignment and breaks the sideways π bond, so cis and trans isomers cannot freely interconvert.',
  cis: {
    name: 'cis-but-2-ene',
    groups: 'Both –CH₃ groups on the same side',
    polarity: 'Polar (μ > 0)',
    meltingBoiling: 'Slightly higher boiling point',
  },
  trans: {
    name: 'trans-but-2-ene',
    groups: '–CH₃ groups on opposite sides',
    polarity: 'Non-polar (μ ≈ 0)',
    meltingBoiling: 'Slightly higher melting point (better packing)',
  },
} as const

export interface OpticalGroupDef {
  id: 'h' | 'oh' | 'ch3' | 'c2h5'
  label: string
  colorLight: string
  colorDark: string
  radius: number
  bondLen: number
  /** Tetrahedral direction vector for the original enantiomer */
  dir: Vec3
}

/**
 * Butan-2-ol: CH3–CH*(OH)–C2H5
 * Two groups (–H, –OH) align cleanly when overlaid; –CH3 and –C2H5 swap sides,
 * visually highlighting non-superimposability.
 */
export const OPTICAL_GROUPS: OpticalGroupDef[] = [
  {
    id: 'oh',
    label: '–OH',
    colorLight: '#B8645B',
    colorDark: '#C97A71',
    radius: 0.34,
    bondLen: 1.55,
    dir: [0, 1, 0],
  },
  {
    id: 'h',
    label: '–H',
    colorLight: '#F8FAF8',
    colorDark: '#E8EEEC',
    radius: 0.27,
    bondLen: 1.45,
    dir: [0, -0.3333, 0.9428],
  },
  {
    id: 'ch3',
    label: '–CH₃',
    colorLight: '#5B758C',
    colorDark: '#7490A8',
    radius: 0.39,
    bondLen: 1.65,
    dir: [0.8165, -0.3333, -0.4714],
  },
  {
    id: 'c2h5',
    label: '–C₂H₅',
    colorLight: '#4E6E66',
    colorDark: '#6C948A',
    radius: 0.46,
    bondLen: 1.78,
    dir: [-0.8165, -0.3333, -0.4714],
  },
]

export const OPTICAL_INFO = {
  formula: 'CH₃–CH*(OH)–C₂H₅ (butan-2-ol)',
  chiralCenter: 'C* (bonded to 4 different groups)',
  note:
    'The mirror image of butan-2-ol cannot be superimposed onto the original. When C*, –OH, and –H align, the –CH₃ and –C₂H₅ groups swap positions — a mismatched pair of enantiomers.',
} as const
