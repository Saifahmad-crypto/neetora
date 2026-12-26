export const CAP_EPS0 = 8.854e-12 // F/m

export interface CapacitorParams {
  areaCm2: number // 40..200
  separationMm: number // 1.0..5.0
  dielectricK: number // 1..8
  slabInsert: number // 0 (out) .. 1 (fully in)
  batteryConnected: boolean
  baseVoltageV: number // 12 V when connected
  storedChargeNc: number // held constant when disconnected
}

export interface CapacitorReadout {
  capacitancePf: number
  chargeNc: number
  voltageV: number
  eFieldVpm: number
  energyUj: number
  constantNote: string
}

export function computeCapacitor(params: CapacitorParams): CapacitorReadout {
  const aM2 = params.areaCm2 * 1e-4
  const dM = params.separationMm * 1e-3
  const kEff = 1 + (params.dielectricK - 1) * Math.max(0, Math.min(1, params.slabInsert))
  const cFarad = (CAP_EPS0 * aM2 * kEff) / dM
  const capacitancePf = cFarad * 1e12

  let voltageV = params.baseVoltageV
  let chargeC = cFarad * voltageV

  if (!params.batteryConnected) {
    chargeC = params.storedChargeNc * 1e-9
    voltageV = chargeC / Math.max(1e-18, cFarad)
  }

  const chargeNc = chargeC * 1e9
  const eFieldVpm = voltageV / dM
  const energyUj = 0.5 * chargeC * voltageV * 1e6

  return {
    capacitancePf,
    chargeNc,
    voltageV,
    eFieldVpm,
    energyUj,
    constantNote: params.batteryConnected
      ? 'Battery CONNECTED: V stays constant (Q, U scale with C).'
      : 'Battery DISCONNECTED: Q stays constant (V, E, U drop as C rises).',
  }
}

export const CAPACITOR_NOTE =
  'Parallel-plate capacitance C = Kε₀A/d. Inserting a dielectric slab (K > 1) always increases C. Energy stored U = ½CV² = Q²/(2C).'
