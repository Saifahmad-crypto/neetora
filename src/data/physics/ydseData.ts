export interface YdseParams {
  wavelengthNm: number // 400..700 nm
  slitSeparationMm: number // d in mm (0.2..1.2)
  screenDistanceM: number // D in m (0.5..2.0)
  pointYmm: number // y on screen in mm (-4.0..+4.0)
}

export interface YdseReadout {
  fringeWidthMm: number
  pathDiffNm: number
  pathDiffInLambda: number
  phaseDiffRad: number
  intensityNorm: number // 0..1
  fringeType: 'Bright fringe (maxima)' | 'Dark fringe (minima)' | 'Intermediate'
  orderLabel: string
  colorHex: string
}

/** Converts visible wavelength (400–700 nm) to a clean, realistic muted hex colour. */
export function wavelengthToHex(nm: number): string {
  const wl = Math.max(400, Math.min(700, nm))
  let r = 0
  let g = 0
  let b = 0

  if (wl < 440) {
    r = -(wl - 440) / (440 - 400)
    g = 0
    b = 1
  } else if (wl < 490) {
    r = 0
    g = (wl - 440) / (490 - 440)
    b = 1
  } else if (wl < 510) {
    r = 0
    g = 1
    b = -(wl - 510) / (510 - 490)
  } else if (wl < 580) {
    r = (wl - 510) / (580 - 510)
    g = 1
    b = 0
  } else if (wl < 645) {
    r = 1
    g = -(wl - 645) / (645 - 580)
    b = 0
  } else {
    r = 1
    g = 0
    b = 0
  }

  // Slightly soften peak saturation for Neetora's calm, studio palette
  const soften = (c: number) => Math.round((c * 0.82 + 0.1) * 255)
  const toHex = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')
  return `#${toHex(soften(r))}${toHex(soften(g))}${toHex(soften(b))}`
}

export function computeYdseReadout(params: YdseParams): YdseReadout {
  const lambdaM = params.wavelengthNm * 1e-9
  const dM = params.slitSeparationMm * 1e-3
  const DM = params.screenDistanceM
  const yM = params.pointYmm * 1e-3

  // β = λD / d (in mm)
  const fringeWidthMm = ((lambdaM * DM) / dM) * 1000

  // Exact path difference Δx = sqrt(D^2 + (y + d/2)^2) - sqrt(D^2 + (y - d/2)^2)
  const s1p = Math.hypot(DM, yM - dM / 2)
  const s2p = Math.hypot(DM, yM + dM / 2)
  const pathDiffM = Math.abs(s2p - s1p)
  const pathDiffNm = pathDiffM * 1e9
  const pathDiffInLambda = pathDiffNm / params.wavelengthNm
  const phaseDiffRad = 2 * Math.PI * pathDiffInLambda
  const intensityNorm = Math.pow(Math.cos(phaseDiffRad / 2), 2)

  const nearestInt = Math.round(pathDiffInLambda)
  const distToInt = Math.abs(pathDiffInLambda - nearestInt)
  const nearestHalf = Math.floor(pathDiffInLambda) + 0.5
  const distToHalf = Math.abs(pathDiffInLambda - nearestHalf)

  let fringeType: YdseReadout['fringeType'] = 'Intermediate'
  let orderLabel = `Δx ≈ ${pathDiffInLambda.toFixed(2)} λ`
  if (distToInt < 0.1) {
    fringeType = 'Bright fringe (maxima)'
    orderLabel = nearestInt === 0 ? 'Central maximum (n = 0)' : `n = ${nearestInt} bright`
  } else if (distToHalf < 0.1) {
    fringeType = 'Dark fringe (minima)'
    const nDark = Math.floor(pathDiffInLambda) + 1
    orderLabel = `${nDark}${nDark === 1 ? 'st' : nDark === 2 ? 'nd' : nDark === 3 ? 'rd' : 'th'} dark`
  }

  return {
    fringeWidthMm,
    pathDiffNm,
    pathDiffInLambda,
    phaseDiffRad,
    intensityNorm,
    fringeType,
    orderLabel,
    colorHex: wavelengthToHex(params.wavelengthNm),
  }
}

export const YDSE_NOTE =
  'Fringe width β = λD/d is equal for all bright and dark fringes. Constructive interference (bright): Δx = nλ. Destructive (dark): Δx = (2n − 1)λ/2.'
