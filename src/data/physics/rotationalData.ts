/**
 * Single source of truth for NCERT Class 11 Physics Ch 7
 * — Rolling without slipping down an inclined plane.
 */

export const GRAVITY = 9.8 // m/s^2

export interface RollingBodySpec {
  id: 'solid_sphere' | 'disc' | 'hollow_sphere' | 'ring'
  name: string
  shortLabel: string
  iFormula: string
  /** Dimensionless factor k^2 / R^2 = I / (MR^2) */
  kFactor: number
  rank: 1 | 2 | 3 | 4
  colorLight: string
  colorDark: string
}

export const ROLLING_BODIES: RollingBodySpec[] = [
  {
    id: 'solid_sphere',
    name: 'Solid sphere',
    shortLabel: 'Solid',
    iFormula: '(2/5)MR²',
    kFactor: 0.4,
    rank: 1,
    colorLight: '#087F70',
    colorDark: '#20A889',
  },
  {
    id: 'disc',
    name: 'Disc',
    shortLabel: 'Disc',
    iFormula: '(1/2)MR²',
    kFactor: 0.5,
    rank: 2,
    colorLight: '#5B758C',
    colorDark: '#7490A8',
  },
  {
    id: 'hollow_sphere',
    name: 'Hollow sphere',
    shortLabel: 'Hollow',
    iFormula: '(2/3)MR²',
    kFactor: 2 / 3,
    rank: 3,
    colorLight: '#C48A5A',
    colorDark: '#D49A6A',
  },
  {
    id: 'ring',
    name: 'Ring',
    shortLabel: 'Ring',
    iFormula: 'MR²',
    kFactor: 1.0,
    rank: 4,
    colorLight: '#B8645B',
    colorDark: '#C97A71',
  },
]

export function computeRollingStats(
  body: RollingBodySpec,
  inclineDeg: number,
  lengthM: number,
) {
  const rad = (inclineDeg * Math.PI) / 180
  const accel = (GRAVITY * Math.sin(rad)) / (1 + body.kFactor)
  const finishTime = Math.sqrt((2 * lengthM) / Math.max(accel, 1e-4))
  return { accel, finishTime }
}

export const ROTATIONAL_NOTE =
  'Because I/MR² depends only on shape (not on mass M or radius R), changing M or R never alters acceleration or the finishing order: Solid sphere → Disc → Hollow sphere → Ring.'
