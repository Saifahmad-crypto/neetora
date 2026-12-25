/**
 * Single source of truth for NCERT Class 11 Chemical Bonding & Molecular Structure
 * VSEPR geometries. Verify bond angles, hybridisation, and examples directly here.
 */

export type Vec3 = [number, number, number]

export interface AngleArcDef {
  /** Indices into bondVectors defining the angle vertex arms */
  pair: [number, number]
  label: string
}

export interface VseprEntry {
  id: string
  bondPairs: number
  lonePairs: number
  stericNumber: number
  shapeName: string
  electronGeometry: string
  hybridisation: string
  bondAngle: string
  example: string
  centralAtom: string
  outerAtom: string
  angleArcs: AngleArcDef[]
  /** Normalized unit vectors pointing from central atom to each bonded atom */
  bondVectors: Vec3[]
  /** Normalized unit vectors pointing from central atom to each lone-pair lobe */
  lonePairVectors: Vec3[]
  note: string
}

/** Distinct muted matte colours per element symbol (no neon, no glow). */
export const ELEMENT_COLORS: Record<string, { fill: string; text: string }> = {
  H: { fill: '#E4E9E6', text: '#171B1A' },
  Be: { fill: '#8FA397', text: '#111815' },
  B: { fill: '#C59A84', text: '#171B1A' },
  C: { fill: '#4A524F', text: '#F1F5F2' },
  N: { fill: '#5B758C', text: '#F1F5F2' },
  O: { fill: '#B8645B', text: '#F1F5F2' },
  F: { fill: '#7FA589', text: '#111815' },
  P: { fill: '#C48A5A', text: '#171B1A' },
  S: { fill: '#C5AA5E', text: '#171B1A' },
  Cl: { fill: '#6F9574', text: '#F1F5F2' },
  Br: { fill: '#8F5B4F', text: '#F1F5F2' },
  Xe: { fill: '#6D828C', text: '#F1F5F2' },
}

const TETRA_A: Vec3 = [0, 1, 0]
const TETRA_B: Vec3 = [0.9428, -0.3333, 0]
const TETRA_C: Vec3 = [-0.4714, -0.3333, 0.8165]
const TETRA_D: Vec3 = [-0.4714, -0.3333, -0.8165]

const TBP_AX_TOP: Vec3 = [0, 1, 0]
const TBP_AX_BOT: Vec3 = [0, -1, 0]
const TBP_EQ_1: Vec3 = [1, 0, 0]
const TBP_EQ_2: Vec3 = [-0.5, 0, 0.866]
const TBP_EQ_3: Vec3 = [-0.5, 0, -0.866]

const OCT_PX: Vec3 = [1, 0, 0]
const OCT_NX: Vec3 = [-1, 0, 0]
const OCT_PY: Vec3 = [0, 1, 0]
const OCT_NY: Vec3 = [0, -1, 0]
const OCT_PZ: Vec3 = [0, 0, 1]
const OCT_NZ: Vec3 = [0, 0, -1]

