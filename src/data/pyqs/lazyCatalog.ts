import type { NcertMcq } from '../ncertQuestions'
import type { NeetSubject } from '../../types/database'

interface RawPyqJson {
  id: string
  year: number
  chapter: string
  class: '11' | '12'
  question: string
  options: [string, string, string, string]
  correctIndex: number | null
  ncertExplanation: string
  ncertRef: string
  needsImage?: boolean
  imageUrl?: string
  chapterVerified?: boolean
  setNumbers?: Record<string, number>
  molecule3dId?: string
}

export interface ChapterMeta {
  subject: NeetSubject
  slug: string
  chapter: string
  classLevel: '11' | '12'
  count: number
}

// Lightweight metadata index so chapter directories render instantly without bundling 80 JSONs.
export const CHAPTER_META_INDEX: ChapterMeta[] = [
  // Biology (32)
  { subject: 'Biology', slug: 'the-living-world', chapter: 'The Living World', classLevel: '11', count: 51 },
  { subject: 'Biology', slug: 'biological-classification', chapter: 'Biological Classification', classLevel: '11', count: 51 },
  { subject: 'Biology', slug: 'plant-kingdom', chapter: 'Plant Kingdom', classLevel: '11', count: 51 },
  { subject: 'Biology', slug: 'animal-kingdom', chapter: 'Animal Kingdom', classLevel: '11', count: 54 },
  { subject: 'Biology', slug: 'morphology-of-flowering-plants', chapter: 'Morphology of Flowering Plants', classLevel: '11', count: 54 },
  { subject: 'Biology', slug: 'anatomy-of-flowering-plants', chapter: 'Anatomy of Flowering Plants', classLevel: '11', count: 52 },
  { subject: 'Biology', slug: 'structural-organisation-in-animals', chapter: 'Structural Organisation in Animals', classLevel: '11', count: 52 },
  { subject: 'Biology', slug: 'cell-the-unit-of-life', chapter: 'Cell: The Unit of Life', classLevel: '11', count: 54 },
  { subject: 'Biology', slug: 'biomolecules', chapter: 'Biomolecules', classLevel: '11', count: 55 },
  { subject: 'Biology', slug: 'cell-cycle-and-cell-division', chapter: 'Cell Cycle & Cell Division', classLevel: '11', count: 51 },
  { subject: 'Biology', slug: 'photosynthesis-in-higher-plants', chapter: 'Photosynthesis in Higher Plants', classLevel: '11', count: 53 },
  { subject: 'Biology', slug: 'respiration-in-plants', chapter: 'Respiration in Plants', classLevel: '11', count: 52 },
  { subject: 'Biology', slug: 'plant-growth-and-development', chapter: 'Plant Growth and Development', classLevel: '11', count: 53 },
  { subject: 'Biology', slug: 'breathing-and-exchange-of-gases', chapter: 'Breathing and Exchange of Gases', classLevel: '11', count: 53 },
  { subject: 'Biology', slug: 'body-fluids-and-circulation', chapter: 'Body Fluids and Circulation', classLevel: '11', count: 52 },
  { subject: 'Biology', slug: 'excretory-products-and-their-elimination', chapter: 'Excretory Products and their Elimination', classLevel: '11', count: 52 },
  { subject: 'Biology', slug: 'locomotion-and-movement', chapter: 'Locomotion and Movement', classLevel: '11', count: 53 },
  { subject: 'Biology', slug: 'neural-control-and-coordination', chapter: 'Neural Control and Coordination', classLevel: '11', count: 51 },
  { subject: 'Biology', slug: 'chemical-coordination-and-integration', chapter: 'Chemical Coordination and Integration', classLevel: '11', count: 51 },
  { subject: 'Biology', slug: 'sexual-reproduction-in-flowering-plants', chapter: 'Sexual Reproduction in Flowering Plants', classLevel: '12', count: 53 },
  { subject: 'Biology', slug: 'human-reproduction', chapter: 'Human Reproduction', classLevel: '12', count: 8 },
  { subject: 'Biology', slug: 'reproductive-health', chapter: 'Reproductive Health', classLevel: '12', count: 12 },
  { subject: 'Biology', slug: 'principles-of-inheritance-and-variation', chapter: 'Principles of Inheritance & Variation', classLevel: '12', count: 12 },
  { subject: 'Biology', slug: 'molecular-basis-of-inheritance', chapter: 'Molecular Basis of Inheritance', classLevel: '12', count: 9 },
  { subject: 'Biology', slug: 'evolution', chapter: 'Evolution', classLevel: '12', count: 13 },
  { subject: 'Biology', slug: 'human-health-and-disease', chapter: 'Human Health and Disease', classLevel: '12', count: 12 },
  { subject: 'Biology', slug: 'microbes-in-human-welfare', chapter: 'Microbes in Human Welfare', classLevel: '12', count: 12 },
  { subject: 'Biology', slug: 'biotechnology-principles-and-processes', chapter: 'Biotechnology: Principles & Processes', classLevel: '12', count: 10 },
  { subject: 'Biology', slug: 'biotechnology-and-its-applications', chapter: 'Biotechnology and its Applications', classLevel: '12', count: 13 },
  { subject: 'Biology', slug: 'organisms-and-populations', chapter: 'Organisms and Populations', classLevel: '12', count: 13 },
  { subject: 'Biology', slug: 'ecosystem', chapter: 'Ecosystem', classLevel: '12', count: 13 },
  { subject: 'Biology', slug: 'biodiversity-and-conservation', chapter: 'Biodiversity and Conservation', classLevel: '12', count: 15 },

  // Physics (28)
  { subject: 'Physics', slug: 'units-and-measurements', chapter: 'Units and Measurements', classLevel: '11', count: 13 },
  { subject: 'Physics', slug: 'motion-in-a-straight-line', chapter: 'Motion in a Straight Line', classLevel: '11', count: 14 },
  { subject: 'Physics', slug: 'motion-in-a-plane', chapter: 'Motion in a Plane', classLevel: '11', count: 10 },
  { subject: 'Physics', slug: 'laws-of-motion', chapter: 'Laws of Motion', classLevel: '11', count: 14 },
  { subject: 'Physics', slug: 'work-energy-and-power', chapter: 'Work, Energy & Power', classLevel: '11', count: 14 },
  { subject: 'Physics', slug: 'system-of-particles-and-rotational-motion', chapter: 'System of Particles & Rotational Motion', classLevel: '11', count: 14 },
  { subject: 'Physics', slug: 'gravitation', chapter: 'Gravitation', classLevel: '11', count: 11 },
  { subject: 'Physics', slug: 'mechanical-properties-of-solids', chapter: 'Mechanical Properties of Solids', classLevel: '11', count: 11 },
  { subject: 'Physics', slug: 'mechanical-properties-of-fluids', chapter: 'Mechanical Properties of Fluids', classLevel: '11', count: 12 },
  { subject: 'Physics', slug: 'thermal-properties-of-matter', chapter: 'Thermal Properties of Matter', classLevel: '11', count: 11 },
  { subject: 'Physics', slug: 'thermodynamics', chapter: 'Thermodynamics', classLevel: '11', count: 11 },
  { subject: 'Physics', slug: 'kinetic-theory', chapter: 'Kinetic Theory', classLevel: '11', count: 12 },
  { subject: 'Physics', slug: 'oscillations', chapter: 'Oscillations', classLevel: '11', count: 12 },
  { subject: 'Physics', slug: 'waves', chapter: 'Waves', classLevel: '11', count: 11 },
  { subject: 'Physics', slug: 'electrostatics', chapter: 'Electrostatics', classLevel: '12', count: 11 },
  { subject: 'Physics', slug: 'electrostatic-potential-and-capacitance', chapter: 'Electrostatic Potential & Capacitance', classLevel: '12', count: 13 },
  { subject: 'Physics', slug: 'current-electricity', chapter: 'Current Electricity', classLevel: '12', count: 15 },
  { subject: 'Physics', slug: 'moving-charges-and-magnetism', chapter: 'Moving Charges & Magnetism', classLevel: '12', count: 15 },
  { subject: 'Physics', slug: 'magnetism-and-matter', chapter: 'Magnetism & Matter', classLevel: '12', count: 10 },
  { subject: 'Physics', slug: 'electromagnetic-induction', chapter: 'Electromagnetic Induction', classLevel: '12', count: 12 },
  { subject: 'Physics', slug: 'alternating-current', chapter: 'Alternating Current', classLevel: '12', count: 13 },
  { subject: 'Physics', slug: 'electromagnetic-waves', chapter: 'Electromagnetic Waves', classLevel: '12', count: 12 },
  { subject: 'Physics', slug: 'ray-optics', chapter: 'Ray Optics', classLevel: '12', count: 14 },
  { subject: 'Physics', slug: 'wave-optics', chapter: 'Wave Optics', classLevel: '12', count: 12 },
  { subject: 'Physics', slug: 'dual-nature-of-radiation-and-matter', chapter: 'Dual Nature of Radiation & Matter', classLevel: '12', count: 12 },
  { subject: 'Physics', slug: 'modern-physics', chapter: 'Modern Physics', classLevel: '12', count: 12 },
  { subject: 'Physics', slug: 'nuclei', chapter: 'Nuclei', classLevel: '12', count: 12 },
  { subject: 'Physics', slug: 'semiconductors', chapter: 'Semiconductors', classLevel: '12', count: 14 },

  // Chemistry (20)
  { subject: 'Chemistry', slug: 'some-basic-concepts-of-chemistry', chapter: 'Some Basic Concepts of Chemistry', classLevel: '11', count: 12 },
  { subject: 'Chemistry', slug: 'atomic-structure', chapter: 'Atomic Structure', classLevel: '11', count: 12 },
  { subject: 'Chemistry', slug: 'classification-of-elements-and-periodicity', chapter: 'Classification of Elements & Periodicity', classLevel: '11', count: 11 },
  { subject: 'Chemistry', slug: 'chemical-bonding', chapter: 'Chemical Bonding', classLevel: '11', count: 13 },
  { subject: 'Chemistry', slug: 'thermodynamics', chapter: 'Thermodynamics', classLevel: '11', count: 12 },
  { subject: 'Chemistry', slug: 'equilibrium', chapter: 'Equilibrium', classLevel: '11', count: 13 },
  { subject: 'Chemistry', slug: 'redox-reactions', chapter: 'Redox Reactions', classLevel: '11', count: 11 },
  { subject: 'Chemistry', slug: 'organic-chemistry-basic-principles-and-techniques', chapter: 'Organic Chemistry: Basic Principles & Techniques', classLevel: '11', count: 14 },
  { subject: 'Chemistry', slug: 'hydrocarbons', chapter: 'Hydrocarbons', classLevel: '11', count: 13 },
  { subject: 'Chemistry', slug: 'solutions', chapter: 'Solutions', classLevel: '12', count: 12 },
  { subject: 'Chemistry', slug: 'electrochemistry', chapter: 'Electrochemistry', classLevel: '12', count: 12 },
  { subject: 'Chemistry', slug: 'chemical-kinetics', chapter: 'Chemical Kinetics', classLevel: '12', count: 13 },
  { subject: 'Chemistry', slug: 'the-d-and-f-block-elements', chapter: 'The d- and f-Block Elements', classLevel: '12', count: 13 },
  { subject: 'Chemistry', slug: 'coordination-compounds', chapter: 'Coordination Compounds', classLevel: '12', count: 13 },
  { subject: 'Chemistry', slug: 'haloalkanes-and-haloarenes', chapter: 'Haloalkanes and Haloarenes', classLevel: '12', count: 12 },
  { subject: 'Chemistry', slug: 'alcohols-phenols-and-ethers', chapter: 'Alcohols, Phenols and Ethers', classLevel: '12', count: 12 },
  { subject: 'Chemistry', slug: 'aldehydes-and-ketones', chapter: 'Aldehydes & Ketones', classLevel: '12', count: 11 },
  { subject: 'Chemistry', slug: 'amines', chapter: 'Amines', classLevel: '12', count: 12 },
  { subject: 'Chemistry', slug: 'biomolecules', chapter: 'Biomolecules', classLevel: '12', count: 11 },
  { subject: 'Chemistry', slug: 'the-p-block-elements', chapter: 'The p-Block Elements', classLevel: '12', count: 11 },
]

