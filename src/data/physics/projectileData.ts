export type ProjectileTab = 'projectile' | 'circular'

export interface ProjectileReadout {
  ux: number
  uy: number
  timeOfFlight: number
  maxHeight: number
  range: number
}

export function computeProjectile(
  speed: number,
  angleDeg: number,
  g: number,
): ProjectileReadout {
  const rad = (angleDeg * Math.PI) / 180
  const ux = speed * Math.cos(rad)
  const uy = speed * Math.sin(rad)
  const safeG = Math.max(0.5, g)
  const timeOfFlight = (2 * uy) / safeG
  const maxHeight = (uy * uy) / (2 * safeG)
  const range = (speed * speed * Math.sin(2 * rad)) / safeG
  return { ux, uy, timeOfFlight, maxHeight, range }
}

export function projectilePosAt(
  speed: number,
  angleDeg: number,
  g: number,
  t: number,
): { x: number; y: number; vx: number; vy: number } {
  const rad = (angleDeg * Math.PI) / 180
  const ux = speed * Math.cos(rad)
  const uy = speed * Math.sin(rad)
  const x = ux * t
  const y = Math.max(0, uy * t - 0.5 * g * t * t)
  const vx = ux
  const vy = uy - g * t
  return { x, y, vx, vy }
}

export const PROJECTILE_NOTE =
  'Without air resistance, horizontal velocity vₓ = u cosθ stays constant. Maximum range occurs at θ = 45° (R = u²/g).'

export const CIRCULAR_NOTE =
  'Centripetal acceleration a_c = v²/r = ω²r always points toward the centre. Cutting the string removes centripetal force, so the object moves straight along the tangent (Newton’s 1st law).'
