import anatomyFloweringPlants from './anatomy-of-flowering-plants.json'
import animalKingdom from './animal-kingdom.json'
import biodiversity from './biodiversity-and-conservation.json'
import biologicalClassification from './biological-classification.json'
import biomolecules from './biomolecules.json'
import biotechApplications from './biotechnology-and-its-applications.json'
import biotech from './biotechnology-principles-and-processes.json'
import bodyFluids from './body-fluids-and-circulation.json'
import breathingGases from './breathing-and-exchange-of-gases.json'
import cellCycle from './cell-cycle-and-cell-division.json'
import cellUnitOfLife from './cell-the-unit-of-life.json'
import chemicalCoordination from './chemical-coordination-and-integration.json'
import ecosystem from './ecosystem.json'
import evolution from './evolution.json'
import excretoryProducts from './excretory-products-and-their-elimination.json'
import humanHealthDisease from './human-health-and-disease.json'
import humanRepro from './human-reproduction.json'
import locomotionMovement from './locomotion-and-movement.json'
import microbesWelfare from './microbes-in-human-welfare.json'
import molecularInheritance from './molecular-basis-of-inheritance.json'
import morphologyFloweringPlants from './morphology-of-flowering-plants.json'
import neuralControl from './neural-control-and-coordination.json'
import organismsPopulations from './organisms-and-populations.json'
import photosynthesis from './photosynthesis-in-higher-plants.json'
import plantGrowth from './plant-growth-and-development.json'
import plantKingdom from './plant-kingdom.json'
import principlesInheritance from './principles-of-inheritance-and-variation.json'
import reproductiveHealth from './reproductive-health.json'
import respirationPlants from './respiration-in-plants.json'
import sexualReproPlants from './sexual-reproduction-in-flowering-plants.json'
import structuralOrganisation from './structural-organisation-in-animals.json'
import theLivingWorld from './the-living-world.json'

