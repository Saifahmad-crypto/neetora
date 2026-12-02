import biotech from './biotechnology-principles-and-processes.json'
import cellCycle from './cell-cycle-and-cell-division.json'
import humanRepro from './human-reproduction.json'
import molecularInheritance from './molecular-basis-of-inheritance.json'
import photosynthesis from './photosynthesis-in-higher-plants.json'
import principlesInheritance from './principles-of-inheritance-and-variation.json'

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
    slug: 'human-reproduction',
    chapter: 'Human Reproduction',
    class: '12',
    items: humanRepro as BiologyPyqJson[],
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
    slug: 'biotechnology-principles-and-processes',
    chapter: 'Biotechnology: Principles & Processes',
    class: '12',
    items: biotech as BiologyPyqJson[],
  },
]