const pyqModules = import.meta.glob<{ default: RawPyqJson[] }>(
  './{biology,physics,chemistry}/*.json',
)

const chapterCache = new Map<string, NcertMcq[]>()

function mapRawToMcq(subject: NeetSubject, items: RawPyqJson[]): NcertMcq[] {
  return items.map((item) => ({
    id: item.id,
    subject,
    classLevel: item.class,
    chapter: item.chapter,
    year: item.year,
    ncertRef: item.ncertRef,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.ncertExplanation,
    needsImage: item.needsImage,
    imageUrl: item.imageUrl,
    chapterVerified: item.chapterVerified,
    setNumbers: item.setNumbers,
    molecule3dId: item.molecule3dId,
  }))
}

export function getChapterMeta(
  subject: NeetSubject,
  chapter: string,
): ChapterMeta | undefined {
  return CHAPTER_META_INDEX.find(
    (m) => m.subject === subject && m.chapter === chapter,
  )
}

export function hasChapterPyqs(subject: NeetSubject, chapter: string): boolean {
  const meta = getChapterMeta(subject, chapter)
  return Boolean(meta && meta.count > 0)
}

export async function loadChapterQuestions(
  subject: NeetSubject,
  chapter: string,
): Promise<NcertMcq[]> {
  const meta = getChapterMeta(subject, chapter)
  if (!meta) return []
  const cacheKey = `${subject}:${meta.slug}`
  const cached = chapterCache.get(cacheKey)
  if (cached) return cached

  const modulePath = `./${subject.toLowerCase()}/${meta.slug}.json`
  const loader = pyqModules[modulePath]
  if (!loader) return []

  const mod = await loader()
  const mapped = mapRawToMcq(subject, mod.default ?? [])
  chapterCache.set(cacheKey, mapped)
  return mapped
}

