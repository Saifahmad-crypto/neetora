export type MoMoleculeId = 'H2' | 'He2' | 'Li2' | 'C2' | 'N2' | 'O2' | 'F2'

export interface MoLevelSpec {
  id: string
  label: string
  kind: 'sigma' | 'pi'
  antibonding: boolean
  degenerateGroup?: 'pi2p' | 'pi*2p'
  pairIndex?: 0 | 1
  energyRank: number // higher => higher on diagram
}

export interface MoMoleculeSpec {
  id: MoMoleculeId
  formula: string
  totalElectrons: number
  usesPiBelowSigma: boolean // true up to N2; false for O2, F2
  finalBondOrder: number
  finalMagnetic: 'Diamagnetic' | 'Paramagnetic'
  unpairedCount: number
  note: string
}

export const MO_MOLECULES: MoMoleculeSpec[] = [
  {
    id: 'H2',
    formula: 'H₂',
    totalElectrons: 2,
    usesPiBelowSigma: true,
    finalBondOrder: 1,
    finalMagnetic: 'Diamagnetic',
    unpairedCount: 0,
    note: 'Two electrons occupy σ1s bonding MO; stable single bond.',
  },
  {
    id: 'He2',
    formula: 'He₂',
    totalElectrons: 4,
    usesPiBelowSigma: true,
    finalBondOrder: 0,
    finalMagnetic: 'Diamagnetic',
    unpairedCount: 0,
    note: 'Equal bonding and antibonding electrons (BO = 0); He₂ does not exist.',
  },
  {
    id: 'Li2',
    formula: 'Li₂',
    totalElectrons: 6,
    usesPiBelowSigma: true,
    finalBondOrder: 1,
    finalMagnetic: 'Diamagnetic',
    unpairedCount: 0,
    note: 'One net bonding pair in σ2s gives BO = 1 (exists in vapour phase).',
  },
  {
    id: 'C2',
    formula: 'C₂',
    totalElectrons: 12,
    usesPiBelowSigma: true,
    finalBondOrder: 2,
    finalMagnetic: 'Diamagnetic',
    unpairedCount: 0,
    note: 'Double bond in C₂ consists of two π bonds (both in π2p MOs).',
  },
  {
    id: 'N2',
    formula: 'N₂',
    totalElectrons: 14,
    usesPiBelowSigma: true,
    finalBondOrder: 3,
    finalMagnetic: 'Diamagnetic',
    unpairedCount: 0,
    note: 'Up to N₂, s–p mixing places (π2px, π2py) below σ2pz. Triple bond (BO = 3).',
  },
  {
    id: 'O2',
    formula: 'O₂',
    totalElectrons: 16,
    usesPiBelowSigma: false,
    finalBondOrder: 2,
    finalMagnetic: 'Paramagnetic',
    unpairedCount: 2,
    note: 'For O₂ & F₂, σ2pz is lower than π2p. Two unpaired e⁻ in π*2p make O₂ paramagnetic.',
  },
  {
    id: 'F2',
    formula: 'F₂',
    totalElectrons: 18,
    usesPiBelowSigma: false,
    finalBondOrder: 1,
    finalMagnetic: 'Diamagnetic',
    unpairedCount: 0,
    note: 'All π*2p orbitals are paired; single bond (BO = 1).',
  },
]

export function getMoMolecule(id: MoMoleculeId): MoMoleculeSpec {
  return MO_MOLECULES.find((m) => m.id === id) ?? MO_MOLECULES[4]
}

export function getMoLevels(usesPiBelowSigma: boolean): MoLevelSpec[] {
  const base: MoLevelSpec[] = [
    { id: 's1s', label: 'σ1s', kind: 'sigma', antibonding: false, energyRank: 0 },
    { id: 's*1s', label: 'σ*1s', kind: 'sigma', antibonding: true, energyRank: 1 },
    { id: 's2s', label: 'σ2s', kind: 'sigma', antibonding: false, energyRank: 2 },
    { id: 's*2s', label: 'σ*2s', kind: 'sigma', antibonding: true, energyRank: 3 },
  ]
  if (usesPiBelowSigma) {
    base.push(
      { id: 'p2px', label: 'π2pₓ', kind: 'pi', antibonding: false, degenerateGroup: 'pi2p', pairIndex: 0, energyRank: 4 },
      { id: 'p2py', label: 'π2pᵧ', kind: 'pi', antibonding: false, degenerateGroup: 'pi2p', pairIndex: 1, energyRank: 4 },
      { id: 's2pz', label: 'σ2p₂', kind: 'sigma', antibonding: false, energyRank: 5 },
    )
  } else {
    base.push(
      { id: 's2pz', label: 'σ2p₂', kind: 'sigma', antibonding: false, energyRank: 4 },
      { id: 'p2px', label: 'π2pₓ', kind: 'pi', antibonding: false, degenerateGroup: 'pi2p', pairIndex: 0, energyRank: 5 },
      { id: 'p2py', label: 'π2pᵧ', kind: 'pi', antibonding: false, degenerateGroup: 'pi2p', pairIndex: 1, energyRank: 5 },
    )
  }
  base.push(
    { id: 'p*2px', label: 'π*2pₓ', kind: 'pi', antibonding: true, degenerateGroup: 'pi*2p', pairIndex: 0, energyRank: 6 },
    { id: 'p*2py', label: 'π*2pᵧ', kind: 'pi', antibonding: true, degenerateGroup: 'pi*2p', pairIndex: 1, energyRank: 6 },
    { id: 's*2pz', label: 'σ*2p₂', kind: 'sigma', antibonding: true, energyRank: 7 },
  )
  return base
}

/** Returns electron count (0, 1, or 2) per MO level following Aufbau + Hund's rule. */
export function fillMoElectrons(
  usesPiBelowSigma: boolean,
  electronCount: number,
): {
  levels: MoLevelSpec[]
  counts: Record<string, number>
  activeLevelId: string
  bondingCount: number
  antibondingCount: number
  bondOrder: number
  unpairedCount: number
} {
  const levels = getMoLevels(usesPiBelowSigma)
  const counts: Record<string, number> = {}
  levels.forEach((l) => {
    counts[l.id] = 0
  })

  // Build strict filling order (Hund's rule for degenerate π pairs)
  const order: string[] = []
  let i = 0
  while (i < levels.length) {
    const cur = levels[i]
    if (cur.degenerateGroup && i + 1 < levels.length && levels[i + 1].degenerateGroup === cur.degenerateGroup) {
      const next = levels[i + 1]
      order.push(cur.id, next.id, cur.id, next.id)
      i += 2
    } else {
      order.push(cur.id, cur.id)
      i += 1
    }
  }

  const n = Math.max(0, Math.min(order.length, electronCount))
  let activeLevelId = levels[0].id
  for (let e = 0; e < n; e++) {
    counts[order[e]] += 1
    activeLevelId = order[e]
  }

  let bondingCount = 0
  let antibondingCount = 0
  let unpairedCount = 0
  levels.forEach((l) => {
    const c = counts[l.id]
    if (l.antibonding) antibondingCount += c
    else bondingCount += c
    if (c === 1) unpairedCount += 1
  })

  return {
    levels,
    counts,
    activeLevelId,
    bondingCount,
    antibondingCount,
    bondOrder: (bondingCount - antibondingCount) / 2,
    unpairedCount,
  }
}