export const VSEPR_ENTRIES: VseprEntry[] = [
  // Steric Number 2 (sp)
  {
    id: '2-0',
    bondPairs: 2,
    lonePairs: 0,
    stericNumber: 2,
    shapeName: 'Linear',
    electronGeometry: 'Linear',
    hybridisation: 'sp',
    bondAngle: '180°',
    example: 'BeCl₂',
    centralAtom: 'Be',
    outerAtom: 'Cl',
    angleArcs: [{ pair: [0, 1], label: '180°' }],
    bondVectors: [
      [-1, 0, 0],
      [1, 0, 0],
    ],
    lonePairVectors: [],
    note: 'Two bond pairs stay opposite each other to minimise repulsion.',
  },

  // Steric Number 3 (sp2)
  {
    id: '3-0',
    bondPairs: 3,
    lonePairs: 0,
    stericNumber: 3,
    shapeName: 'Trigonal planar',
    electronGeometry: 'Trigonal planar',
    hybridisation: 'sp²',
    bondAngle: '120°',
    example: 'BF₃',
    centralAtom: 'B',
    outerAtom: 'F',
    angleArcs: [{ pair: [0, 1], label: '120°' }],
    bondVectors: [
      [0, 1, 0],
      [0.866, -0.5, 0],
      [-0.866, -0.5, 0],
    ],
    lonePairVectors: [],
    note: 'All three bonds lie in a single plane at equal 120° angles.',
  },
  {
    id: '2-1',
    bondPairs: 2,
    lonePairs: 1,
    stericNumber: 3,
    shapeName: 'Bent (V-shape)',
    electronGeometry: 'Trigonal planar',
    hybridisation: 'sp²',
    bondAngle: '<120° (119.5°)',
    example: 'SO₂',
    centralAtom: 'S',
    outerAtom: 'O',
    angleArcs: [{ pair: [0, 1], label: '119.5°' }],
    bondVectors: [
      [0.8616, -0.5075, 0],
      [-0.8616, -0.5075, 0],
    ],
    lonePairVectors: [[0, 1, 0]],
    note: 'Lone pair–bond pair repulsion compresses the bond angle slightly below 120°.',
  },

  // Steric Number 4 (sp3)
  {
    id: '4-0',
    bondPairs: 4,
    lonePairs: 0,
    stericNumber: 4,
    shapeName: 'Tetrahedral',
    electronGeometry: 'Tetrahedral',
    hybridisation: 'sp³',
    bondAngle: '109.5°',
    example: 'CH₄',
    centralAtom: 'C',
    outerAtom: 'H',
    angleArcs: [{ pair: [0, 1], label: '109.5°' }],
    bondVectors: [TETRA_A, TETRA_B, TETRA_C, TETRA_D],
    lonePairVectors: [],
    note: 'Symmetrical 3D arrangement with four equivalent bond angles.',
  },
  {
    id: '3-1',
    bondPairs: 3,
    lonePairs: 1,
    stericNumber: 4,
    shapeName: 'Trigonal pyramidal',
    electronGeometry: 'Tetrahedral',
    hybridisation: 'sp³',
    bondAngle: '107°',
    example: 'NH₃',
    centralAtom: 'N',
    outerAtom: 'H',
    angleArcs: [{ pair: [0, 1], label: '107°' }],
    bondVectors: [TETRA_B, TETRA_C, TETRA_D],
    lonePairVectors: [TETRA_A],
    note: 'One lone pair pushes the three N–H bonds down, reducing the angle from 109.5° to 107°.',
  },
  {
    id: '2-2',
    bondPairs: 2,
    lonePairs: 2,
    stericNumber: 4,
    shapeName: 'Bent (V-shape)',
    electronGeometry: 'Tetrahedral',
    hybridisation: 'sp³',
    bondAngle: '104.5°',
    example: 'H₂O',
    centralAtom: 'O',
    outerAtom: 'H',
    angleArcs: [{ pair: [0, 1], label: '104.5°' }],
    bondVectors: [
      [0.7907, -0.6122, 0],
      [-0.7907, -0.6122, 0],
    ],
    lonePairVectors: [
      [0, 0.5774, 0.8165],
      [0, 0.5774, -0.8165],
    ],
    note: 'Two lone pairs exert stronger repulsion (LP–LP > LP–BP > BP–BP), compressing H–O–H to 104.5°.',
  },

  // Steric Number 5 (sp3d)
  {
    id: '5-0',
    bondPairs: 5,
    lonePairs: 0,
    stericNumber: 5,
    shapeName: 'Trigonal bipyramidal',
    electronGeometry: 'Trigonal bipyramidal',
    hybridisation: 'sp³d',
    bondAngle: '120° (eq), 90° (ax)',
    example: 'PCl₅',
    centralAtom: 'P',
    outerAtom: 'Cl',
    angleArcs: [
      { pair: [0, 2], label: '90°' },
      { pair: [2, 3], label: '120°' },
    ],
    bondVectors: [TBP_AX_TOP, TBP_AX_BOT, TBP_EQ_1, TBP_EQ_2, TBP_EQ_3],
    lonePairVectors: [],
    note: 'Axial bonds experience more repulsion and are slightly longer than equatorial bonds.',
  },
  {
    id: '4-1',
    bondPairs: 4,
    lonePairs: 1,
    stericNumber: 5,
    shapeName: 'See-saw',
    electronGeometry: 'Trigonal bipyramidal',
    hybridisation: 'sp³d',
    bondAngle: '~102° (eq), ~173° (ax)',
    example: 'SF₄',
    centralAtom: 'S',
    outerAtom: 'F',
    angleArcs: [
      { pair: [2, 3], label: '~102°' },
      { pair: [0, 1], label: '~173°' },
    ],
    bondVectors: [TBP_AX_TOP, TBP_AX_BOT, TBP_EQ_2, TBP_EQ_3],
    lonePairVectors: [TBP_EQ_1],
    note: 'The lone pair occupies an equatorial position where there are fewer 90° repulsions.',
  },
  {
    id: '3-2',
    bondPairs: 3,
    lonePairs: 2,
    stericNumber: 5,
    shapeName: 'T-shaped',
    electronGeometry: 'Trigonal bipyramidal',
    hybridisation: 'sp³d',
    bondAngle: '~87.5°',
    example: 'ClF₃',
    centralAtom: 'Cl',
    outerAtom: 'F',
    angleArcs: [{ pair: [0, 2], label: '~87.5°' }],
    bondVectors: [TBP_AX_TOP, TBP_AX_BOT, TBP_EQ_1],
    lonePairVectors: [TBP_EQ_2, TBP_EQ_3],
    note: 'Both lone pairs occupy equatorial positions, bending the axial F–Cl–F bonds slightly inward.',
  },
  {
    id: '2-3',
    bondPairs: 2,
    lonePairs: 3,
    stericNumber: 5,
    shapeName: 'Linear',
    electronGeometry: 'Trigonal bipyramidal',
    hybridisation: 'sp³d',
    bondAngle: '180°',
    example: 'XeF₂',
    centralAtom: 'Xe',
    outerAtom: 'F',
    angleArcs: [{ pair: [0, 1], label: '180°' }],
    bondVectors: [TBP_AX_TOP, TBP_AX_BOT],
    lonePairVectors: [TBP_EQ_1, TBP_EQ_2, TBP_EQ_3],
    note: 'Three lone pairs occupy the equatorial triangle symmetrically, leaving the two bonds linear.',
  },

  // Steric Number 6 (sp3d2)
  {
    id: '6-0',
    bondPairs: 6,
    lonePairs: 0,
    stericNumber: 6,
    shapeName: 'Octahedral',
    electronGeometry: 'Octahedral',
    hybridisation: 'sp³d²',
    bondAngle: '90°',
    example: 'SF₆',
    centralAtom: 'S',
    outerAtom: 'F',
    angleArcs: [{ pair: [2, 0], label: '90°' }],
    bondVectors: [OCT_PX, OCT_NX, OCT_PY, OCT_NY, OCT_PZ, OCT_NZ],
    lonePairVectors: [],
    note: 'All six positions are equivalent with 90° angles between adjacent bonds.',
  },
  {
    id: '5-1',
    bondPairs: 5,
    lonePairs: 1,
    stericNumber: 6,
    shapeName: 'Square pyramidal',
    electronGeometry: 'Octahedral',
    hybridisation: 'sp³d²',
    bondAngle: '~84.8° / 90°',
    example: 'BrF₅',
    centralAtom: 'Br',
    outerAtom: 'F',
    angleArcs: [
      { pair: [0, 1], label: '~84.8°' },
      { pair: [1, 3], label: '90°' },
    ],
    bondVectors: [OCT_PY, OCT_PX, OCT_NX, OCT_PZ, OCT_NZ],
    lonePairVectors: [OCT_NY],
    note: 'One lone pair sits opposite the apical bond, slightly pushing the basal bonds upward.',
  },
  {
    id: '4-2',
    bondPairs: 4,
    lonePairs: 2,
    stericNumber: 6,
    shapeName: 'Square planar',
    electronGeometry: 'Octahedral',
    hybridisation: 'sp³d²',
    bondAngle: '90°',
    example: 'XeF₄',
    centralAtom: 'Xe',
    outerAtom: 'F',
    angleArcs: [{ pair: [0, 2], label: '90°' }],
    bondVectors: [OCT_PX, OCT_NX, OCT_PZ, OCT_NZ],
    lonePairVectors: [OCT_PY, OCT_NY],
    note: 'Two lone pairs stay trans (180° apart) to minimise LP–LP repulsion, leaving four coplanar bonds.',
  },
]

export const VALID_BOND_PAIRS = [2, 3, 4, 5, 6] as const

export function getValidLonePairsForBondPairs(bp: number): number[] {
  return VSEPR_ENTRIES.filter((e) => e.bondPairs === bp)
    .map((e) => e.lonePairs)
    .sort((a, b) => a - b)
}

export function getVseprEntry(bp: number, lp: number): VseprEntry | undefined {
  return VSEPR_ENTRIES.find((e) => e.bondPairs === bp && e.lonePairs === lp)
}
