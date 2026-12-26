export const EM_SPEED_OF_LIGHT = 3.0e8 // m/s

export type EmBandId =
  | 'radio'
  | 'microwave'
  | 'infrared'
  | 'visible'
  | 'uv'
  | 'xray'
  | 'gamma'

export interface EmBand {
  id: EmBandId
  name: string
  minExp: number // log10(nu in Hz)
  maxExp: number
  sampleExp: number
  wavelengthRange: string
  freqRange: string
  uses: string
  detection: string
  swatch: string
}

export const EM_SPECTRUM_BANDS: EmBand[] = [
  {
    id: 'radio',
    name: 'Radio waves',
    minExp: 5,
    maxExp: 8.48,
    sampleExp: 7.0,
    wavelengthRange: '> 0.1 m',
    freqRange: '< 3 × 10⁸ Hz',
    uses: 'Radio & TV communication, cellular voice & data links.',
    detection: 'Receiver aerials',
    swatch: '#6B7C85',
  },
  {
    id: 'microwave',
    name: 'Microwaves',
    minExp: 8.48,
    maxExp: 11.48,
    sampleExp: 10.0,
    wavelengthRange: '1 mm – 0.1 m',
    freqRange: '3 × 10⁸ – 3 × 10¹¹ Hz',
    uses: 'Radar systems, aircraft navigation, microwave ovens.',
    detection: 'Point contact diodes',
    swatch: '#4D7B7D',
  },
  {
    id: 'infrared',
    name: 'Infrared',
    minExp: 11.48,
    maxExp: 14.6,
    sampleExp: 13.0,
    wavelengthRange: '700 nm – 1 mm',
    freqRange: '3 × 10¹¹ – 4 × 10¹⁴ Hz',
    uses: 'TV remotes, IR lamps (physical therapy), night vision, greenhouse effect.',
    detection: 'Thermopiles, bolometer',
    swatch: '#9C5A3C',
  },
  {
    id: 'visible',
    name: 'Visible light',
    minExp: 14.6,
    maxExp: 14.88,
    sampleExp: 14.74,
    wavelengthRange: '400 – 700 nm',
    freqRange: '4 × 10¹⁴ – 7.5 × 10¹⁴ Hz',
    uses: 'Human vision, photography, optical instruments, photosynthesis.',
    detection: 'Human eye, photocells',
    swatch: '#087F70',
  },
  {
    id: 'uv',
    name: 'Ultraviolet',
    minExp: 14.88,
    maxExp: 16.48,
    sampleExp: 15.6,
    wavelengthRange: '10 – 400 nm',
    freqRange: '7.5 × 10¹⁴ – 3 × 10¹⁶ Hz',
    uses: 'LASIK eye surgery, water purification, sterilisation.',
    detection: 'Photocells, photographic film',
    swatch: '#5E689A',
  },
  {
    id: 'xray',
    name: 'X-rays',
    minExp: 16.48,
    maxExp: 19.48,
    sampleExp: 18.0,
    wavelengthRange: '10⁻³ – 10 nm',
    freqRange: '3 × 10¹⁶ – 3 × 10¹⁹ Hz',
    uses: 'Medical imaging, detecting bone fractures, crystal structure.',
    detection: 'Photographic film, Geiger tubes',
    swatch: '#4A5D7A',
  },
  {
    id: 'gamma',
    name: 'Gamma rays',
    minExp: 19.48,
    maxExp: 20.5,
    sampleExp: 20.0,
    wavelengthRange: '< 10⁻³ nm',
    freqRange: '> 3 × 10¹⁹ Hz',
    uses: 'Cancer radiotherapy, sterilising medical equipment.',
    detection: 'Ionisation chamber',
    swatch: '#6E5A7A',
  },
]

export interface EmWaveReadout {
  freqHz: number
  freqExp: number
  wavelengthM: number
  freqLabel: string
  wavelengthLabel: string
  band: EmBand
  visualCycles: number
  e0Label: string
  b0Label: string
}

function formatSci(val: number, unit: string): string {
  if (!Number.isFinite(val) || val <= 0) return `— ${unit}`
  const exp = Math.floor(Math.log10(val))
  const mant = val / Math.pow(10, exp)
  if (exp >= -1 && exp <= 2) {
    return `${val.toFixed(val >= 10 ? 1 : 2)} ${unit}`
  }
  const supMap: Record<string, string> = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  }
  const sup = String(exp)
    .split('')
    .map((ch) => supMap[ch] ?? ch)
    .join('')
  return `${mant.toFixed(2)} × 10${sup} ${unit}`
}

export function formatWavelength(lambdaM: number): string {
  if (lambdaM >= 1) return `${lambdaM.toFixed(lambdaM >= 10 ? 0 : 2)} m`
  if (lambdaM >= 1e-2) return `${(lambdaM * 1e2).toFixed(1)} cm`
  if (lambdaM >= 1e-3) return `${(lambdaM * 1e3).toFixed(2)} mm`
  if (lambdaM >= 1e-6) return `${(lambdaM * 1e6).toFixed(2)} μm`
  if (lambdaM >= 1e-9) return `${(lambdaM * 1e9).toFixed(1)} nm`
  if (lambdaM >= 1e-12) return `${(lambdaM * 1e12).toFixed(2)} pm`
  return formatSci(lambdaM, 'm')
}

export function getBandForExp(freqExp: number): EmBand {
  return (
    EM_SPECTRUM_BANDS.find((b) => freqExp >= b.minExp && freqExp < b.maxExp) ??
    (freqExp < EM_SPECTRUM_BANDS[0].minExp
      ? EM_SPECTRUM_BANDS[0]
      : EM_SPECTRUM_BANDS[EM_SPECTRUM_BANDS.length - 1])
  )
}

export function computeEmWave(freqExp: number): EmWaveReadout {
  const clamped = Math.max(5, Math.min(20.5, freqExp))
  const freqHz = Math.pow(10, clamped)
  const wavelengthM = EM_SPEED_OF_LIGHT / freqHz
  const band = getBandForExp(clamped)
  // Visual wave cycles in the 3D viewport scale smoothly from 1.2 (radio) to 5.2 (gamma)
  const t = (clamped - 5) / (20.5 - 5)
  const visualCycles = 1.2 + t * 4.0

  return {
    freqHz,
    freqExp: clamped,
    wavelengthM,
    freqLabel: formatSci(freqHz, 'Hz'),
    wavelengthLabel: formatWavelength(wavelengthM),
    band,
    visualCycles,
    e0Label: '300 V/m',
    b0Label: '1.0 × 10⁻⁶ T',
  }
}

export const EM_WAVES_NOTE =
  'NCERT Class 12 Ch. 8: E and B oscillate perpendicular to each other and to the direction of propagation (E × B). They are always in phase with c = νλ = E₀/B₀ = 1/√(μ₀ε₀) ≈ 3 × 10⁸ m/s.'
