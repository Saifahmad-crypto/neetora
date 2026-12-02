import alternatingCurrent from './alternating-current.json'
import currentElectricity from './current-electricity.json'
import dualNature from './dual-nature-of-radiation-and-matter.json'
import electromagneticInduction from './electromagnetic-induction.json'
import electromagneticWaves from './electromagnetic-waves.json'
import electrostaticPotential from './electrostatic-potential-and-capacitance.json'
import electrostatics from './electrostatics.json'
import gravitation from './gravitation.json'
import kineticTheory from './kinetic-theory.json'
import lawsOfMotion from './laws-of-motion.json'
import magnetismMatter from './magnetism-and-matter.json'
import mechanicalFluids from './mechanical-properties-of-fluids.json'
import mechanicalSolids from './mechanical-properties-of-solids.json'
import modernPhysics from './modern-physics.json'
import motionInAPlane from './motion-in-a-plane.json'
import motionInAStraightLine from './motion-in-a-straight-line.json'
import movingCharges from './moving-charges-and-magnetism.json'
import nuclei from './nuclei.json'
import oscillations from './oscillations.json'
import rayOptics from './ray-optics.json'
import semiconductors from './semiconductors.json'
import systemRotational from './system-of-particles-and-rotational-motion.json'
import thermalProperties from './thermal-properties-of-matter.json'
import thermodynamics from './thermodynamics.json'
import unitsAndMeasurements from './units-and-measurements.json'
import waveOptics from './wave-optics.json'
import waves from './waves.json'
import workEnergyPower from './work-energy-and-power.json'

export interface PhysicsPyqJson {
  id: string
  year: number
  chapter: string
  class: '11' | '12'
  question: string
  options: [string, string, string, string]
  correctIndex: number
  ncertExplanation: string
  ncertRef: string
}

export interface PhysicsChapterEntry {
  slug: string
  chapter: string
  class: '11' | '12'
  items: PhysicsPyqJson[]
}

export const PHYSICS_CHAPTER_CATALOG: PhysicsChapterEntry[] = [
  {
    slug: 'units-and-measurements',
    chapter: 'Units and Measurements',
    class: '11',
    items: unitsAndMeasurements as PhysicsPyqJson[],
  },
  {
    slug: 'motion-in-a-straight-line',
    chapter: 'Motion in a Straight Line',
    class: '11',
    items: motionInAStraightLine as PhysicsPyqJson[],
  },
  {
    slug: 'motion-in-a-plane',
    chapter: 'Motion in a Plane',
    class: '11',
    items: motionInAPlane as PhysicsPyqJson[],
  },
  {
    slug: 'laws-of-motion',
    chapter: 'Laws of Motion',
    class: '11',
    items: lawsOfMotion as PhysicsPyqJson[],
  },
  {
    slug: 'work-energy-and-power',
    chapter: 'Work, Energy & Power',
    class: '11',
    items: workEnergyPower as PhysicsPyqJson[],
  },
  {
    slug: 'system-of-particles-and-rotational-motion',
    chapter: 'System of Particles & Rotational Motion',
    class: '11',
    items: systemRotational as PhysicsPyqJson[],
  },
  {
    slug: 'gravitation',
    chapter: 'Gravitation',
    class: '11',
    items: gravitation as PhysicsPyqJson[],
  },
  {
    slug: 'mechanical-properties-of-solids',
    chapter: 'Mechanical Properties of Solids',
    class: '11',
    items: mechanicalSolids as PhysicsPyqJson[],
  },
  {
    slug: 'mechanical-properties-of-fluids',
    chapter: 'Mechanical Properties of Fluids',
    class: '11',
    items: mechanicalFluids as PhysicsPyqJson[],
  },
  {
    slug: 'thermal-properties-of-matter',
    chapter: 'Thermal Properties of Matter',
    class: '11',
    items: thermalProperties as PhysicsPyqJson[],
  },
  {
    slug: 'thermodynamics',
    chapter: 'Thermodynamics',
    class: '11',
    items: thermodynamics as PhysicsPyqJson[],
  },
  {
    slug: 'kinetic-theory',
    chapter: 'Kinetic Theory',
    class: '11',
    items: kineticTheory as PhysicsPyqJson[],
  },
  {
    slug: 'oscillations',
    chapter: 'Oscillations',
    class: '11',
    items: oscillations as PhysicsPyqJson[],
  },
  {
    slug: 'waves',
    chapter: 'Waves',
    class: '11',
    items: waves as PhysicsPyqJson[],
  },
  {
    slug: 'electrostatics',
    chapter: 'Electrostatics',
    class: '12',
    items: electrostatics as PhysicsPyqJson[],
  },
  {
    slug: 'electrostatic-potential-and-capacitance',
    chapter: 'Electrostatic Potential & Capacitance',
    class: '12',
    items: electrostaticPotential as PhysicsPyqJson[],
  },
  {
    slug: 'current-electricity',
    chapter: 'Current Electricity',
    class: '12',
    items: currentElectricity as PhysicsPyqJson[],
  },
  {
    slug: 'moving-charges-and-magnetism',
    chapter: 'Moving Charges & Magnetism',
    class: '12',
    items: movingCharges as PhysicsPyqJson[],
  },
  {
    slug: 'magnetism-and-matter',
    chapter: 'Magnetism & Matter',
    class: '12',
    items: magnetismMatter as PhysicsPyqJson[],
  },
  {
    slug: 'electromagnetic-induction',
    chapter: 'Electromagnetic Induction',
    class: '12',
    items: electromagneticInduction as PhysicsPyqJson[],
  },
  {
    slug: 'alternating-current',
    chapter: 'Alternating Current',
    class: '12',
    items: alternatingCurrent as PhysicsPyqJson[],
  },
  {
    slug: 'electromagnetic-waves',
    chapter: 'Electromagnetic Waves',
    class: '12',
    items: electromagneticWaves as PhysicsPyqJson[],
  },
  {
    slug: 'ray-optics',
    chapter: 'Ray Optics',
    class: '12',
    items: rayOptics as PhysicsPyqJson[],
  },
  {
    slug: 'wave-optics',
    chapter: 'Wave Optics',
    class: '12',
    items: waveOptics as PhysicsPyqJson[],
  },
  {
    slug: 'dual-nature-of-radiation-and-matter',
    chapter: 'Dual Nature of Radiation & Matter',
    class: '12',
    items: dualNature as PhysicsPyqJson[],
  },
  {
    slug: 'modern-physics',
    chapter: 'Modern Physics',
    class: '12',
    items: modernPhysics as PhysicsPyqJson[],
  },
  {
    slug: 'nuclei',
    chapter: 'Nuclei',
    class: '12',
    items: nuclei as PhysicsPyqJson[],
  },
  {
    slug: 'semiconductors',
    chapter: 'Semiconductors',
    class: '12',
    items: semiconductors as PhysicsPyqJson[],
  },
]
