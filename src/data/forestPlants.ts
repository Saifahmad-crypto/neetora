export type ForestPlantKey =
  | 'banyan'
  | 'peepal'
  | 'neem'
  | 'tulsi'
  | 'pea'
  | 'mustard'
  | 'hibiscus'
  | 'bryophyllum'
  | 'mimosa'
  | 'wheat'

export interface ForestPlantMeta {
  key: ForestPlantKey
  name: string
  ncertChapter: string
}

export const FOREST_PLANTS: ForestPlantMeta[] = [
  {
    key: 'banyan',
    name: 'Banyan',
    ncertChapter: 'Class 11 · Morphology of Flowering Plants',
  },
  {
    key: 'peepal',
    name: 'Peepal',
    ncertChapter: 'Class 11 · Morphology of Flowering Plants',
  },
  {
    key: 'neem',
    name: 'Neem',
    ncertChapter: 'Class 11 · Morphology of Flowering Plants',
  },
  {
    key: 'tulsi',
    name: 'Tulsi',
    ncertChapter: 'Class 11 · Morphology of Flowering Plants',
  },
  {
    key: 'pea',
    name: 'Pea',
    ncertChapter: 'Class 12 · Principles of Inheritance and Variation',
  },
  {
    key: 'mustard',
    name: 'Mustard',
    ncertChapter: 'Class 11 · Morphology of Flowering Plants',
  },
  {
    key: 'hibiscus',
    name: 'Hibiscus',
    ncertChapter: 'Class 11 · Morphology of Flowering Plants',
  },
  {
    key: 'bryophyllum',
    name: 'Bryophyllum',
    ncertChapter: 'Class 11 · Morphology of Flowering Plants',
  },
  {
    key: 'mimosa',
    name: 'Mimosa',
    ncertChapter: 'Class 11 · Plant Growth and Development',
  },
  {
    key: 'wheat',
    name: 'Wheat',
    ncertChapter: 'Class 11 · Biological Classification',
  },
]

export function getForestPlantMeta(key: string): ForestPlantMeta {
  return FOREST_PLANTS.find((p) => p.key === key) ?? FOREST_PLANTS[0]
}
