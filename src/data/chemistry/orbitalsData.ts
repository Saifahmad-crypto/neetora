/**
 * Single source of truth for NCERT Class 11 Chemistry Ch 2 — Atomic Orbitals
 * (1s, 2s, three 2p, five 3d). Angular nodes = l, Radial nodes = n - l - 1.
 */

export type OrbitalId =
  | '1s'
  | '2s'
  | '2px'
  | '2py'
  | '2pz'
  | '3dxy'
  | '3dyz'
  | '3dxz'
  | '3dx2y2'
  | '3dz2'

export interface OrbitalSpec {
  id: OrbitalId
  label: string
  group: 's' | '2p' | '3d'
  n: number
  l: number
  possibleM: string
  angularNodes: number
  radialNodes: number
  nodalSummary: string
  supportsCutaway?: boolean
}

export const BOUNDARY_SURFACE_NOTE =
  'Shapes show boundary surfaces (where the probability of finding an electron is ~90%) — they are not fixed orbital paths.'

export const ATOMIC_ORBITALS: OrbitalSpec[] = [
  {
    id: '1s',
    label: '1s',
    group: 's',
    n: 1,
    l: 0,
    possibleM: '0',
    angularNodes: 0,
    radialNodes: 0,
    nodalSummary: 'Spherically symmetrical with no nodal planes or radial nodes.',
  },
  {
    id: '2s',
    label: '2s',
    group: 's',
    n: 2,
    l: 0,
    possibleM: '0',
    angularNodes: 0,
    radialNodes: 1,
    supportsCutaway: true,
    nodalSummary: 'Use Cutaway view to see the inner phase core and the 1 spherical radial node separating inner and outer regions.',
  },
  {
    id: '2px',
    label: '2pₓ',
    group: '2p',
    n: 2,
    l: 1,
    possibleM: '−1, 0, +1',
    angularNodes: 1,
    radialNodes: 0,
    nodalSummary: 'Lobes lie along the x-axis. Nodal plane: yz-plane.',
  },
  {
    id: '2py',
    label: '2pᵧ',
    group: '2p',
    n: 2,
    l: 1,
    possibleM: '−1, 0, +1',
    angularNodes: 1,
    radialNodes: 0,
    nodalSummary: 'Lobes lie along the y-axis. Nodal plane: xz-plane.',
  },
  {
    id: '2pz',
    label: '2p_z',
    group: '2p',
    n: 2,
    l: 1,
    possibleM: '−1, 0, +1',
    angularNodes: 1,
    radialNodes: 0,
    nodalSummary: 'Lobes lie along the z-axis. Nodal plane: xy-plane.',
  },
  {
    id: '3dxy',
    label: '3dₓᵧ',
    group: '3d',
    n: 3,
    l: 2,
    possibleM: '−2, −1, 0, +1, +2',
    angularNodes: 2,
    radialNodes: 0,
    nodalSummary: 'Four cloverleaf lobes between x and y axes. Nodal planes: xz and yz.',
  },
  {
    id: '3dyz',
    label: '3dᵧ_z',
    group: '3d',
    n: 3,
    l: 2,
    possibleM: '−2, −1, 0, +1, +2',
    angularNodes: 2,
    radialNodes: 0,
    nodalSummary: 'Four cloverleaf lobes between y and z axes. Nodal planes: xy and xz.',
  },
  {
    id: '3dxz',
    label: '3dₓ_z',
    group: '3d',
    n: 3,
    l: 2,
    possibleM: '−2, −1, 0, +1, +2',
    angularNodes: 2,
    radialNodes: 0,
    nodalSummary: 'Four cloverleaf lobes between x and z axes. Nodal planes: xy and yz.',
  },
  {
    id: '3dx2y2',
    label: '3dₓ²−ᵧ²',
    group: '3d',
    n: 3,
    l: 2,
    possibleM: '−2, −1, 0, +1, +2',
    angularNodes: 2,
    radialNodes: 0,
    nodalSummary: 'Four lobes pointing directly along the x and y axes. Nodal planes at 45° (x = ±y).',
  },
  {
    id: '3dz2',
    label: '3d_z²',
    group: '3d',
    n: 3,
    l: 2,
    possibleM: '−2, −1, 0, +1, +2',
    angularNodes: 2,
    radialNodes: 0,
    nodalSummary: 'Two lobes along the z-axis plus a doughnut ring in the xy-plane; 2 conical nodal surfaces.',
  },
]

export function getOrbitalSpec(id: OrbitalId): OrbitalSpec {
  return ATOMIC_ORBITALS.find((o) => o.id === id) ?? ATOMIC_ORBITALS[0]
}
