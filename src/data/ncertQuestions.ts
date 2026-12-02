import type { NeetSubject } from '../types/database'

export interface NcertMcq {
  id: string
  subject: NeetSubject
  classLevel: '11' | '12'
  chapter: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const NCERT_QUESTION_BANK: NcertMcq[] = [
  // --- PHYSICS (Class 11 & 12) ---
  {
    id: 'phy-1',
    subject: 'Physics',
    classLevel: '12',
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
    classLevel: '11',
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
    classLevel: '12',
    chapter: 'Modern Physics',
    question:
      'In the Bohr model of the hydrogen atom, the energy of an electron in the nth orbit is proportional to:',
    options: ['n²', '1 / n', '-1 / n²', 'n'],
    correctIndex: 2,
    explanation:
      'E_n = -13.6 / n² eV for a hydrogen atom, hence inversely proportional to n².',
  },
  {
    id: 'phy-4',
    subject: 'Physics',
    classLevel: '11',
    chapter: 'Work, Energy & Power',
    question:
      'If the linear momentum of a body increases by 50%, its kinetic energy increases by:',
    options: ['50%', '100%', '125%', '225%'],
    correctIndex: 2,
    explanation:
      'K = p² / (2m). New p′ = 1.5p, so K′ = (1.5)² K = 2.25 K, which is a 125% increase.',
  },
  {
    id: 'phy-5',
    subject: 'Physics',
    classLevel: '12',
    chapter: 'Current Electricity',
    question:
      'A wire of resistance R is stretched to double its length, keeping volume constant. Its new resistance becomes:',
    options: ['R / 2', '2R', '4R', '8R'],
    correctIndex: 2,
    explanation:
      'R = ρL/A. When L doubles and volume AL is constant, A halves, so R′ = ρ(2L)/(A/2) = 4R.',
  },
  {
    id: 'phy-6',
    subject: 'Physics',
    classLevel: '12',
    chapter: 'Ray Optics',
    question:
      'The focal length of an equiconvex lens of refractive index 1.5 and radius of curvature R for both surfaces is:',
    options: ['R / 2', 'R', '1.5R', '2R'],
    correctIndex: 1,
    explanation:
      'Lens maker formula: 1/f = (μ - 1)(1/R - (-1/R)) = (1.5 - 1)(2/R) = 1/R, so f = R.',
  },
  {
    id: 'phy-7',
    subject: 'Physics',
    classLevel: '11',
    chapter: 'Gravitation',
    question:
      'The escape velocity from the surface of a planet of mass M and radius R is proportional to:',
    options: ['√(M / R)', 'M / R²', '√(M R)', 'M / R'],
    correctIndex: 0,
    explanation: 'Escape velocity v_e = √(2GM / R), hence proportional to √(M/R).',
  },
  {
    id: 'phy-8',
    subject: 'Physics',
    classLevel: '12',
    chapter: 'Semiconductors',
    question:
      'In a p-n junction diode under forward bias, the width of the depletion layer:',
    options: [
      'Increases',
      'Decreases',
      'Remains unchanged',
      'First increases then becomes infinite',
    ],
    correctIndex: 1,
    explanation:
      'Forward bias opposes the built-in barrier potential, reducing the depletion region width.',
  },

  // --- CHEMISTRY (Class 11 & 12) ---
  {
    id: 'chem-1',
    subject: 'Chemistry',
    classLevel: '11',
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
    classLevel: '12',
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
    classLevel: '11',
    chapter: 'Equilibrium',
    question:
      'For a reaction at equilibrium, if ΔG° < 0, then the equilibrium constant K satisfies:',
    options: ['K < 1', 'K = 0', 'K > 1', 'K = 1'],
    correctIndex: 2,
    explanation: 'Since ΔG° = -RT ln K, ΔG° < 0 implies ln K > 0, so K > 1.',
  },
  {
    id: 'chem-4',
    subject: 'Chemistry',
    classLevel: '11',
    chapter: 'Thermodynamics',
    question:
      'For an ideal gas undergoing an isothermal reversible expansion, which quantity is equal to zero?',
    options: ['q', 'w', 'ΔU', 'ΔS'],
    correctIndex: 2,
    explanation:
      'Internal energy U of an ideal gas depends only on temperature, so for an isothermal process ΔT = 0 ⇒ ΔU = 0.',
  },
  {
    id: 'chem-5',
    subject: 'Chemistry',
    classLevel: '12',
    chapter: 'Electrochemistry',
    question:
      'According to Kohlrausch’s law, the limiting molar conductivity of an electrolyte is:',
    options: [
      'Independent of ionic charges',
      'The sum of individual contributions of anion and cation',
      'Inversely proportional to dilution',
      'Always zero at infinite dilution',
    ],
    correctIndex: 1,
    explanation:
      'Kohlrausch’s law states Λ°_m = ν₊λ°₊ + ν₋λ°₋, the sum of limiting molar conductivities of its ions.',
  },
  {
    id: 'chem-6',
    subject: 'Chemistry',
    classLevel: '12',
    chapter: 'Coordination Compounds',
    question:
      'What is the coordination number of the central metal ion in [Co(en)₃]³⁺?',
    options: ['3', '4', '6', '2'],
    correctIndex: 2,
    explanation:
      'Ethylenediamine (en) is a bidentate ligand, so 3 en ligands form 6 coordinate bonds ⇒ coordination number = 6.',
  },
  {
    id: 'chem-7',
    subject: 'Chemistry',
    classLevel: '11',
    chapter: 'Atomic Structure',
    question:
      'The maximum number of electrons that can be accommodated in a subshell with azimuthal quantum number l = 2 is:',
    options: ['2', '6', '10', '14'],
    correctIndex: 2,
    explanation:
      'l = 2 corresponds to the d-subshell, which has (2l + 1) = 5 orbitals and holds at most 10 electrons.',
  },
  {
    id: 'chem-8',
    subject: 'Chemistry',
    classLevel: '12',
    chapter: 'Chemical Kinetics',
    question:
      'The half-life (t₁/₂) of a first-order reaction is:',
    options: [
      'Directly proportional to initial concentration',
      'Inversely proportional to initial concentration',
      'Independent of initial concentration',
      'Proportional to the square of initial concentration',
    ],
    correctIndex: 2,
    explanation:
      'For a first-order reaction, t₁/₂ = 0.693 / k, which does not depend on initial concentration [R]₀.',
  },

  // --- BIOLOGY (Class 11 & 12) ---
  {
    id: 'bio-1',
    subject: 'Biology',
    classLevel: '12',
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
    classLevel: '11',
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
    classLevel: '11',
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
  {
    id: 'bio-4',
    subject: 'Biology',
    classLevel: '11',
    chapter: 'Photosynthesis in Higher Plants',
    question:
      'In C₄ plants, the primary CO₂ acceptor is:',
    options: [
      'RuBP (5-carbon)',
      'PEP (3-carbon)',
      'OAA (4-carbon)',
      'PGA (3-carbon)',
    ],
    correctIndex: 1,
    explanation:
      'In mesophyll cells of C₄ plants, phosphoenolpyruvate (PEP) accepts CO₂ via PEPcase to form OAA.',
  },
  {
    id: 'bio-5',
    subject: 'Biology',
    classLevel: '12',
    chapter: 'Biotechnology: Principles & Processes',
    question:
      'In pBR322 vector, the selectable markers confer resistance to:',
    options: [
      'Kanamycin and Streptomycin',
      'Ampicillin and Tetracycline',
      'Chloramphenicol and Penicillin',
      'Neomycin and Rifampicin',
    ],
    correctIndex: 1,
    explanation:
      'NCERT Class 12: pBR322 carries two antibiotic resistance genes — ampᴿ (ampicillin) and tetᴿ (tetracycline).',
  },
  {
    id: 'bio-6',
    subject: 'Biology',
    classLevel: '12',
    chapter: 'Human Reproduction',
    question:
      'The hormone that reaches peak levels in the middle of the menstrual cycle to trigger ovulation is:',
    options: ['Progesterone', 'FSH', 'LH', 'Oxytocin'],
    correctIndex: 2,
    explanation:
      'Rapid secretion of LH leading to its maximum level during the mid-cycle (LH surge) induces rupture of the Graafian follicle.',
  },
  {
    id: 'bio-7',
    subject: 'Biology',
    classLevel: '11',
    chapter: 'Plant Kingdom',
    question:
      'Which group of plants is known as the "amphibians of the plant kingdom"?',
    options: ['Algae', 'Bryophytes', 'Pteridophytes', 'Gymnosperms'],
    correctIndex: 1,
    explanation:
      'Bryophytes live in soil but depend on water for sexual reproduction, hence called amphibians of the plant kingdom.',
  },
  {
    id: 'bio-8',
    subject: 'Biology',
    classLevel: '12',
    chapter: 'Ecology & Environment',
    question:
      'In a terrestrial ecosystem, the pyramid of energy is always:',
    options: [
      'Inverted',
      'Spindle-shaped',
      'Upright',
      'Variable depending on season',
    ],
    correctIndex: 2,
    explanation:
      'Energy flow is unidirectional and only ~10% transfers to the next trophic level, so the pyramid of energy is always upright.',
  },
]
