import atomicStructure from './atomic-structure.json'
import chemicalBonding from './chemical-bonding.json'
import classificationPeriodicity from './classification-of-elements-and-periodicity.json'
import basicConcepts from './some-basic-concepts-of-chemistry.json'
import thermodynamics from './thermodynamics.json'

export interface ChemistryPyqJson {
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

export interface ChemistryChapterEntry {
  slug: string
  chapter: string
  class: '11' | '12'
  items: ChemistryPyqJson[]
}

export const CHEMISTRY_CHAPTER_CATALOG: ChemistryChapterEntry[] = [
  {
    slug: 'some-basic-concepts-of-chemistry',
    chapter: 'Some Basic Concepts of Chemistry',
    class: '11',
    items: basicConcepts as ChemistryPyqJson[],
  },
  {
    slug: 'atomic-structure',
    chapter: 'Atomic Structure',
    class: '11',
    items: atomicStructure as ChemistryPyqJson[],
  },
  {
    slug: 'classification-of-elements-and-periodicity',
    chapter: 'Classification of Elements & Periodicity',
    class: '11',
    items: classificationPeriodicity as ChemistryPyqJson[],
  },
  {
    slug: 'chemical-bonding',
    chapter: 'Chemical Bonding',
    class: '11',
    items: chemicalBonding as ChemistryPyqJson[],
  },
  {
    slug: 'thermodynamics',
    chapter: 'Thermodynamics',
    class: '11',
    items: thermodynamics as ChemistryPyqJson[],
  },
]
