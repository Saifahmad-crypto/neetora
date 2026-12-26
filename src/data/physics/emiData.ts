/**
 * Single source of truth for NCERT Class 12 Physics Ch 6
 * — Electromagnetic Induction (Faraday/Lenz law & AC Generator).
 */

export type EmiTab = 'faraday' | 'generator'

export interface GeneratorParams {
  N: number // turns
  B: number // Tesla
  A: number // m^2
  omega: number // rad/s
}

export function computeGeneratorAtAngle(p: GeneratorParams, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180
  const maxFlux = p.N * p.B * p.A // Weber-turns
  const maxEmf = maxFlux * p.omega // Volts
  const flux = maxFlux * Math.cos(rad)
  const emf = maxEmf * Math.sin(rad)
  return { maxFlux, maxEmf, flux, emf }
}

export function classifyCoilAngle(angleDeg: number): string {
  const mod = ((angleDeg % 360) + 360) % 360
  if (Math.abs(mod) <= 8 || Math.abs(mod - 180) <= 8 || Math.abs(mod - 360) <= 8) {
    return 'Zero EMF (max flux)'
  }
  if (Math.abs(mod - 90) <= 8 || Math.abs(mod - 270) <= 8) {
    return 'Max EMF (zero flux)'
  }
  return 'Intermediate'
}

export const FARADAY_NOTE =
  "Lenz's law: pushing N-pole into the coil induces a counter-clockwise (N-face) current to oppose it; pulling out reverses the current. Faster motion increases the galvanometer deflection."
