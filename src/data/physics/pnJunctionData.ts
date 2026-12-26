export type PnMode = 'diode' | 'half-wave' | 'full-wave'

export interface PnReadout {
  biasLabel: 'Unbiased' | 'Forward bias' | 'Reverse bias'
  voltageV: number
  barrierV: number
  depletionWidthNorm: number // 0.15..1.9 relative to unbiased 1.0
  currentMa: number
}

export const SI_BARRIER_V = 0.7 // Silicon junction barrier potential (NCERT)

export function computePnReadout(voltageV: number): PnReadout {
  let biasLabel: PnReadout['biasLabel'] = 'Unbiased'
  if (voltageV > 0.05) biasLabel = 'Forward bias'
  else if (voltageV < -0.05) biasLabel = 'Reverse bias'

  const barrierV = Math.max(0.04, SI_BARRIER_V - voltageV)
  const depletionWidthNorm = Math.max(
    0.16,
    Math.min(1.85, Math.sqrt(Math.max(0.03, SI_BARRIER_V - voltageV) / SI_BARRIER_V)),
  )

  // Smooth qualitative Silicon diode I–V curve (in mA) for visual clarity
  let currentMa = 0
  if (voltageV >= 0) {
    currentMa = 0.08 * (Math.exp(Math.min(voltageV, 1.15) * 6.0) - 1)
    currentMa = Math.min(80, currentMa)
  } else {
    currentMa = -0.04 * (1 - Math.exp(voltageV * 2.5))
  }

  return {
    biasLabel,
    voltageV,
    barrierV,
    depletionWidthNorm,
    currentMa,
  }
}

export const PN_NOTE =
  'In Silicon, the barrier potential is ≈ 0.7 V. Forward bias narrows the depletion region and lowers the barrier; reverse bias widens it and blocks majority carriers.'

export const RECTIFIER_NOTE =
  'Half-wave rectifier (1 diode) conducts only during positive AC half-cycles. Full-wave rectifier (2 diodes, centre-tapped) conducts during both half-cycles.'
