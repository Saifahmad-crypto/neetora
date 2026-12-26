export const R_GAS = 8.314 // J/(mol·K)

export type GasId = 'he' | 'n2' | 'o2'

export interface GasPreset {
  id: GasId
  label: string
  molarMassKg: number // kg/mol
  molarMassG: number
  colorLight: string
  colorDark: string
}

export const GAS_PRESETS: GasPreset[] = [
  { id: 'he', label: 'He (4 g/mol)', molarMassKg: 0.004, molarMassG: 4, colorLight: '#087F70', colorDark: '#20A889' },
  { id: 'n2', label: 'N₂ (28 g/mol)', molarMassKg: 0.028, molarMassG: 28, colorLight: '#4A5D7A', colorDark: '#8FA5C6' },
  { id: 'o2', label: 'O₂ (32 g/mol)', molarMassKg: 0.032, molarMassG: 32, colorLight: '#B4652A', colorDark: '#E09A63' },
]

export interface KineticParams {
  gasId: GasId
  temperatureK: number // 150..600 K
  volumeL: number // 10..40 L
  moles: number // 0.5..3.0 mol
}

export interface KineticReadout {
  gas: GasPreset
  pressureKpa: number
  pressureAtm: number
  vRms: number // m/s
  vAvg: number // m/s
  vMp: number // m/s
  avgKeEv: number
  particleCount: number
}

export function computeKineticReadout(params: KineticParams): KineticReadout {
  const gas = GAS_PRESETS.find((g) => g.id === params.gasId) ?? GAS_PRESETS[1]
  const vM3 = params.volumeL * 1e-3
  const pressurePa = (params.moles * R_GAS * params.temperatureK) / vM3
  const pressureKpa = pressurePa / 1000
  const pressureAtm = pressurePa / 101325

  const vRms = Math.sqrt((3 * R_GAS * params.temperatureK) / gas.molarMassKg)
  const vAvg = Math.sqrt((8 * R_GAS * params.temperatureK) / (Math.PI * gas.molarMassKg))
  const vMp = Math.sqrt((2 * R_GAS * params.temperatureK) / gas.molarMassKg)
  const avgKeJ = 1.5 * 1.380649e-23 * params.temperatureK
  const avgKeEv = avgKeJ / 1.602176634e-19
  const particleCount = Math.round(14 + params.moles * 16) // 22..62 visual spheres

  return {
    gas,
    pressureKpa,
    pressureAtm,
    vRms,
    vAvg,
    vMp,
    avgKeEv,
    particleCount,
  }
}

/** Maxwell–Boltzmann probability density f(v) for plotting. */
export function maxwellPdf(v: number, temperatureK: number, molarMassKg: number): number {
  const a = molarMassKg / (2 * R_GAS * temperatureK)
  return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v)
}

export const KINETIC_NOTE =
  'NCERT Class 11 Ch. 13: Ideal gas law PV = nRT = (1/3)Nm v̄². Root-mean-square speed vrms = √(3RT/M), average speed vavg = √(8RT/πM), most probable speed vmp = √(2RT/M).'
