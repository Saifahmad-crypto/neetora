import type { NeetSubject } from '../types/database'

export interface NcertMcq {
  id: string
  subject: NeetSubject
  chapter: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const NCERT_QUESTION_BANK: NcertMcq[] = [
  {
    id: 'phy-1',
    subject: 'Physics',
    chapter: 'Electrostatics',
    question:
      'Two point charges +q and -q are placed at distance d apart. What is the electric field at the midpoint between them?',
    options: [
      'Zero',
      'Directed towards -q with magnitude 8kq / d²',
      'Directed towards +q with magnitude 4kq / d²',
      'Directed towards -q with magnitude 2kq / d²',
    ],
    correctIndex: 1,
    explanation:
      'At the midpoint (r = d/2), fields from +q and -q both point towards -q, so E = kq/(d/2)² + kq/(d/2)² = 8kq/d².',
  },
  {
    id: 'phy-2',
    subject: 'Physics',
    chapter: 'Laws of Motion',
    question:
      'A block of mass m rests on a rough horizontal surface with coefficient of static friction μ. The minimum horizontal force required to just move it is:',
    options: ['μmg / 2', 'mg / μ', 'μmg', '2μmg'],
    correctIndex: 2,
    explanation:
      'Limiting static friction f_max = μN = μmg on a horizontal surface.',
  },
  {
    id: 'phy-3',
    subject: 'Physics',
    chapter: 'Modern Physics',
    question:
      'In the Bohr model of the hydrogen atom, the energy of an electron in the nth orbit is proportional to:',
    options: ['n²', '1 / n', '-1 / n²', 'n'],
    correctIndex: 2,
    explanation:
      'E_n = -13.6 / n² eV for a hydrogen atom, hence inversely proportional to n².',
  },
  {
    id: 'chem-1',
    subject: 'Chemistry',
    chapter: 'Chemical Bonding',
    question:
      'According to VSEPR theory, which molecule has a trigonal pyramidal geometry?',
    options: ['BF₃', 'NH₃', 'CH₄', 'SF₆'],
    correctIndex: 1,
    explanation:
      'NH₃ has 3 bond pairs and 1 lone pair on nitrogen (sp³ hybridized), resulting in trigonal pyramidal geometry.',
  },
  {
    id: 'chem-2',
    subject: 'Chemistry',
    chapter: 'Aldehydes & Ketones',
    question:
      'Which reagent distinguishes propanal from propanone in a single test?',
    options: [
      '2,4-DNP reagent',
      'Tollens’ reagent',
      'Sodium bisulphite',
      'Grignard reagent',
    ],
    correctIndex: 1,
    explanation:
      'Tollens’ reagent gives a silver mirror with aldehydes (propanal) but not with ketones (propanone).',
  },
  {
    id: 'chem-3',
    subject: 'Chemistry',
    chapter: 'Equilibrium',
    question:
      'For a reaction at equilibrium, if ΔG° < 0, then the equilibrium constant K satisfies:',
    options: ['K < 1', 'K = 0', 'K > 1', 'K = 1'],
    correctIndex: 2,
    explanation: 'Since ΔG° = -RT ln K, ΔG° < 0 implies ln K > 0, so K > 1.',
  },
  {
    id: 'bio-1',
    subject: 'Biology',
    chapter: 'Molecular Basis of Inheritance',
    question:
      'In eukaryotes, RNA Polymerase III is responsible for transcribing:',
    options: [
      'rRNAs (28S, 18S, 5.8S)',
      'hnRNA (precursor of mRNA)',
      'tRNA, 5srRNA, and snRNAs',
      'Mitochondrial mRNA only',
    ],
    correctIndex: 2,
    explanation:
      'NCERT Class 12: RNA Pol I transcribes rRNAs (28S, 18S, 5.8S), Pol II transcribes hnRNA, and Pol III transcribes tRNA, 5srRNA, and snRNAs.',
  },
  {
    id: 'bio-2',
    subject: 'Biology',
    chapter: 'Cell Cycle & Division',
    question:
      'Crossing over between non-sister chromatids of homologous chromosomes occurs during which substage of Prophase I?',
    options: ['Leptotene', 'Zygotene', 'Pachytene', 'Diplotene'],
    correctIndex: 2,
    explanation:
      'Recombination nodules appear and crossing over mediated by recombinase takes place during Pachytene.',
  },
  {
    id: 'bio-3',
    subject: 'Biology',
    chapter: 'Human Physiology',
    question:
      'Which part of the human nephron is impermeable to water but allows transport of electrolytes actively or passively?',
    options: [
      'Descending limb of Loop of Henle',
      'Ascending limb of Loop of Henle',
      'Proximal convoluted tubule',
      'Collecting duct',
    ],
    correctIndex: 1,
    explanation:
      'The ascending limb of the Loop of Henle is impermeable to water while allowing electrolyte transport, diluting the filtrate.',
  },
]
