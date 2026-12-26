export type EasReactionId = 'nitration' | 'halogenation' | 'friedel-crafts'

export interface EasReactionSpec {
  id: EasReactionId
  name: string
  shortLabel: string
  equation: string
  electrophile: string
  electrophileSymbol: string
  baseSymbol: string
  catalyst: string
  productLabel: string
  eColorLight: string
  eColorDark: string
  step1Text: string
  step2Text: string
  step3Text: string
}

export const EAS_REACTIONS: EasReactionSpec[] = [
  {
    id: 'nitration',
    name: 'Nitration',
    shortLabel: 'Nitration',
    equation: 'C₆H₆ + HNO₃ (conc. H₂SO₄) → C₆H₅NO₂ + H₂O',
    electrophile: 'Nitronium ion (NO₂⁺)',
    electrophileSymbol: 'NO₂',
    baseSymbol: 'HSO₄⁻',
    catalyst: 'conc. H₂SO₄',
    productLabel: 'Nitrobenzene',
    eColorLight: '#3E6B96',
    eColorDark: '#6A98C4',
    step1Text: 'H₂SO₄ protonates HNO₃, which loses H₂O to generate the electrophile NO₂⁺ (nitronium ion).',
    step2Text: 'π electrons from benzene attack NO₂⁺ forming a resonance-stabilised arenium ion (σ-complex); C₁ becomes sp³.',
    step3Text: 'HSO₄⁻ removes H⁺ from C₁; C–H bonding electrons return to restore the aromatic π ring → Nitrobenzene.',
  },
  {
    id: 'halogenation',
    name: 'Halogenation',
    shortLabel: 'Halogenation',
    equation: 'C₆H₆ + Cl₂ (anhy. AlCl₃) → C₆H₅Cl + HCl',
    electrophile: 'Chloronium ion (Cl⁺)',
    electrophileSymbol: 'Cl',
    baseSymbol: 'AlCl₄⁻',
    catalyst: 'anhy. AlCl₃',
    productLabel: 'Chlorobenzene',
    eColorLight: '#2E7D5E',
    eColorDark: '#52A885',
    step1Text: 'Lewis acid AlCl₃ polarises Cl₂ to generate an electrophilic Cl⁺ species (and AlCl₄⁻).',
    step2Text: 'Ring π electrons attack Cl⁺ forming the arenium ion (σ-complex) with tetrahedral sp³ C₁.',
    step3Text: 'AlCl₄⁻ abstracts H⁺ from C₁, restoring aromaticity and releasing HCl + regenerated AlCl₃ → Chlorobenzene.',
  },
  {
    id: 'friedel-crafts',
    name: 'Friedel–Crafts Alkylation',
    shortLabel: 'Friedel–Crafts',
    equation: 'C₆H₆ + CH₃Cl (anhy. AlCl₃) → C₆H₅CH₃ + HCl',
    electrophile: 'Methyl carbocation (CH₃⁺)',
    electrophileSymbol: 'CH₃',
    baseSymbol: 'AlCl₄⁻',
    catalyst: 'anhy. AlCl₃',
    productLabel: 'Toluene',
    eColorLight: '#B4652A',
    eColorDark: '#E09A63',
    step1Text: 'Lewis acid AlCl₃ pulls Cl⁻ from CH₃Cl to form the electrophile CH₃⁺ (methyl carbocation) + AlCl₄⁻.',
    step2Text: 'Benzene π electrons attack CH₃⁺ forming the carbocationic arenium ion (σ-complex); aromaticity is temporarily lost.',
    step3Text: 'AlCl₄⁻ abstracts the proton from C₁; C–H electrons refill the aromatic sextet → Toluene + HCl.',
  },
]

export const EAS_STEPS = [
  { id: 0, title: '1. Electrophile Formation' },
  { id: 1, title: '2. Arenium Ion (σ-complex)' },
  { id: 2, title: '3. Proton Loss (Product)' },
] as const

export function getEasReaction(id: EasReactionId): EasReactionSpec {
  return EAS_REACTIONS.find((r) => r.id === id) ?? EAS_REACTIONS[0]
}
