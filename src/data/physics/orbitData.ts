export type OrbitType = 'fall' | 'circular' | 'elliptical' | 'escape'

export interface OrbitReadout {
  type: OrbitType
  label: string
  vRatio: number // v / v_o
  eccentricity: number
  semiMajorNorm: number // in units of r0
  periodMin: number | null // null for fall / escape
  keNorm: number // in units of GMm/r0
  peNorm: number // -1 at r0
  totalENorm: number
  vKmS: number
}

export const EARTH_VO_KMS = 7.91 // low-orbit circular speed ~ sqrt(GM/R)
export const EARTH_VE_KMS = 11.19 // escape speed ~ sqrt(2) * v_o
export const EARTH_T0_MIN = 84.5 // low-orbit period ~ 2*pi*sqrt(R^3/GM)

export function computeOrbitReadout(vRatioRaw: number): OrbitReadout {
  const vRatio = Math.max(0.4, Math.min(1.65, vRatioRaw))
  const vKmS = vRatio * EARTH_VO_KMS
  const keNorm = 0.5 * vRatio * vRatio
  const peNorm = -1.0
  const totalENorm = keNorm + peNorm

  // Specific angular momentum h = r0 * v (perpendicular launch at periapsis/apoapsis)
  // Using dimensionless energy eps = vRatio^2 / 2 - 1
  if (vRatio >= Math.SQRT2 - 0.015) {
    const e = Math.max(1.0, Math.abs(vRatio * vRatio - 1))
    return {
      type: 'escape',
      label: vRatio > Math.SQRT2 + 0.05 ? 'Hyperbolic Escape' : 'Parabolic Escape',
      vRatio,
      eccentricity: e,
      semiMajorNorm: Infinity,
      periodMin: null,
      keNorm,
      peNorm,
      totalENorm,
      vKmS,
    }
  }

  if (Math.abs(vRatio - 1.0) < 0.03) {
    return {
      type: 'circular',
      label: 'Circular Orbit',
      vRatio,
      eccentricity: 0,
      semiMajorNorm: 1.0,
      periodMin: EARTH_T0_MIN,
      keNorm,
      peNorm,
      totalENorm,
      vKmS,
    }
  }

  if (vRatio < 0.78) {
    return {
      type: 'fall',
      label: 'Sub-orbital (Falls back)',
      vRatio,
      eccentricity: Math.max(0.35, 1 - vRatio * vRatio),
      semiMajorNorm: 1 / (2 - vRatio * vRatio),
      periodMin: null,
      keNorm,
      peNorm,
      totalENorm,
      vKmS,
    }
  }

  const a = 1 / Math.max(0.08, 2 - vRatio * vRatio)
  const e = Math.abs(vRatio * vRatio - 1)
  const periodMin = EARTH_T0_MIN * Math.pow(a, 1.5)
  return {
    type: 'elliptical',
    label: 'Elliptical Orbit',
    vRatio,
    eccentricity: e,
    semiMajorNorm: a,
    periodMin,
    keNorm,
    peNorm,
    totalENorm,
    vKmS,
  }
}

export const ORBIT_NOTE =
  'Circular orbital speed v₀ = √(GM/r) (≈ 7.9 km/s near Earth). Escape speed vₑ = √(2GM/r) = √2 v₀ (≈ 11.2 km/s). By Kepler’s 2nd law, the radius vector sweeps equal areas in equal times (dA/dt = constant).'
