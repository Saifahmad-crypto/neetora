export type RayOpticsTab =
  | 'convex-lens'
  | 'concave-lens'
  | 'convex-mirror'
  | 'concave-mirror'
  | 'prism'

export interface OpticsReadout {
  isLens: boolean
  formulaText: string
  u: number
  f: number
  v: number | null // null => image at infinity
  magnification: number | null
  imageHeight: number | null
  nature: string
  sizeLabel: string
  orientationLabel: string
  isVirtual: boolean
  atInfinity: boolean
}

export interface PrismRayResult {
  iDeg: number
  r1Deg: number
  r2Deg: number
  eDeg: number | null // null => total internal reflection
  deviationDeg: number | null
  tir: boolean
}

export interface PrismSpectrumBand {
  name: string
  short: string
  n: number
  color: string
  result: PrismRayResult
}

export const RAY_OPTICS_TABS: { id: RayOpticsTab; label: string; shortLabel: string }[] = [
  { id: 'convex-lens', label: 'Convex Lens', shortLabel: 'Convex L.' },
  { id: 'concave-lens', label: 'Concave Lens', shortLabel: 'Concave L.' },
  { id: 'convex-mirror', label: 'Convex Mirror', shortLabel: 'Convex M.' },
  { id: 'concave-mirror', label: 'Concave Mirror', shortLabel: 'Concave M.' },
  { id: 'prism', label: 'Prism', shortLabel: 'Prism' },
]

export const PRISM_ANGLE_DEG = 60
export const PRISM_MEAN_N = 1.52

export const SPECTRUM_BANDS: { name: string; short: string; n: number; color: string }[] = [
  { name: 'Red', short: 'R', n: 1.513, color: '#C8524A' },
  { name: 'Orange', short: 'O', n: 1.516, color: '#D08048' },
  { name: 'Yellow', short: 'Y', n: 1.520, color: '#C8A94A' },
  { name: 'Green', short: 'G', n: 1.524, color: '#4F9A6E' },
  { name: 'Blue', short: 'B', n: 1.531, color: '#4E7FB0' },
  { name: 'Indigo', short: 'I', n: 1.536, color: '#5862A4' },
  { name: 'Violet', short: 'V', n: 1.542, color: '#7D5BA0' },
]

export function getFocalLength(tab: Exclude<RayOpticsTab, 'prism'>, absF = 2.0): number {
  switch (tab) {
    case 'convex-lens':
    case 'convex-mirror':
      return Math.abs(absF)
    case 'concave-lens':
    case 'concave-mirror':
      return -Math.abs(absF)
  }
}

export function isLensTab(tab: RayOpticsTab): boolean {
  return tab === 'convex-lens' || tab === 'concave-lens'
}

export function computeOpticsReadout(
  tab: Exclude<RayOpticsTab, 'prism'>,
  objectDistAbs: number,
  objectHeight = 1.0,
  absF = 2.0,
): OpticsReadout {
  const isLens = isLensTab(tab)
  const u = -Math.max(0.4, objectDistAbs) // NCERT sign convention: object on left => u < 0
  const f = getFocalLength(tab, absF)
  const formulaText = isLens ? '1/v − 1/u = 1/f' : '1/v + 1/u = 1/f'

  const invV = isLens ? 1 / f + 1 / u : 1 / f - 1 / u
  if (Math.abs(invV) < 0.015) {
    return {
      isLens,
      formulaText,
      u,
      f,
      v: null,
      magnification: null,
      imageHeight: null,
      nature: 'Real (at ∞)',
      sizeLabel: 'Highly enlarged',
      orientationLabel: 'Inverted',
      isVirtual: false,
      atInfinity: true,
    }
  }

  const v = 1 / invV
  const m = isLens ? v / u : -v / u
  const imageHeight = m * objectHeight
  const isVirtual = isLens ? v < 0 : v > 0
  const absM = Math.abs(m)

  const sizeLabel =
    Math.abs(absM - 1) < 0.08
      ? 'Same size'
      : absM > 1
        ? 'Magnified'
        : 'Diminished'

  const orientationLabel = m >= 0 ? 'Erect' : 'Inverted'
  const nature = isVirtual ? 'Virtual' : 'Real'

  return {
    isLens,
    formulaText,
    u,
    f,
    v,
    magnification: m,
    imageHeight,
    nature,
    sizeLabel,
    orientationLabel,
    isVirtual,
    atInfinity: false,
  }
}

export function computePrismRay(
  iDeg: number,
  n = PRISM_MEAN_N,
  angleADeg = PRISM_ANGLE_DEG,
): PrismRayResult {
  const iRad = (iDeg * Math.PI) / 180
  const sinR1 = Math.sin(iRad) / n
  const r1Rad = Math.asin(Math.max(-1, Math.min(1, sinR1)))
  const r1Deg = (r1Rad * 180) / Math.PI
  const r2Deg = angleADeg - r1Deg
  const r2Rad = (r2Deg * Math.PI) / 180
  const sinE = n * Math.sin(r2Rad)

  if (Math.abs(sinE) > 1) {
    return {
      iDeg,
      r1Deg,
      r2Deg,
      eDeg: null,
      deviationDeg: null,
      tir: true,
    }
  }

  const eDeg = (Math.asin(sinE) * 180) / Math.PI
  const deviationDeg = iDeg + eDeg - angleADeg
  return {
    iDeg,
    r1Deg,
    r2Deg,
    eDeg,
    deviationDeg,
    tir: false,
  }
}

export function computePrismMinimumDeviation(
  n = PRISM_MEAN_N,
  angleADeg = PRISM_ANGLE_DEG,
): { iMinDeg: number; deltaMinDeg: number } {
  const aRad = (angleADeg * Math.PI) / 180
  const sinHalf = Math.min(1, n * Math.sin(aRad / 2))
  const iMinDeg = (Math.asin(sinHalf) * 180) / Math.PI
  const deltaMinDeg = 2 * iMinDeg - angleADeg
  return { iMinDeg, deltaMinDeg }
}

export function computePrismSpectrum(
  iDeg: number,
  angleADeg = PRISM_ANGLE_DEG,
): PrismSpectrumBand[] {
  return SPECTRUM_BANDS.map((band) => ({
    ...band,
    result: computePrismRay(iDeg, band.n, angleADeg),
  }))
}

export const RAY_OPTICS_SIGN_NOTE =
  'NCERT Sign Convention: Distances are measured from the pole (P) or optical centre (O). Incident light travels left to right (+x), so u is negative. Heights above the principal axis are positive.'

export const PRISM_NOTE =
  'At minimum deviation (δₘ), i = e and r₁ = r₂ = A/2. Refracted ray inside the prism runs parallel to the base. Shorter wavelengths (violet) bend more than longer wavelengths (red).'
