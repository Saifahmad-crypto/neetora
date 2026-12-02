import type { NeetSubject } from '../types/database'

export interface SyllabusChapter {
  subject: NeetSubject
  classLevel: '11' | '12'
  chapter: string
}

export const NEET_SYLLABUS: SyllabusChapter[] = [
  // --- PHYSICS · CLASS 11 ---
  { subject: 'Physics', classLevel: '11', chapter: 'Units and Measurements' },
  { subject: 'Physics', classLevel: '11', chapter: 'Motion in a Straight Line' },
  { subject: 'Physics', classLevel: '11', chapter: 'Motion in a Plane' },
  { subject: 'Physics', classLevel: '11', chapter: 'Laws of Motion' },
  { subject: 'Physics', classLevel: '11', chapter: 'Work, Energy & Power' },
  { subject: 'Physics', classLevel: '11', chapter: 'System of Particles & Rotational Motion' },
  { subject: 'Physics', classLevel: '11', chapter: 'Gravitation' },
  { subject: 'Physics', classLevel: '11', chapter: 'Mechanical Properties of Solids' },
  { subject: 'Physics', classLevel: '11', chapter: 'Mechanical Properties of Fluids' },
  { subject: 'Physics', classLevel: '11', chapter: 'Thermal Properties of Matter' },
  { subject: 'Physics', classLevel: '11', chapter: 'Thermodynamics' },
  { subject: 'Physics', classLevel: '11', chapter: 'Kinetic Theory' },
  { subject: 'Physics', classLevel: '11', chapter: 'Oscillations' },
  { subject: 'Physics', classLevel: '11', chapter: 'Waves' },

  // --- PHYSICS · CLASS 12 ---
  { subject: 'Physics', classLevel: '12', chapter: 'Electrostatics' },
  { subject: 'Physics', classLevel: '12', chapter: 'Electrostatic Potential & Capacitance' },
  { subject: 'Physics', classLevel: '12', chapter: 'Current Electricity' },
  { subject: 'Physics', classLevel: '12', chapter: 'Moving Charges & Magnetism' },
  { subject: 'Physics', classLevel: '12', chapter: 'Magnetism & Matter' },
  { subject: 'Physics', classLevel: '12', chapter: 'Electromagnetic Induction' },
  { subject: 'Physics', classLevel: '12', chapter: 'Alternating Current' },
  { subject: 'Physics', classLevel: '12', chapter: 'Electromagnetic Waves' },
  { subject: 'Physics', classLevel: '12', chapter: 'Ray Optics' },
  { subject: 'Physics', classLevel: '12', chapter: 'Wave Optics' },
  { subject: 'Physics', classLevel: '12', chapter: 'Dual Nature of Radiation & Matter' },
  { subject: 'Physics', classLevel: '12', chapter: 'Modern Physics' },
  { subject: 'Physics', classLevel: '12', chapter: 'Nuclei' },
  { subject: 'Physics', classLevel: '12', chapter: 'Semiconductors' },

  // --- CHEMISTRY · CLASS 11 ---
  { subject: 'Chemistry', classLevel: '11', chapter: 'Some Basic Concepts of Chemistry' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Atomic Structure' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Classification of Elements & Periodicity' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Chemical Bonding' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Thermodynamics' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Equilibrium' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Redox Reactions' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Organic Chemistry: Basic Principles & Techniques' },
  { subject: 'Chemistry', classLevel: '11', chapter: 'Hydrocarbons' },

  // --- CHEMISTRY · CLASS 12 ---
  { subject: 'Chemistry', classLevel: '12', chapter: 'Solutions' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Electrochemistry' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Chemical Kinetics' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'The p-Block Elements' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'The d- and f-Block Elements' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Coordination Compounds' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Haloalkanes and Haloarenes' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Alcohols, Phenols and Ethers' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Aldehydes & Ketones' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Amines' },
  { subject: 'Chemistry', classLevel: '12', chapter: 'Biomolecules' },

  // --- BIOLOGY · CLASS 11 ---
  { subject: 'Biology', classLevel: '11', chapter: 'The Living World' },
  { subject: 'Biology', classLevel: '11', chapter: 'Biological Classification' },
  { subject: 'Biology', classLevel: '11', chapter: 'Plant Kingdom' },
  { subject: 'Biology', classLevel: '11', chapter: 'Animal Kingdom' },
  { subject: 'Biology', classLevel: '11', chapter: 'Morphology of Flowering Plants' },
  { subject: 'Biology', classLevel: '11', chapter: 'Anatomy of Flowering Plants' },
  { subject: 'Biology', classLevel: '11', chapter: 'Structural Organisation in Animals' },
  { subject: 'Biology', classLevel: '11', chapter: 'Cell: The Unit of Life' },
  { subject: 'Biology', classLevel: '11', chapter: 'Biomolecules' },
  { subject: 'Biology', classLevel: '11', chapter: 'Cell Cycle & Cell Division' },
  { subject: 'Biology', classLevel: '11', chapter: 'Photosynthesis in Higher Plants' },
  { subject: 'Biology', classLevel: '11', chapter: 'Respiration in Plants' },
  { subject: 'Biology', classLevel: '11', chapter: 'Plant Growth and Development' },
  { subject: 'Biology', classLevel: '11', chapter: 'Breathing and Exchange of Gases' },
  { subject: 'Biology', classLevel: '11', chapter: 'Body Fluids and Circulation' },
  { subject: 'Biology', classLevel: '11', chapter: 'Excretory Products and their Elimination' },
  { subject: 'Biology', classLevel: '11', chapter: 'Locomotion and Movement' },
  { subject: 'Biology', classLevel: '11', chapter: 'Neural Control and Coordination' },
  { subject: 'Biology', classLevel: '11', chapter: 'Chemical Coordination and Integration' },

  // --- BIOLOGY · CLASS 12 ---
  { subject: 'Biology', classLevel: '12', chapter: 'Sexual Reproduction in Flowering Plants' },
  { subject: 'Biology', classLevel: '12', chapter: 'Human Reproduction' },
  { subject: 'Biology', classLevel: '12', chapter: 'Reproductive Health' },
  { subject: 'Biology', classLevel: '12', chapter: 'Principles of Inheritance & Variation' },
  { subject: 'Biology', classLevel: '12', chapter: 'Molecular Basis of Inheritance' },
  { subject: 'Biology', classLevel: '12', chapter: 'Evolution' },
  { subject: 'Biology', classLevel: '12', chapter: 'Human Health and Disease' },
  { subject: 'Biology', classLevel: '12', chapter: 'Microbes in Human Welfare' },
  { subject: 'Biology', classLevel: '12', chapter: 'Biotechnology: Principles & Processes' },
  { subject: 'Biology', classLevel: '12', chapter: 'Biotechnology and its Applications' },
  { subject: 'Biology', classLevel: '12', chapter: 'Organisms and Populations' },
  { subject: 'Biology', classLevel: '12', chapter: 'Ecosystem' },
  { subject: 'Biology', classLevel: '12', chapter: 'Biodiversity and Conservation' },
]
