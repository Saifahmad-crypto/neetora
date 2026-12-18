export interface ChemHackItem {
  id: string
  tag: string
  question: string
  options: [string, string, string, string]
  answerIndex: number
}

export interface ChemHackChapter {
  slug: string
  title: string
  classLevel: '11' | '12'
  unit: string
  items: ChemHackItem[]
}

export const CHEMHACK_CHAPTERS: ChemHackChapter[] = [
  {
    slug: 'solutions-ncert',
    title: 'Solutions',
    classLevel: '12',
    unit: 'NCERT Physical Chemistry',
    items: [
      { id: 'ch-sol-1', tag: 'NCERT 2.1', question: 'Which concentration term is independent of temperature?', options: ['Molarity', 'Normality', 'Molality', 'Formality'], answerIndex: 2 },
      { id: 'ch-sol-2', tag: 'NCERT 2.2', question: 'According to Henry’s law, solubility of a gas in a liquid increases with:', options: ['Increase in temperature', 'Increase in partial pressure', 'Decrease in pressure', 'Addition of catalyst'], answerIndex: 1 },
      { id: 'ch-sol-3', tag: 'NCERT 2.3', question: 'A mixture of ethanol and acetone shows:', options: ['Negative deviation from Raoult’s law', 'Positive deviation from Raoult’s law', 'Ideal behaviour', 'Zero enthalpy of mixing'], answerIndex: 1 },
      { id: 'ch-sol-4', tag: 'NCERT 2.4', question: 'Van’t Hoff factor (i) for complete dissociation of K₂SO₄ in dilute aqueous solution is:', options: ['1', '2', '3', '4'], answerIndex: 2 },
    ],
  },
  {
    slug: 'electrochemistry-ncert',
    title: 'Electrochemistry',
    classLevel: '12',
    unit: 'NCERT Physical Chemistry',
    items: [
      { id: 'ch-ec-1', tag: 'NCERT 3.1', question: 'In a Daniell cell, electrons flow from:', options: ['Copper to Zinc', 'Zinc to Copper', 'Salt bridge to Zinc', 'Cathode to Anode'], answerIndex: 1 },
      { id: 'ch-ec-2', tag: 'NCERT 3.2', question: 'Molar conductivity (Λ_m) of a strong electrolyte increases with dilution mainly because:', options: ['Degree of dissociation increases', 'Interionic attractions decrease', 'Number of ions increases', 'Viscosity increases'], answerIndex: 1 },
      { id: 'ch-ec-3', tag: 'NCERT 3.3', question: 'Quantity of charge required to reduce 1 mole of MnO₄⁻ to Mn²⁺ is:', options: ['1 F', '3 F', '5 F', '7 F'], answerIndex: 2 },
    ],
  },
  {
    slug: 'goc-hydrocarbons-ncert',
    title: 'GOC & Hydrocarbons',
    classLevel: '11',
    unit: 'NCERT Organic Chemistry',
    items: [
      { id: 'ch-goc-1', tag: 'NCERT 12.1', question: 'Which of the following is an electrophile?', options: ['NH₃', 'H₂O', 'BF₃', 'ROH'], answerIndex: 2 },
      { id: 'ch-goc-2', tag: 'NCERT 12.2', question: 'Hyperconjugation involves delocalisation of:', options: ['π-electrons only', 'σ-electrons of C-H bond', 'Lone pair only', 'd-electrons'], answerIndex: 1 },
      { id: 'ch-goc-3', tag: 'NCERT 13.1', question: 'Ozonolysis of ethene followed by Zn/H₂O gives:', options: ['Acetaldehyde', 'Formaldehyde', 'Acetone', 'Acetic acid'], answerIndex: 1 },
    ],
  },
  {
    slug: 'chemical-kinetics-ncert',
    title: 'Chemical Kinetics',
    classLevel: '12',
    unit: 'NCERT Physical Chemistry',
    items: [
      { id: 'ch-ck-1', tag: 'NCERT 4.1', question: 'Unit of rate constant for a first-order reaction is:', options: ['mol L⁻¹ s⁻¹', 's⁻¹', 'L mol⁻¹ s⁻¹', 'L² mol⁻² s⁻¹'], answerIndex: 1 },
      { id: 'ch-ck-2', tag: 'NCERT 4.2', question: 'Half-life (t₁/₂) of a first-order reaction is:', options: ['Directly proportional to initial concentration', 'Inversely proportional to initial concentration', 'Independent of initial concentration', 'Zero'], answerIndex: 2 },
    ],
  },
  {
    slug: 'coordination-compounds-ncert',
    title: 'Coordination Compounds',
    classLevel: '12',
    unit: 'NCERT Inorganic Chemistry',
    items: [
      { id: 'ch-cc-1', tag: 'NCERT 9.1', question: 'Which of the following is a bidentate ligand?', options: ['NH₃', 'H₂O', 'C₂O₄²⁻ (oxalate)', 'CN⁻'], answerIndex: 2 },
      { id: 'ch-cc-2', tag: 'NCERT 9.2', question: 'Coordination number of Fe in [Fe(C₂O₄)₃]³⁻ is:', options: ['3', '4', '6', '2'], answerIndex: 2 },
    ],
  },
  {
    slug: 'aldehydes-ketones-ncert',
    title: 'Aldehydes, Ketones & Carboxylic Acids',
    classLevel: '12',
    unit: 'NCERT Organic Chemistry',
    items: [
      { id: 'ch-ak-1', tag: 'NCERT 12.1', question: 'Which reagent distinguishes between aldehydes and ketones (silver mirror test)?', options: ['Lucas reagent', 'Tollen’s reagent', 'Grignard reagent', 'Hinsberg reagent'], answerIndex: 1 },
      { id: 'ch-ak-2', tag: 'NCERT 12.2', question: 'Aldol condensation is shown by aldehydes/ketones having at least one:', options: ['α-hydrogen', 'β-hydrogen', 'γ-hydrogen', 'No α-hydrogen'], answerIndex: 0 },
    ],
  },
]
