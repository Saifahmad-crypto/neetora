/**
 * Single source of truth for NCERT Class 11 Chemical Bonding — Hybridisation
 * (CH4 sp3, C2H4 sp2, C2H2 sp). Verify bond angles, counts, and geometry here.
 */

export type Vec3 = [number, number, number]

export type HybridMoleculeId = 'ch4' | 'c2h4' | 'c2h2'

export interface AtomNode {
  element: 'C' | 'H'
  position: Vec3
}

export interface BondPair {
  /** Indices into atoms[] */
  a: number
  b: number
}

export interface PiBondSpec {
  /** Indices of the two bonded Carbon atoms in atoms[] */
  a: number
  b: number
  /** Unit vector along which sideways p-orbital overlap occurs */
  axis: Vec3
  label: string
}

export interface HybridOrbitalSpec {
  /** Index of the Carbon atom in atoms[] */
  atomIndex: number
  /** Normalized direction vector of the hybrid lobe */
  dir: Vec3
}

export interface POrbitalSpec {
  /** Index of the Carbon atom in atoms[] */
  atomIndex: number
  /** Axis of the unhybridised dumbbell p orbital */
  axis: Vec3
  /** Label shown on the orbital */
  label: string
}

export interface HybridMolecule {
  id: HybridMoleculeId
  formula: string
  hybridisation: 'sp³' | 'sp²' | 'sp'
  geometry: string
  bondAngle: string
  sigmaCount: number
  piCount: number
  unhybridisedPPerC: number
  atoms: AtomNode[]
  sigmaBonds: BondPair[]
  piBonds: PiBondSpec[]
  hybridOrbitals: HybridOrbitalSpec[]
  unhybridisedP: POrbitalSpec[]
  stepNotes: [string, string, string, string]
}

export const HYBRIDISATION_STEPS = [
  { index: 0, label: 'Atomic orbitals' },
  { index: 1, label: 'Hybrid mixing' },
  { index: 2, label: 'Sigma (σ) overlap' },
  { index: 3, label: 'Pi (π) overlap' },
] as const

const TETRA: Vec3[] = [
  [0, 1, 0],
  [0.9428, -0.3333, 0],
  [-0.4714, -0.3333, 0.8165],
  [-0.4714, -0.3333, -0.8165],
]

const CH_LEN = 1.95
const CC_LEN_DOUBLE = 2.45
const CC_LEN_TRIPLE = 2.25

