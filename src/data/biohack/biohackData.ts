import { BIOHACK_CLASS11_EXTRA } from './biohackClass11Extra'
import { BIOHACK_CLASS12_EXTRA } from './biohackClass12Extra'
import { BIOHACK_MORE_QUESTIONS } from './biohackMoreQuestions'
import { BIOHACK_PDF_EXTRACTED } from './biohackPdfExtracted'

export type BioHackQuestionType = 'tf' | 'fib'

export interface BioHackItem {
  id: string
  type: BioHackQuestionType
  /** For 'fib', use ___ to mark the blank(s). For 'tf', state the NCERT statement. */
  prompt: string
  /** For 'tf': 'True' | 'False'. For 'fib': exact expected answer(s). */
  answer: string
  /** Optional NCERT line reference / explanation */
  explanation?: string
}

export interface BioHackChapter {
  slug: string
  title: string
  classLevel: '11' | '12'
  unit: string
  items: BioHackItem[]
}

const BASE_BIOHACK_CHAPTERS: BioHackChapter[] = [
  {
    slug: 'the-living-world',
    title: 'The Living World',
    classLevel: '11',
    unit: 'Diversity in the Living World',
    items: [
      {
        id: 'bh-lw-1',
        type: 'fib',
        prompt:
          'Increase in ___ and increase in ___ are twin characteristics of growth.',
        answer: 'mass, number of individuals',
        explanation: 'NCERT Class 11, Ch. 1: Twin characteristics of growth.',
      },
      {
        id: 'bh-lw-2',
        type: 'tf',
        prompt:
          'In majority of higher animals and plants, growth and reproduction are mutually inclusive events.',
        answer: 'False',
        explanation:
          'They are mutually exclusive events in higher animals and plants (inclusive in unicellular organisms).',
      },
      {
        id: 'bh-lw-3',
        type: 'fib',
        prompt:
          'The sum total of all the chemical reactions occurring in our body is called ___.',
        answer: 'metabolism',
      },
      {
        id: 'bh-lw-4',
        type: 'tf',
        prompt:
          'Metabolic reactions can be demonstrated outside the body in cell-free systems, and an isolated metabolic reaction in vitro is a living thing.',
        answer: 'False',
        explanation:
          'An isolated metabolic reaction outside the body is neither living nor non-living, though it is a living reaction.',
      },
      {
        id: 'bh-lw-5',
        type: 'fib',
        prompt:
          'ICBN stands for ___ and ICZN stands for ___.',
        answer:
          'International Code for Botanical Nomenclature, International Code of Zoological Nomenclature',
      },
      {
        id: 'bh-lw-6',
        type: 'tf',
        prompt:
          'In binomial nomenclature, the first word denotes the specific epithet while the second word represents the genus.',
        answer: 'False',
        explanation:
          'First word represents the genus, and the second component denotes the specific epithet.',
      },
    ],
  },
  {
    slug: 'biological-classification',
    title: 'Biological Classification',
    classLevel: '11',
    unit: 'Diversity in the Living World',
    items: [
      {
        id: 'bh-bc-1',
        type: 'fib',
        prompt:
          'R.H. Whittaker (1969) proposed a Five Kingdom Classification: Monera, Protista, Fungi, ___ and ___.',
        answer: 'Plantae, Animalia',
      },
      {
        id: 'bh-bc-2',
        type: 'tf',
        prompt:
          'Archaebacteria differ from other bacteria in having a different cell wall structure, which is responsible for their survival in extreme conditions.',
        answer: 'True',
      },
      {
        id: 'bh-bc-3',
        type: 'fib',
        prompt:
          'In cyanobacteria, specialised cells called ___ can fix atmospheric nitrogen (e.g., Nostoc and Anabaena).',
        answer: 'heterocysts',
      },
      {
        id: 'bh-bc-4',
        type: 'tf',
        prompt:
          'Mycoplasma are organisms that completely lack a cell wall and cannot survive without oxygen.',
        answer: 'False',
        explanation: 'Mycoplasma can survive without oxygen.',
      },
      {
        id: 'bh-bc-5',
        type: 'fib',
        prompt:
          'In diatoms, the cell walls form two thin overlapping shells which fit together as in a ___.',
        answer: 'soap box',
      },
      {
        id: 'bh-bc-6',
        type: 'tf',
        prompt:
          'Viroids were discovered by T.O. Diener in 1971 and consist of free RNA with a protein coat.',
        answer: 'False',
        explanation: 'Viroids lack a protein coat (hence the name viroid).',
      },
    ],
  },
  {
    slug: 'cell-the-unit-of-life',
    title: 'Cell: The Unit of Life',
    classLevel: '11',
    unit: 'Cell Structure and Functions',
    items: [
      {
        id: 'bh-cu-1',
        type: 'fib',
        prompt:
          '___ first saw and described a live cell, while ___ discovered the nucleus.',
        answer: 'Anton Von Leeuwenhoek, Robert Brown',
      },
      {
        id: 'bh-cu-2',
        type: 'tf',
        prompt:
          'The fluid mosaic model of plasma membrane was proposed by Singer and Nicolson in 1972.',
        answer: 'True',
      },
      {
        id: 'bh-cu-3',
        type: 'fib',
        prompt:
          'In human beings, the membrane of the erythrocyte has approximately ___% protein and ___% lipids.',
        answer: '52, 40',
      },
      {
        id: 'bh-cu-4',
        type: 'tf',
        prompt:
          'Endomembrane system includes endoplasmic reticulum, Golgi complex, lysosomes, mitochondria, and vacuoles.',
        answer: 'False',
        explanation:
          'Mitochondria, chloroplast, and peroxisomes are NOT part of the endomembrane system.',
      },
      {
        id: 'bh-cu-5',
        type: 'fib',
        prompt:
          'The ___ is the important site of formation of glycoproteins and glycolipids.',
        answer: 'Golgi apparatus',
      },
    ],
  },
  {
    slug: 'sexual-reproduction-in-flowering-plants',
    title: 'Sexual Reproduction in Flowering Plants',
    classLevel: '12',
    unit: 'Reproduction',
    items: [
      {
        id: 'bh-sr-1',
        type: 'fib',
        prompt:
          'The innermost wall layer of microsporangium is the ___, which nourishes the developing pollen grains.',
        answer: 'tapetum',
      },
      {
        id: 'bh-sr-2',
        type: 'tf',
        prompt:
          'Pollen grain exine is made up of sporopollenin, which can be degraded by strong acids and alkali.',
        answer: 'False',
        explanation:
          'No enzyme that degrades sporopollenin is so far known; it withstands high temperatures and strong acids/alkali.',
      },
      {
        id: 'bh-sr-3',
        type: 'fib',
        prompt:
          'In over 60% of angiosperms, pollen grains are shed at the ___-celled stage.',
        answer: '2',
      },
      {
        id: 'bh-sr-4',
        type: 'tf',
        prompt:
          'A typical angiosperm embryo sac, at maturity, though 8-nucleate is 7-celled.',
        answer: 'True',
      },
      {
        id: 'bh-sr-5',
        type: 'fib',
        prompt:
          'Primary endosperm nucleus (PEN) is formed by triple fusion and is ___ (ploidy).',
        answer: 'triploid (3n)',
      },
    ],
  },
  {
    slug: 'molecular-basis-of-inheritance',
    title: 'Molecular Basis of Inheritance',
    classLevel: '12',
    unit: 'Genetics and Evolution',
    items: [
      {
        id: 'bh-mb-1',
        type: 'fib',
        prompt:
          'A typical nucleosome contains ___ bp of DNA helix wrapped around a histone octamer.',
        answer: '200',
      },
      {
        id: 'bh-mb-2',
        type: 'tf',
        prompt:
          'Euchromatin is loosely packed, stains light, and is transcriptionally inactive.',
        answer: 'False',
        explanation: 'Euchromatin is transcriptionally active.',
      },
      {
        id: 'bh-mb-3',
        type: 'fib',
        prompt:
          'The unequivocal proof that DNA is the genetic material came from the experiments of ___ and ___.',
        answer: 'Alfred Hershey, Martha Chase',
      },
      {
        id: 'bh-mb-4',
        type: 'tf',
        prompt:
          'DNA polymerase catalyses polymerisation only in one direction, that is 5\' → 3\'.',
        answer: 'True',
      },
      {
        id: 'bh-mb-5',
        type: 'fib',
        prompt:
          'In the lac operon, ___ acts as the inducer that binds to the repressor protein.',
        answer: 'lactose (allolactose)',
      },
    ],
  },
  {
    slug: 'human-health-and-disease',
    title: 'Human Health and Disease',
    classLevel: '12',
    unit: 'Biology and Human Welfare',
    items: [
      {
        id: 'bh-hh-1',
        type: 'fib',
        prompt:
          'Typhoid fever could be confirmed by ___ test, caused by the bacterium ___.',
        answer: 'Widal, Salmonella typhi',
      },
      {
        id: 'bh-hh-2',
        type: 'tf',
        prompt:
          'Plasmodium enters the human body as sporozoites through the bite of infected female Anopheles mosquito.',
        answer: 'True',
      },
      {
        id: 'bh-hh-3',
        type: 'fib',
        prompt:
          'The yellowish fluid ___ secreted by mother during the initial days of lactation has abundant ___ antibodies.',
        answer: 'colostrum, IgA',
      },
      {
        id: 'bh-hh-4',
        type: 'tf',
        prompt:
          'Heroin (smack) is chemically diacetylmorphine and is obtained by acetylation of morphine.',
        answer: 'True',
      },
    ],
  },
]

export const BIOHACK_CHAPTERS: BioHackChapter[] = [
  ...BASE_BIOHACK_CHAPTERS,
  ...BIOHACK_CLASS11_EXTRA,
  ...BIOHACK_CLASS12_EXTRA,
].map((ch) => ({
  ...ch,
  items: [
    ...ch.items,
    ...(BIOHACK_MORE_QUESTIONS[ch.slug] ?? []),
    ...(BIOHACK_PDF_EXTRACTED[ch.slug] ?? []),
  ],
}))
