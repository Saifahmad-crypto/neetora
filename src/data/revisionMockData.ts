import type { NeetSubject } from '../types/database'

export interface FlashcardItem {
  id: string
  subject: NeetSubject
  chapter: string
  front: string
  back: string
}

export interface FormulaMnemonicSheet {
  id: string
  subject: NeetSubject
  title: string
  type: 'Formula' | 'Mnemonic'
  content: string
  ncertRef: string
}

export const FLASHCARDS_DATA: FlashcardItem[] = [
  {
    id: 'fc-1',
    subject: 'Biology',
    chapter: 'Cell Cycle & Division',
    front: 'In which substage of Prophase I do chiasmata become visible (terminalisation starts)?',
    back: 'Diplotene (chiasmata X-shaped structures); terminalisation completes in Diakinesis.',
  },
  {
    id: 'fc-2',
    subject: 'Biology',
    chapter: 'Molecular Inheritance',
    front: 'What are the 3 stop codons (nonsense codons) in the genetic code?',
    back: 'UAA (Ochre), UAG (Amber), and UGA (Opal). None code for any amino acid.',
  },
  {
    id: 'fc-3',
    subject: 'Physics',
    chapter: 'Ray Optics',
    front: 'Condition for Total Internal Reflection (TIR)',
    back: '1) Light must travel from denser to rarer medium. 2) Angle of incidence i > critical angle C (sin C = 1/μ).',
  },
  {
    id: 'fc-4',
    subject: 'Physics',
    chapter: 'Modern Physics',
    front: 'de Broglie wavelength of an electron accelerated through V volts',
    back: 'λ = 12.27 / √V Å (or h / √(2meV)).',
  },
  {
    id: 'fc-5',
    subject: 'Chemistry',
    chapter: 'Chemical Bonding',
    front: 'Bond order & magnetic nature of O₂ according to MOT',
    back: 'Bond order = 2.0, Paramagnetic (2 unpaired electrons in π*2p orbitals).',
  },
  {
    id: 'fc-6',
    subject: 'Chemistry',
    chapter: 'Aldehydes & Ketones',
    front: 'Which aldehydes undergo Cannizzaro reaction?',
    back: 'Aldehydes lacking α-hydrogen (e.g., HCHO, C₆H₅CHO) in concentrated alkali.',
  },
]

export const FORMULA_MNEMONICS: FormulaMnemonicSheet[] = [
  {
    id: 'fm-1',
    subject: 'Biology',
    title: 'Taxonomic Hierarchy Order',
    type: 'Mnemonic',
    content:
      'Keep Pots Clean Or Family Gets Sick → Kingdom, Phylum, Class, Order, Family, Genus, Species.',
    ncertRef: 'Class 11 Biology · Ch 1 (The Living World)',
  },
  {
    id: 'fm-2',
    subject: 'Biology',
    title: 'Prophase I Substages',
    type: 'Mnemonic',
    content:
      'Lata Zara Paani De Do → Leptotene, Zygotene, Pachytene, Diplotene, Diakinesis.',
    ncertRef: 'Class 11 Biology · Ch 10 (Cell Cycle)',
  },
  {
    id: 'fm-3',
    subject: 'Physics',
    title: 'Bohr Atom Energy & Radius',
    type: 'Formula',
    content: 'rₙ = 0.529 × (n² / Z) Å   |   Eₙ = -13.6 × (Z² / n²) eV',
    ncertRef: 'Class 12 Physics · Ch 12 (Atoms)',
  },
  {
    id: 'fm-4',
    subject: 'Physics',
    title: 'Capacitor Energy & Equivalent',
    type: 'Formula',
    content: 'U = ½ CV² = Q² / (2C) = ½ QV   |   Parallel: C = C₁ + C₂',
    ncertRef: 'Class 12 Physics · Ch 2 (Electrostatic Potential)',
  },
  {
    id: 'fm-5',
    subject: 'Chemistry',
    title: 'Nernst Equation at 298 K',
    type: 'Formula',
    content: 'E_cell = E°_cell - (0.0591 / n) log₁₀([Products] / [Reactants])',
    ncertRef: 'Class 12 Chemistry · Ch 3 (Electrochemistry)',
  },
  {
    id: 'fm-6',
    subject: 'Chemistry',
    title: 'Spectrochemical Series (Weak to Strong)',
    type: 'Mnemonic',
    content:
      'I⁻ < Br⁻ < SCN⁻ < Cl⁻ < S²⁻ < F⁻ < OH⁻ < C₂O₄²⁻ < H₂O < NCS⁻ < edta⁴⁻ < NH₃ < en < CN⁻ < CO',
    ncertRef: 'Class 12 Chemistry · Ch 9 (Coordination Compounds)',
  },
]

export interface NcertDoubtMatch {
  answer: string
  ncertRef: string
}

export function resolveOfflineNcertDoubt(
  query: string,
  subject: string,
): NcertDoubtMatch {
  const q = query.toLowerCase()

  if (q.includes('bohr') || q.includes('hydrogen') || q.includes('orbit')) {
    return {
      ncertRef: 'Class 12 Physics · Ch 12 (Atoms), Section 12.4',
      answer:
        'In Bohr’s model, angular momentum is quantized: mvr = nh/(2π). Orbit radius rₙ = 0.529(n²/Z) Å and energy Eₙ = -13.6(Z²/n²) eV. Note that kinetic energy K = -Eₙ and potential energy U = 2Eₙ.',
    }
  }
  if (q.includes('meiosis') || q.includes('mitosis') || q.includes('pachytene') || q.includes('prophase')) {
    return {
      ncertRef: 'Class 11 Biology · Ch 10 (Cell Cycle & Cell Division), Section 10.4',
      answer:
        'Prophase I has 5 substages: Leptotene (compaction), Zygotene (synapsis via synaptonemal complex), Pachytene (crossing over by recombinase), Diplotene (chiasmata visible), and Diakinesis (terminalisation of chiasmata).',
    }
  }
  if (q.includes('tollens') || q.includes('aldehyde') || q.includes('ketone') || q.includes('cannizzaro')) {
    return {
      ncertRef: 'Class 12 Chemistry · Ch 12 (Aldehydes, Ketones & Carboxylic Acids)',
      answer:
        'Tollens’ reagent ([Ag(NH₃)₂]⁺) oxidizes aldehydes to carboxylate ions giving a silver mirror, whereas ketones do not react. Aldehydes without α-H undergo Cannizzaro disproportionation in conc. alkali.',
    }
  }
  if (q.includes('nephron') || q.includes('henle') || q.includes('urine')) {
    return {
      ncertRef: 'Class 11 Biology · Ch 19 (Excretory Products & Their Elimination)',
      answer:
        'The descending limb of Loop of Henle is permeable to water and almost impermeable to electrolytes (concentrates filtrate). The ascending limb is impermeable to water and allows electrolyte transport (dilutes filtrate).',
    }
  }

  return {
    ncertRef: `NCERT ${subject === 'General' ? 'Class 11 & 12 Core' : subject} Reference`,
    answer:
      `Offline NCERT Mode (${subject}): Connect your Gemini API key or sign in for live AI streaming, or ask about core topics like Bohr's model, Meiosis I / Pachytene, Tollens' reagent, or Nephron Loop of Henle for instant grounded NCERT references.`,
  }
}
