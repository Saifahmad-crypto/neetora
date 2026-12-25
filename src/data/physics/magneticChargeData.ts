/**
 * Single source of truth for NCERT Class 12 Physics Ch 4
 * — Moving Charges and Magnetism (Lorentz force on a moving charge in uniform B).
 */

export interface MagneticParams {
  /** Charge in arbitrary units (e.g. micro-coulomb scale), non-zero */
  q: number
  /** Mass in arbitrary units */
  m: number
  /** Speed */
  v: number
  /** Magnetic field magnitude along +y */
  B: number
  /** Angle between v and B in degrees (0..180) */
  thetaDeg: number
}

export interface MagneticReadout {
  pathType: 'Straight line' | 'Circle' | 'Helix'
  radius: number
  period: number
  pitch: number
  omega: number
  vPar: number
  vPerp: number
}

export function computeMagneticReadout(p: MagneticParams): MagneticReadout {
  const safeQ = Math.abs(p.q) < 0.01 ? 1 : Math.abs(p.q)
  const theta = (p.thetaDeg * Math.PI) / 180
  const vPerp = p.v * Math.sin(theta)
  const vPar = p.v * Math.cos(theta)
  const omega = (safeQ * p.B) / p.m
  const period = (2 * Math.PI) / omega
  const radius = (p.m * vPerp) / (safeQ * p.B)
  const pitch = vPar * period

  const pathType: MagneticReadout['pathType'] =
    p.thetaDeg <= 3 || p.thetaDeg >= 177
      ? 'Straight line'
      : Math.abs(p.thetaDeg - 90) <= 3
        ? 'Circle'
        : 'Helix'

  return { pathType, radius, period, pitch, omega, vPar, vPerp }
}

export const MAGNETIC_CHARGE_NOTE =
  'Right-hand rule: point fingers along v, curl toward B — thumb points along v × B. For +q, F is along thumb; for −q, F is opposite.'
