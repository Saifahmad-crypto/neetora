export type GaussMode = 'point' | 'line' | 'sheet' | 'shell'

export const EPSILON_0 = 8.854e-12 // C^2/(N·m^2)

export interface GaussReadout {
  qEnclosedLabel: string
  fluxLabel: string
  eFieldFormula: string
  eFieldNote: string
  isZeroFlux: boolean
}

export function computeGaussReadout(
  mode: GaussMode,
  surfaceRadius: number,
  surfaceOffset: number,
): GaussReadout {
  if (mode === 'point') {
    const inside = Math.abs(surfaceOffset) < surfaceRadius
    return {
      qEnclosedLabel: inside ? '+q (inside)' : '0 (charge outside!)',
      fluxLabel: inside ? 'Φ = q / ε₀' : 'Φ = 0',
      eFieldFormula: 'E = q / (4πε₀r²)',
      eFieldNote: inside
        ? 'Flux is independent of sphere radius r as long as q stays inside.'
        : 'Every field line entering the closed surface also exits it, so net flux = 0.',
      isZeroFlux: !inside,
    }
  }

  if (mode === 'line') {
    return {
      qEnclosedLabel: 'q_enc = λ L',
      fluxLabel: 'Φ = λL / ε₀',
      eFieldFormula: 'E = λ / (2πε₀r)',
      eFieldNote: 'Flux passes only through the curved surface of the cylinder; E ∝ 1/r.',
      isZeroFlux: false,
    }
  }

  if (mode === 'sheet') {
    return {
      qEnclosedLabel: 'q_enc = σ A',
      fluxLabel: 'Φ = σA / ε₀',
      eFieldFormula: 'E = σ / (2ε₀)',
      eFieldNote: 'Flux passes equally through both flat end-caps of the pillbox; E is independent of distance.',
      isZeroFlux: false,
    }
  }

  // Spherical shell of radius R = 1.6
  const insideShell = surfaceRadius < 1.6
  return {
    qEnclosedLabel: insideShell ? '0 (inside hollow shell)' : 'Q (entire shell)',
    fluxLabel: insideShell ? 'Φ = 0' : 'Φ = Q / ε₀',
    eFieldFormula: insideShell ? 'E = 0 (r < R)' : 'E = Q / (4πε₀r²)',
    eFieldNote: insideShell
      ? 'Inside a uniformly charged thin spherical shell, enclosed charge and electric field are zero.'
      : 'Outside the shell (r ≥ R), it behaves like a point charge Q at the centre.',
    isZeroFlux: insideShell,
  }
}

export const GAUSS_NOTE =
  'Gauss’s Law: ∮ E · dA = q_enclosed / ε₀ (ε₀ = 8.854 × 10⁻¹² C²·N⁻¹·m⁻²). Net electric flux depends only on the charge enclosed inside the Gaussian surface.'
