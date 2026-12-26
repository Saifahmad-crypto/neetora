export interface MetalSpec {
  id: 'cs' | 'k' | 'na' | 'zn' | 'pt'
  name: string
  symbol: string
  workFunctionEv: number // φ0 in eV (NCERT Table 11.1)
  color: string
}

export const PHOTOELECTRIC_METALS: MetalSpec[] = [
  { id: 'cs', name: 'Caesium', symbol: 'Cs', workFunctionEv: 2.14, color: '#C5A86E' },
  { id: 'k', name: 'Potassium', symbol: 'K', workFunctionEv: 2.30, color: '#A5B0B8' },
  { id: 'na', name: 'Sodium', symbol: 'Na', workFunctionEv: 2.75, color: '#B8B8B0' },
  { id: 'zn', name: 'Zinc', symbol: 'Zn', workFunctionEv: 4.30, color: '#8A9AA3' },
  { id: 'pt', name: 'Platinum', symbol: 'Pt', workFunctionEv: 5.65, color: '#9D9B98' },
]

export const H_EV_S = 4.135667e-15 // Planck constant in eV·s

export interface PhotoelectricReadout {
  photonEnergyEv: number
  thresholdFreq14: number // in 10^14 Hz
  keMaxEv: number
  stoppingPotentialV: number
  emits: boolean
  photocurrentMa: number
}

export function computePhotoelectric(
  freq14: number, // frequency in 10^14 Hz (3..16)
  intensityPct: number, // 0..100
  voltageV: number, // -5..+5 V
  metal: MetalSpec,
): PhotoelectricReadout {
  const nu = freq14 * 1e14
  const photonEnergyEv = H_EV_S * nu
  const thresholdFreq14 = metal.workFunctionEv / (H_EV_S * 1e14)
  const rawKe = photonEnergyEv - metal.workFunctionEv
  const emits = rawKe > 0.001
  const keMaxEv = emits ? rawKe : 0
  const stoppingPotentialV = emits ? keMaxEv : 0

  let photocurrentMa = 0
  if (emits && voltageV > -stoppingPotentialV) {
    const sat = (intensityPct / 100) * 12 // qualitative saturation mA
    const norm = (voltageV + stoppingPotentialV) / (stoppingPotentialV + 1.1)
    photocurrentMa = sat * (1 - Math.exp(-Math.max(0, norm) * 2.8))
  }

  return {
    photonEnergyEv,
    thresholdFreq14,
    keMaxEv,
    stoppingPotentialV,
    emits,
    photocurrentMa,
  }
}

export function freqToPhotonHex(freq14: number): string {
  if (freq14 < 4.5) return '#B8544B' // IR / Red
  if (freq14 < 5.3) return '#C89246' // Orange / Yellow
  if (freq14 < 6.0) return '#4F9A6E' // Green
  if (freq14 < 7.0) return '#4E7FB0' // Blue
  if (freq14 < 7.9) return '#7A5EA0' // Violet
  return '#8C7BA8' // UV (muted)
}

export const PHOTOELECTRIC_NOTE =
  'Einstein’s equation: KEmax = hν − φ₀. Emission occurs only if ν ≥ ν₀ (threshold frequency). Increasing intensity increases photocurrent, not KEmax.'
