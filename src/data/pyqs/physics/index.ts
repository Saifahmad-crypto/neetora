import lawsOfMotion from './laws-of-motion.json'
import motionInAPlane from './motion-in-a-plane.json'
import motionInAStraightLine from './motion-in-a-straight-line.json'
import unitsAndMeasurements from './units-and-measurements.json'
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
]
