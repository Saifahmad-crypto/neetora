export const DANIELL_E0_CELL = 1.10 // V at 298 K, 1 M

export type DaniellMode = 'galvanic' | 'equilibrium' | 'electrolytic'

export interface DaniellReadout {
  mode: DaniellMode
  modeTitle: string
  netVoltageV: number
  electronFlowLabel: string
  znRole: string
  cuRole: string
  znHalfReaction: string
  cuHalfReaction: string
  saltBridgeLabel: string
}

export function computeDaniellReadout(extVoltageV: number): DaniellReadout {
  const diff = DANIELL_E0_CELL - extVoltageV

  if (Math.abs(diff) < 0.03) {
    return {
      mode: 'equilibrium',
      modeTitle: 'Equilibrium (No reaction)',
      netVoltageV: 0,
      electronFlowLabel: 'No electron flow (I = 0)',
      znRole: 'Zn (at equilibrium)',
      cuRole: 'Cu (at equilibrium)',
      znHalfReaction: 'Zn ⇌ Zn²⁺ + 2e⁻',
      cuHalfReaction: 'Cu²⁺ + 2e⁻ ⇌ Cu',
      saltBridgeLabel: 'No net ion migration',
    }
  }

  if (extVoltageV < DANIELL_E0_CELL) {
    return {
      mode: 'galvanic',
      modeTitle: 'Galvanic (Electrochemical) Cell',
      netVoltageV: diff,
      electronFlowLabel: 'Zn → Cu (external wire)',
      znRole: 'Anode (−) · Oxidation',
      cuRole: 'Cathode (+) · Reduction',
      znHalfReaction: 'Zn(s) → Zn²⁺(aq) + 2e⁻',
      cuHalfReaction: 'Cu²⁺(aq) + 2e⁻ → Cu(s)',
      saltBridgeLabel: 'K⁺ → Cu beaker · Cl⁻ → Zn beaker',
    }
  }

  return {
    mode: 'electrolytic',
    modeTitle: 'Electrolytic Cell (Reversed)',
    netVoltageV: Math.abs(diff),
    electronFlowLabel: 'Cu → Zn (external wire)',
    znRole: 'Cathode (−) · Reduction',
    cuRole: 'Anode (+) · Oxidation',
    znHalfReaction: 'Zn²⁺(aq) + 2e⁻ → Zn(s)',
    cuHalfReaction: 'Cu(s) → Cu²⁺(aq) + 2e⁻',
    saltBridgeLabel: 'K⁺ → Zn beaker · Cl⁻ → Cu beaker',
  }
}

export const DANIELL_NOTE =
  'Standard EMF: E°cell = E°(Cu²⁺/Cu) − E°(Zn²⁺/Zn) = 0.34 − (−0.76) = 1.10 V. Salt bridge maintains electrical neutrality and completes the inner circuit.'
