/**
 * Single source of truth for NCERT Class 12 Chemistry — Coordination Compounds
 * (Geometries & Isomers). Verify oxidation states, CN, hybridisation, and notes here.
 */

export type Vec3 = [number, number, number]
export type CoordTab = 'geometries' | 'isomers'
export type CoordGeometryId = 'nico4' | 'nicn4' | 'conh36' | 'cof6'
export type CoordIsomerId = 'pt_cis_trans' | 'co_cis_trans' | 'co_fac_mer' | 'co_en3_optical'

export interface CoordGeometrySpec {
  id: CoordGeometryId
  formula: string
  metal: string
  ligand: string
  geometry: string
  hybridisation: string
  coordinationNumber: number
  oxidationState: string
  magnetic: string
  ligandPositions: Vec3[]
  note: string
}

export interface CoordIsomerSpec {
  id: CoordIsomerId
  formula: string
  metal: string
  ligands: string
  coordinationNumber: number
  oxidationState: string
  leftLabel: string
  rightLabel: string
  highlightNote: string
  note: string
}

const TETRA: Vec3[] = [
  [0, 1, 0],
  [0.9428, -0.3333, 0],
  [-0.4714, -0.3333, 0.8165],
  [-0.4714, -0.3333, -0.8165],
]

const SQ_PLANAR: Vec3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 0, 1],
  [0, 0, -1],
]

export const OCTA_DIRS: Vec3[] = [
  [1, 0, 0], // 0: +x
  [-1, 0, 0], // 1: -x
  [0, 1, 0], // 2: +y
  [0, -1, 0], // 3: -y
  [0, 0, 1], // 4: +z
  [0, 0, -1], // 5: -z
]

export const COORD_GEOMETRIES: CoordGeometrySpec[] = [
  {
    id: 'nico4',
    formula: '[Ni(CO)₄]',
    metal: 'Ni',
    ligand: 'CO',
    geometry: 'Tetrahedral',
    hybridisation: 'sp³',
    coordinationNumber: 4,
    oxidationState: '0',
    magnetic: 'Diamagnetic',
    ligandPositions: TETRA,
    note: 'CO is a strong field ligand that pairs the 3d⁸ 4s² electrons into 3d¹⁰, leaving 4s and 4p for sp³ tetrahedral hybridisation.',
  },
  {
    id: 'nicn4',
    formula: '[Ni(CN)₄]²⁻',
    metal: 'Ni',
    ligand: 'CN⁻',
    geometry: 'Square planar',
    hybridisation: 'dsp²',
    coordinationNumber: 4,
    oxidationState: '+2',
    magnetic: 'Diamagnetic',
    ligandPositions: SQ_PLANAR,
    note: 'CN⁻ forces pairing of Ni²⁺ (3d⁸) electrons, vacating one 3d orbital for dsp² square planar geometry.',
  },
  {
    id: 'conh36',
    formula: '[Co(NH₃)₆]³⁺',
    metal: 'Co',
    ligand: 'NH₃',
    geometry: 'Octahedral',
    hybridisation: 'd²sp³',
    coordinationNumber: 6,
    oxidationState: '+3',
    magnetic: 'Diamagnetic (inner orbital)',
    ligandPositions: OCTA_DIRS,
    note: 'NH₃ pairs Co³⁺ (3d⁶) electrons so two inner 3d orbitals participate in d²sp³ octahedral bonding.',
  },
  {
    id: 'cof6',
    formula: '[CoF₆]³⁻',
    metal: 'Co',
    ligand: 'F⁻',
    geometry: 'Octahedral',
    hybridisation: 'sp³d²',
    coordinationNumber: 6,
    oxidationState: '+3',
    magnetic: 'Paramagnetic (outer orbital)',
    ligandPositions: OCTA_DIRS,
    note: 'F⁻ is a weak field ligand, so 3d electrons stay unpaired and outer 4d orbitals form sp³d² hybridisation.',
  },
]

export const COORD_ISOMERS: CoordIsomerSpec[] = [
  {
    id: 'pt_cis_trans',
    formula: '[Pt(NH₃)₂Cl₂]',
    metal: 'Pt',
    ligands: '2 NH₃, 2 Cl⁻',
    coordinationNumber: 4,
    oxidationState: '+2',
    leftLabel: 'cis',
    rightLabel: 'trans',
    highlightNote: 'Highlighted: Cl–Cl distance (90° adjacent vs 180° opposite).',
    note: 'Square planar MA₂B₂ complex. cis-[Pt(NH₃)₂Cl₂] (cisplatin) has identical ligands adjacent (90°); trans has them opposite (180°).',
  },
  {
    id: 'co_cis_trans',
    formula: '[Co(NH₃)₄Cl₂]⁺',
    metal: 'Co',
    ligands: '4 NH₃, 2 Cl⁻',
    coordinationNumber: 6,
    oxidationState: '+3',
    leftLabel: 'cis',
    rightLabel: 'trans',
    highlightNote: 'Highlighted: Cl–Cl positions (90° cis vs 180° trans).',
    note: 'Octahedral MA₄B₂ complex. The two Cl⁻ ligands occupy adjacent corners (90°) in cis and opposite corners (180°) in trans.',
  },
  {
    id: 'co_fac_mer',
    formula: '[Co(NH₃)₃Cl₃]',
    metal: 'Co',
    ligands: '3 NH₃, 3 Cl⁻',
    coordinationNumber: 6,
    oxidationState: '+3',
    leftLabel: 'fac',
    rightLabel: 'mer',
    highlightNote: 'Highlighted: 3 Cl⁻ triangle (octahedral face vs meridian plane).',
    note: 'In fac (facial), all three Cl⁻ ligands lie on one triangular face (90° apart). In mer (meridional), they span a plane including a 180° trans pair.',
  },
  {
    id: 'co_en3_optical',
    formula: '[Co(en)₃]³⁺',
    metal: 'Co',
    ligands: '3 en (bidentate)',
    coordinationNumber: 6,
    oxidationState: '+3',
    leftLabel: 'Object',
    rightLabel: 'Mirror image',
    highlightNote: 'Each curved bridge is a bidentate ethylenediamine (en) ring.',
    note: 'The three chelate rings of [Co(en)₃]³⁺ form a chiral propeller structure whose mirror image is non-superimposable.',
  },
]

export function getCoordGeometry(id: CoordGeometryId): CoordGeometrySpec {
  return COORD_GEOMETRIES.find((g) => g.id === id) ?? COORD_GEOMETRIES[0]
}

export function getCoordIsomer(id: CoordIsomerId): CoordIsomerSpec {
  return COORD_ISOMERS.find((i) => i.id === id) ?? COORD_ISOMERS[0]
}
