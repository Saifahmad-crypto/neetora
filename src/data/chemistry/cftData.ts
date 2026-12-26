export type CftGeometry = 'octahedral' | 'tetrahedral'
export type CftField = 'weak' | 'strong'
export type CftOrbitalId = 'dxy' | 'dyz' | 'dxz' | 'dx2y2' | 'dz2'

export interface CftOrbitalSpec {
  id: CftOrbitalId
  label: string
  setOct: 't₂g' | 'eg'
  setTet: 't₂' | 'e'
  axisNoteOct: string
  axisNoteTet: string
}

export const CFT_ORBITALS: CftOrbitalSpec[] = [
  {
    id: 'dx2y2',
    label: 'dx²−y²',
    setOct: 'eg',
    setTet: 'e',
    axisNoteOct: 'Points directly along x & y axes — strong head-on repulsion with octahedral ligands (energy raised).',
    axisNoteTet: 'Points along axes, away from tetrahedral ligands — less repulsion (energy lowered).',
  },
  {
    id: 'dz2',
    label: 'dz²',
    setOct: 'eg',
    setTet: 'e',
    axisNoteOct: 'Points directly along z axis — strong head-on repulsion with octahedral ligands (energy raised).',
    axisNoteTet: 'Points along z axis, between tetrahedral ligands — less repulsion (energy lowered).',
  },
  {
    id: 'dxy',
    label: 'dxy',
    setOct: 't₂g',
    setTet: 't₂',
    axisNoteOct: 'Lies between x & y axes — less repulsion with axial octahedral ligands (energy lowered).',
    axisNoteTet: 'Points closer to tetrahedral ligand corners — greater repulsion (energy raised).',
  },
  {
    id: 'dyz',
    label: 'dyz',
    setOct: 't₂g',
    setTet: 't₂',
    axisNoteOct: 'Lies between y & z axes — less repulsion with axial octahedral ligands (energy lowered).',
    axisNoteTet: 'Points closer to tetrahedral ligand corners — greater repulsion (energy raised).',
  },
  {
    id: 'dxz',
    label: 'dxz',
    setOct: 't₂g',
    setTet: 't₂',
    axisNoteOct: 'Lies between x & z axes — less repulsion with axial octahedral ligands (energy lowered).',
    axisNoteTet: 'Points closer to tetrahedral ligand corners — greater repulsion (energy raised).',
  },
]

export interface CftElectronResult {
  lowerLabel: 't₂g' | 'e'
  upperLabel: 'eg' | 't₂'
  lowerSlots: 3 | 2
  upperSlots: 2 | 3
  lowerCounts: number[] // each 0, 1, or 2
  upperCounts: number[] // each 0, 1, or 2
  lowerTotal: number
  upperTotal: number
  unpaired: number
  magneticMomentBM: number
  cfseLabel: string
  configLabel: string
  spinLabel: string
}

export function computeCftFilling(
  geometry: CftGeometry,
  field: CftField,
  dCount: number,
): CftElectronResult {
  const n = Math.max(1, Math.min(10, Math.round(dCount)))
  const isOct = geometry === 'octahedral'
  // NCERT: Tetrahedral complexes are almost always high-spin (Δt = 4/9 Δo < P)
  const effectiveField: CftField = isOct ? field : 'weak'

  const lowerSlots = isOct ? 3 : 2
  const upperSlots = isOct ? 2 : 3
  const lowerArr = Array(lowerSlots).fill(0) as number[]
  const upperArr = Array(upperSlots).fill(0) as number[]

  let rem = n
  if (effectiveField === 'strong') {
    // Fill lower set completely (spin-paired) before occupying upper set
    for (let i = 0; i < lowerSlots && rem > 0; i++, rem--) lowerArr[i]++
    for (let i = 0; i < lowerSlots && rem > 0; i++, rem--) lowerArr[i]++
    for (let i = 0; i < upperSlots && rem > 0; i++, rem--) upperArr[i]++
    for (let i = 0; i < upperSlots && rem > 0; i++, rem--) upperArr[i]++
  } else {
    // Weak field / high spin: singly occupy ALL 5 orbitals first, then pair
    for (let i = 0; i < lowerSlots && rem > 0; i++, rem--) lowerArr[i]++
    for (let i = 0; i < upperSlots && rem > 0; i++, rem--) upperArr[i]++
    for (let i = 0; i < lowerSlots && rem > 0; i++, rem--) lowerArr[i]++
    for (let i = 0; i < upperSlots && rem > 0; i++, rem--) upperArr[i]++
  }

  const lowerTotal = lowerArr.reduce((s, v) => s + v, 0)
  const upperTotal = upperArr.reduce((s, v) => s + v, 0)
  const unpaired = [...lowerArr, ...upperArr].filter((v) => v === 1).length
  const magneticMomentBM = Math.sqrt(unpaired * (unpaired + 2))

  const cfseVal = isOct
    ? -0.4 * lowerTotal + 0.6 * upperTotal
    : -0.6 * lowerTotal + 0.4 * upperTotal
  const deltaSym = isOct ? 'Δ₀' : 'Δₜ'
  const cfseLabel = `${cfseVal.toFixed(1)} ${deltaSym}`

  const lowerLabel = isOct ? 't₂g' : 'e'
  const upperLabel = isOct ? 'eg' : 't₂'
  const configLabel = `${lowerLabel}${toSuperscript(lowerTotal)} ${upperLabel}${toSuperscript(upperTotal)}`

  const spinLabel =
    !isOct
      ? 'High spin (Δₜ < P)'
      : field === 'strong'
        ? 'Low spin (Δ₀ > P)'
        : 'High spin (Δ₀ < P)'

  return {
    lowerLabel,
    upperLabel,
    lowerSlots,
    upperSlots,
    lowerCounts: lowerArr,
    upperCounts: upperArr,
    lowerTotal,
    upperTotal,
    unpaired,
    magneticMomentBM,
    cfseLabel,
    configLabel,
    spinLabel,
  }
}

function toSuperscript(num: number): string {
  const map = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']
  return String(num)
    .split('')
    .map((ch) => map[Number(ch)] ?? ch)
    .join('')
}

export const CFT_NOTE =
  'Octahedral ligands approach along axes (raising eg by +0.6 Δ₀ and lowering t₂g by −0.4 Δ₀). Tetrahedral ligands approach between axes (Δₜ ≈ 4/9 Δ₀ < P, hence always high spin).'