export interface BiologyPyqJson {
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

export interface BiologyChapterEntry {
  slug: string
  chapter: string
  class: '11' | '12'
  items: BiologyPyqJson[]
}

export const BIOLOGY_CHAPTER_CATALOG: BiologyChapterEntry[] = [
  {
    slug: 'the-living-world',
    chapter: 'The Living World',
    class: '11',
    items: theLivingWorld as BiologyPyqJson[],
  },
  {
    slug: 'biological-classification',
    chapter: 'Biological Classification',
    class: '11',
    items: biologicalClassification as BiologyPyqJson[],
  },
  {
    slug: 'plant-kingdom',
    chapter: 'Plant Kingdom',
    class: '11',
    items: plantKingdom as BiologyPyqJson[],
  },
  {
    slug: 'animal-kingdom',
    chapter: 'Animal Kingdom',
    class: '11',
    items: animalKingdom as BiologyPyqJson[],
  },
  {
    slug: 'morphology-of-flowering-plants',
    chapter: 'Morphology of Flowering Plants',
    class: '11',
    items: morphologyFloweringPlants as BiologyPyqJson[],
  },
  {
    slug: 'anatomy-of-flowering-plants',
    chapter: 'Anatomy of Flowering Plants',
    class: '11',
    items: anatomyFloweringPlants as BiologyPyqJson[],
  },
  {
    slug: 'structural-organisation-in-animals',
    chapter: 'Structural Organisation in Animals',
    class: '11',
    items: structuralOrganisation as BiologyPyqJson[],
  },
  {
    slug: 'cell-the-unit-of-life',
    chapter: 'Cell: The Unit of Life',
    class: '11',
    items: cellUnitOfLife as BiologyPyqJson[],
  },
  {
    slug: 'biomolecules',
    chapter: 'Biomolecules',
    class: '11',
    items: biomolecules as BiologyPyqJson[],
  },
  {
    slug: 'cell-cycle-and-cell-division',
    chapter: 'Cell Cycle & Cell Division',
    class: '11',
    items: cellCycle as BiologyPyqJson[],
  },
  {
    slug: 'photosynthesis-in-higher-plants',
    chapter: 'Photosynthesis in Higher Plants',
    class: '11',
    items: photosynthesis as BiologyPyqJson[],
  },
  {
    slug: 'respiration-in-plants',
    chapter: 'Respiration in Plants',
    class: '11',
    items: respirationPlants as BiologyPyqJson[],
  },
  {
    slug: 'plant-growth-and-development',
    chapter: 'Plant Growth and Development',
    class: '11',
    items: plantGrowth as BiologyPyqJson[],
  },
  {
    slug: 'breathing-and-exchange-of-gases',
    chapter: 'Breathing and Exchange of Gases',
    class: '11',
    items: breathingGases as BiologyPyqJson[],
  },
  {
    slug: 'body-fluids-and-circulation',
    chapter: 'Body Fluids and Circulation',
    class: '11',
    items: bodyFluids as BiologyPyqJson[],
  },
  {
    slug: 'excretory-products-and-their-elimination',
    chapter: 'Excretory Products and their Elimination',
    class: '11',
    items: excretoryProducts as BiologyPyqJson[],
  },
  {
    slug: 'locomotion-and-movement',
    chapter: 'Locomotion and Movement',
    class: '11',
    items: locomotionMovement as BiologyPyqJson[],
  },
  {
    slug: 'neural-control-and-coordination',
    chapter: 'Neural Control and Coordination',
    class: '11',
    items: neuralControl as BiologyPyqJson[],
  },
  {
    slug: 'chemical-coordination-and-integration',
    chapter: 'Chemical Coordination and Integration',
    class: '11',
    items: chemicalCoordination as BiologyPyqJson[],
  },
  {
    slug: 'sexual-reproduction-in-flowering-plants',
    chapter: 'Sexual Reproduction in Flowering Plants',
    class: '12',
    items: sexualReproPlants as BiologyPyqJson[],
  },
  {
    slug: 'human-reproduction',
    chapter: 'Human Reproduction',
    class: '12',
    items: humanRepro as BiologyPyqJson[],
  },
  {
    slug: 'reproductive-health',
    chapter: 'Reproductive Health',
    class: '12',
    items: reproductiveHealth as BiologyPyqJson[],
  },
  {
    slug: 'principles-of-inheritance-and-variation',
    chapter: 'Principles of Inheritance & Variation',
    class: '12',
    items: principlesInheritance as BiologyPyqJson[],
  },
  {
    slug: 'molecular-basis-of-inheritance',
    chapter: 'Molecular Basis of Inheritance',
    class: '12',
    items: molecularInheritance as BiologyPyqJson[],
  },
  {
    slug: 'evolution',
    chapter: 'Evolution',
    class: '12',
    items: evolution as BiologyPyqJson[],
  },
  {
    slug: 'human-health-and-disease',
    chapter: 'Human Health and Disease',
    class: '12',
    items: humanHealthDisease as BiologyPyqJson[],
  },
  {
    slug: 'microbes-in-human-welfare',
    chapter: 'Microbes in Human Welfare',
    class: '12',
    items: microbesWelfare as BiologyPyqJson[],
  },
  {
    slug: 'biotechnology-principles-and-processes',
    chapter: 'Biotechnology: Principles & Processes',
    class: '12',
    items: biotech as BiologyPyqJson[],
  },
  {
    slug: 'biotechnology-and-its-applications',
    chapter: 'Biotechnology and its Applications',
    class: '12',
    items: biotechApplications as BiologyPyqJson[],
  },
  {
    slug: 'organisms-and-populations',
    chapter: 'Organisms and Populations',
    class: '12',
    items: organismsPopulations as BiologyPyqJson[],
  },
  {
    slug: 'ecosystem',
    chapter: 'Ecosystem',
    class: '12',
    items: ecosystem as BiologyPyqJson[],
  },
  {
    slug: 'biodiversity-and-conservation',
    chapter: 'Biodiversity and Conservation',
    class: '12',
    items: biodiversity as BiologyPyqJson[],
  },
]