export async function loadSubjectQuestions(
  subject: NeetSubject,
): Promise<NcertMcq[]> {
  const entries = CHAPTER_META_INDEX.filter((m) => m.subject === subject)
  const lists = await Promise.all(
    entries.map((entry) => loadChapterQuestions(subject, entry.chapter)),
  )
  return lists.flat()
}

export async function loadQuestionsByIds(ids: string[]): Promise<NcertMcq[]> {
  if (ids.length === 0) return []
  const idSet = new Set(ids)
  const subjects: NeetSubject[] = ['Biology', 'Physics', 'Chemistry']
  const all = await Promise.all(subjects.map((s) => loadSubjectQuestions(s)))
  return all.flat().filter((q) => idSet.has(q.id))
}

function shuffleSlice<T>(items: T[], count: number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, count)
}

function isGradedReady(q: NcertMcq): boolean {
  return q.correctIndex !== null && (!q.needsImage || Boolean(q.imageUrl))
}

export async function generatePyqMockSet(
  mode: 'full' | NeetSubject,
): Promise<NcertMcq[]> {
  if (mode === 'full') {
    const [phy, chem, bio] = await Promise.all([
      loadSubjectQuestions('Physics'),
      loadSubjectQuestions('Chemistry'),
      loadSubjectQuestions('Biology'),
    ])
    return [
      ...shuffleSlice(phy.filter(isGradedReady), 45),
      ...shuffleSlice(chem.filter(isGradedReady), 45),
      ...shuffleSlice(bio.filter(isGradedReady), 90),
    ]
  }
  const pool = (await loadSubjectQuestions(mode)).filter(isGradedReady)
  return shuffleSlice(pool, 45)
}

export async function generateDailySprintSet(): Promise<NcertMcq[]> {
  const [bio, chem, phy] = await Promise.all([
    loadSubjectQuestions('Biology'),
    loadSubjectQuestions('Chemistry'),
    loadSubjectQuestions('Physics'),
  ])
  return [
    ...shuffleSlice(bio.filter(isGradedReady), 4),
    ...shuffleSlice(chem.filter(isGradedReady), 3),
    ...shuffleSlice(phy.filter(isGradedReady), 3),
  ]
}

export async function generateCustomChapterTest(
  selections: Array<{ subject: NeetSubject; chapter: string }>,
  count: number,
): Promise<NcertMcq[]> {
  if (selections.length === 0) return []
  const lists = await Promise.all(
    selections.map((s) => loadChapterQuestions(s.subject, s.chapter)),
  )
  return shuffleSlice(lists.flat().filter(isGradedReady), count)
}