export const HYBRIDISATION_MOLECULES: HybridMolecule[] = [
  {
    id: 'ch4',
    formula: 'CH₄',
    hybridisation: 'sp³',
    geometry: 'Tetrahedral',
    bondAngle: '109.5°',
    sigmaCount: 4,
    piCount: 0,
    unhybridisedPPerC: 0,
    atoms: [
      { element: 'C', position: [0, 0, 0] },
      ...TETRA.map((v): AtomNode => ({
        element: 'H',
        position: [v[0] * CH_LEN, v[1] * CH_LEN, v[2] * CH_LEN],
      })),
    ],
    sigmaBonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
      { a: 0, b: 3 },
      { a: 0, b: 4 },
    ],
    piBonds: [],
    hybridOrbitals: TETRA.map((dir) => ({ atomIndex: 0, dir })),
    unhybridisedP: [],
    stepNotes: [
      'One 2s and three 2p orbitals on carbon start as separate atomic orbitals.',
      'All four orbitals mix equally to form four equivalent sp³ hybrid orbitals at 109.5°.',
      'Each sp³ orbital overlaps head-on with a hydrogen 1s orbital, forming 4 σ bonds.',
      'All 2p orbitals are hybridised, so CH₄ has 0 unhybridised p orbitals and 0 π bonds.',
    ],
  },
  {
    id: 'c2h4',
    formula: 'C₂H₄',
    hybridisation: 'sp²',
    geometry: 'Trigonal planar (each C)',
    bondAngle: '120°',
    sigmaCount: 5,
    piCount: 1,
    unhybridisedPPerC: 1,
    atoms: [
      // Carbon 0 and Carbon 1 along X-axis
      { element: 'C', position: [-CC_LEN_DOUBLE / 2, 0, 0] },
      { element: 'C', position: [CC_LEN_DOUBLE / 2, 0, 0] },
      // H atoms around C0 (in XZ plane)
      { element: 'H', position: [-CC_LEN_DOUBLE / 2 - 0.5 * CH_LEN, 0, 0.866 * CH_LEN] },
      { element: 'H', position: [-CC_LEN_DOUBLE / 2 - 0.5 * CH_LEN, 0, -0.866 * CH_LEN] },
      // H atoms around C1 (in XZ plane)
      { element: 'H', position: [CC_LEN_DOUBLE / 2 + 0.5 * CH_LEN, 0, 0.866 * CH_LEN] },
      { element: 'H', position: [CC_LEN_DOUBLE / 2 + 0.5 * CH_LEN, 0, -0.866 * CH_LEN] },
    ],
    sigmaBonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
      { a: 0, b: 3 },
      { a: 1, b: 4 },
      { a: 1, b: 5 },
    ],
    piBonds: [
      { a: 0, b: 1, axis: [0, 1, 0], label: 'π' },
    ],
    hybridOrbitals: [
      { atomIndex: 0, dir: [1, 0, 0] },
      { atomIndex: 0, dir: [-0.5, 0, 0.866] },
      { atomIndex: 0, dir: [-0.5, 0, -0.866] },
      { atomIndex: 1, dir: [-1, 0, 0] },
      { atomIndex: 1, dir: [0.5, 0, 0.866] },
      { atomIndex: 1, dir: [0.5, 0, -0.866] },
    ],
    unhybridisedP: [
      { atomIndex: 0, axis: [0, 1, 0], label: '2p' },
      { atomIndex: 1, axis: [0, 1, 0], label: '2p' },
    ],
    stepNotes: [
      'Each carbon has one 2s and three 2p orbitals before mixing.',
      'One 2s and two 2p orbitals mix into three planar sp² lobes at 120°; one 2p remains unhybridised.',
      'Head-on overlap forms 1 C–C σ bond and 4 C–H σ bonds (5 σ total).',
      'The two parallel unhybridised 2p orbitals overlap sideways above and below the plane, forming 1 π bond.',
    ],
  },
  {
    id: 'c2h2',
    formula: 'C₂H₂',
    hybridisation: 'sp',
    geometry: 'Linear',
    bondAngle: '180°',
    sigmaCount: 3,
    piCount: 2,
    unhybridisedPPerC: 2,
    atoms: [
      { element: 'C', position: [-CC_LEN_TRIPLE / 2, 0, 0] },
      { element: 'C', position: [CC_LEN_TRIPLE / 2, 0, 0] },
      { element: 'H', position: [-CC_LEN_TRIPLE / 2 - CH_LEN, 0, 0] },
      { element: 'H', position: [CC_LEN_TRIPLE / 2 + CH_LEN, 0, 0] },
    ],
    sigmaBonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
      { a: 1, b: 3 },
    ],
    piBonds: [
      { a: 0, b: 1, axis: [0, 1, 0], label: 'π₁' },
      { a: 0, b: 1, axis: [0, 0, 1], label: 'π₂' },
    ],
    hybridOrbitals: [
      { atomIndex: 0, dir: [1, 0, 0] },
      { atomIndex: 0, dir: [-1, 0, 0] },
      { atomIndex: 1, dir: [-1, 0, 0] },
      { atomIndex: 1, dir: [1, 0, 0] },
    ],
    unhybridisedP: [
      { atomIndex: 0, axis: [0, 1, 0], label: '2py' },
      { atomIndex: 0, axis: [0, 0, 1], label: '2pz' },
      { atomIndex: 1, axis: [0, 1, 0], label: '2py' },
      { atomIndex: 1, axis: [0, 0, 1], label: '2pz' },
    ],
    stepNotes: [
      'Each carbon starts with one 2s and three 2p orbitals.',
      'One 2s and one 2p orbital mix into two linear sp orbitals at 180°; two 2p orbitals stay unhybridised.',
      'Head-on overlap forms 1 C–C σ bond and 2 C–H σ bonds (3 σ total).',
      'Two perpendicular pairs of unhybridised p orbitals overlap sideways to form 2 π bonds.',
    ],
  },
]

export function getHybridMolecule(id: HybridMoleculeId): HybridMolecule {
  return (
    HYBRIDISATION_MOLECULES.find((m) => m.id === id) ??
    HYBRIDISATION_MOLECULES[0]
  )
}
