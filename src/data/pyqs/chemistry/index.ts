import atomicStructure from './atomic-structure.json'
import chemicalBonding from './chemical-bonding.json'
import chemicalKinetics from './chemical-kinetics.json'
import classificationPeriodicity from './classification-of-elements-and-periodicity.json'
import coordinationCompounds from './coordination-compounds.json'
import electrochemistry from './electrochemistry.json'
import equilibrium from './equilibrium.json'
import hydrocarbons from './hydrocarbons.json'
import organicBasicPrinciples from './organic-chemistry-basic-principles-and-techniques.json'
import redoxReactions from './redox-reactions.json'
import solutions from './solutions.json'
import basicConcepts from './some-basic-concepts-of-chemistry.json'
import dfBlock from './the-d-and-f-block-elements.json'
import pBlock from './the-p-block-elements.json'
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
  {
    slug: 'equilibrium',
    chapter: 'Equilibrium',
    class: '11',
    items: equilibrium as ChemistryPyqJson[],
  },
  {
    slug: 'redox-reactions',
    chapter: 'Redox Reactions',
    class: '11',
    items: redoxReactions as ChemistryPyqJson[],
  },
  {
    slug: 'organic-chemistry-basic-principles-and-techniques',
    chapter: 'Organic Chemistry: Basic Principles & Techniques',
    class: '11',
    items: organicBasicPrinciples as ChemistryPyqJson[],
  },
  {
    slug: 'hydrocarbons',
    chapter: 'Hydrocarbons',
    class: '11',
    items: hydrocarbons as ChemistryPyqJson[],
  },
  {
    slug: 'solutions',
    chapter: 'Solutions',
    class: '12',
    items: solutions as ChemistryPyqJson[],
  },
  {
    slug: 'electrochemistry',
    chapter: 'Electrochemistry',
    class: '12',
    items: electrochemistry as ChemistryPyqJson[],
  },
  {
    slug: 'chemical-kinetics',
    chapter: 'Chemical Kinetics',
    class: '12',
    items: chemicalKinetics as ChemistryPyqJson[],
  },
  {
    slug: 'the-p-block-elements',
    chapter: 'The p-Block Elements',
    class: '12',
    items: pBlock as ChemistryPyqJson[],
  },
  {
    slug: 'the-d-and-f-block-elements',
    chapter: 'The d- and f-Block Elements',
    class: '12',
    items: dfBlock as ChemistryPyqJson[],
  },
  {
    slug: 'coordination-compounds',
    chapter: 'Coordination Compounds',
    class: '12',
    items: coordinationCompounds as ChemistryPyqJson[],
  },
]
