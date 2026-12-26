export type CellDivMode = 'mitosis' | 'meiosis' | 'compare'

export interface CellDivStage {
  id: string
  shortLabel: string
  title: string
  summary: string
  chromosomesLabel: string
  chromosomesNum: number // numeric for graph (per cell)
  dnaLabel: string
  dnaNum: number // numeric (1=C, 2=2C, 4=4C)
  cellsCount: number
}

export interface CellDivPartInfo {
  id: string
  name: string
  category: string
  ncertNote: string
  pyq?: { year: string; prompt: string; answer: string }
}

export const MITOSIS_STAGES: CellDivStage[] = [
  {
    id: 'm-interphase',
    shortLabel: 'Interphase',
    title: 'Interphase (G₁ → S → G₂)',
    summary: 'DNA duplicates during S-phase (2C → 4C) while chromosome number stays 2n = 4; chromatin remains loose inside the intact nucleus.',
    chromosomesLabel: '2n = 4',
    chromosomesNum: 4,
    dnaLabel: '2C → 4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'm-prophase',
    shortLabel: 'Prophase',
    title: 'Prophase',
    summary: 'Chromatin condenses into distinct X-shaped chromosomes (two sister chromatids). Centrosomes move toward opposite poles.',
    chromosomesLabel: '2n = 4',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'm-metaphase',
    shortLabel: 'Metaphase',
    title: 'Metaphase',
    summary: 'All 4 chromosomes align along the equatorial (metaphase) plate, attached by spindle fibres to kinetochores.',
    chromosomesLabel: '2n = 4',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'm-anaphase',
    shortLabel: 'Anaphase',
    title: 'Anaphase',
    summary: 'Centromeres split; sister chromatids separate and move toward opposite poles as daughter chromosomes.',
    chromosomesLabel: '4 → 8 (splitting)',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'm-telophase',
    shortLabel: 'Telophase',
    title: 'Telophase',
    summary: 'Chromosomes reach the poles and nuclear envelopes reform around two genetically identical daughter nuclei.',
    chromosomesLabel: '2n = 4 each',
    chromosomesNum: 4,
    dnaLabel: '2C each',
    dnaNum: 2,
    cellsCount: 1,
  },
  {
    id: 'm-cytokinesis',
    shortLabel: 'Cytokinesis',
    title: 'Cytokinesis (Animal Cell)',
    summary: 'A cleavage furrow pinches the plasma membrane inward, producing 2 identical diploid (2n = 4) daughter cells.',
    chromosomesLabel: '2n = 4 each',
    chromosomesNum: 4,
    dnaLabel: '2C each',
    dnaNum: 2,
    cellsCount: 2,
  },
]

export const MEIOSIS_STAGES: CellDivStage[] = [
  {
    id: 'me-leptotene',
    shortLabel: 'Leptotene',
    title: 'Prophase I · Leptotene',
    summary: 'Long, thin chromatin threads gradually compact and become visible inside the nucleus (2n = 4, 4C).',
    chromosomesLabel: '2n = 4',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'me-zygotene',
    shortLabel: 'Zygotene',
    title: 'Prophase I · Zygotene (Synapsis)',
    summary: 'Homologous maternal and paternal chromosomes pair side-by-side (synapsis) to form 2 bivalents via the synaptonemal complex.',
    chromosomesLabel: '2n = 4 (2 pairs)',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'me-pachytene',
    shortLabel: 'Pachytene',
    title: 'Prophase I · Pachytene (Crossing Over)',
    summary: 'Non-sister chromatids of homologous pairs exchange genetic segments at recombination nodules (crossing over).',
    chromosomesLabel: '2n = 4 (tetrads)',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'me-diplotene',
    shortLabel: 'Diplotene',
    title: 'Prophase I · Diplotene (Chiasmata)',
    summary: 'The synaptonemal complex dissolves; homologous pairs separate slightly except at X-shaped crossing points called chiasmata.',
    chromosomesLabel: '2n = 4',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'me-diakinesis',
    shortLabel: 'Diakinesis',
    title: 'Prophase I · Diakinesis',
    summary: 'Terminalisation of chiasmata completes; chromosomes fully condense and the nuclear envelope begins to break down.',
    chromosomesLabel: '2n = 4',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'me-meta1',
    shortLabel: 'Meta I',
    title: 'Metaphase I',
    summary: 'Bivalent pairs align in two rows on the equatorial plate; microtubules from opposite poles attach to homologous pairs.',
    chromosomesLabel: '2n = 4',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'me-ana1',
    shortLabel: 'Ana I',
    title: 'Anaphase I (Reduction)',
    summary: 'Homologous chromosomes separate to opposite poles while sister chromatids remain joined at their centromeres.',
    chromosomesLabel: '2n = 4 (reducing)',
    chromosomesNum: 4,
    dnaLabel: '4C',
    dnaNum: 4,
    cellsCount: 1,
  },
  {
    id: 'me-telo1',
    shortLabel: 'Cyto I',
    title: 'Telophase I & Cytokinesis I',
    summary: 'Two haploid (n = 2) daughter cells form; chromosomes still hold recombinant sister chromatids (2C DNA each).',
    chromosomesLabel: 'n = 2 each',
    chromosomesNum: 2,
    dnaLabel: '2C each',
    dnaNum: 2,
    cellsCount: 2,
  },
  {
    id: 'me-pro2',
    shortLabel: 'Pro II',
    title: 'Prophase II',
    summary: 'Spindle apparatus reforms in both haploid cells without any further DNA replication.',
    chromosomesLabel: 'n = 2 each',
    chromosomesNum: 2,
    dnaLabel: '2C each',
    dnaNum: 2,
    cellsCount: 2,
  },
  {
    id: 'me-meta2',
    shortLabel: 'Meta II',
    title: 'Metaphase II',
    summary: 'Chromosomes line up singly along the equatorial plate of each haploid cell.',
    chromosomesLabel: 'n = 2 each',
    chromosomesNum: 2,
    dnaLabel: '2C each',
    dnaNum: 2,
    cellsCount: 2,
  },
  {
    id: 'me-ana2',
    shortLabel: 'Ana II',
    title: 'Anaphase II',
    summary: 'Centromeres finally split; sister chromatids move to opposite poles inside both haploid cells.',
    chromosomesLabel: 'n = 2 (splitting)',
    chromosomesNum: 2,
    dnaLabel: '2C each',
    dnaNum: 2,
    cellsCount: 2,
  },
  {
    id: 'me-telo2',
    shortLabel: 'Cyto II',
    title: 'Telophase II & Cytokinesis II',
    summary: 'Four genetically distinct haploid (n = 2) daughter cells form, each with C amount of DNA.',
    chromosomesLabel: '4 × (n = 2)',
    chromosomesNum: 2,
    dnaLabel: 'C each',
    dnaNum: 1,
    cellsCount: 4,
  },
]

export const CELL_DIV_PARTS: Record<string, CellDivPartInfo> = {
  membrane: {
    id: 'membrane',
    name: 'Plasma Membrane',
    category: 'Cell Boundary',
    ncertNote:
      'In animal cells, cytokinesis occurs via a cleavage furrow that deepens inward from the plasma membrane.\nPlant cells instead build a rigid cell plate from the centre outward.',
    pyq: {
      year: 'NEET 2019',
      prompt: 'Cytokinesis in animal cells occurs by?',
      answer: 'A furrow in the plasma membrane (centripetal).',
    },
  },
  nucleus: {
    id: 'nucleus',
    name: 'Nuclear Envelope',
    category: 'Organelle',
    ncertNote:
      'Encloses chromatin during interphase, dissolves by late prophase / diakinesis, and reforms during telophase.\nAllows spindle fibres to reach kinetochores during metaphase.',
  },
  maternal: {
    id: 'maternal',
    name: 'Maternal Chromosome',
    category: 'Homologous Pair',
    ncertNote:
      'One member of each homologous pair inherited from the mother.\nPairs with its matching paternal homologue during zygotene (synapsis) of Meiosis I.',
    pyq: {
      year: 'NEET 2020',
      prompt: 'Synapsis occurs between?',
      answer: 'Two homologous chromosomes.',
    },
  },
  paternal: {
    id: 'paternal',
    name: 'Paternal Chromosome',
    category: 'Homologous Pair',
    ncertNote:
      'The matching homologous chromosome inherited from the father.\nExchanges segments with non-sister maternal chromatids during pachytene crossing over.',
    pyq: {
      year: 'NEET 2022',
      prompt: 'Crossing over occurs in which substage of Prophase I?',
      answer: 'Pachytene (catalysed by recombinase).',
    },
  },
  centrosome: {
    id: 'centrosome',
    name: 'Centrosome & Spindle',
    category: 'Mitotic Apparatus',
    ncertNote:
      'Duplicates during S-phase and migrates to opposite poles to radiate spindle microtubules.\nSpindle fibres attach to kinetochores to pull chromosomes accurately apart.',
    pyq: {
      year: 'NEET 2021',
      prompt: 'Spindle fibres attach to which structure on chromosomes?',
      answer: 'Kinetochore at the centromere.',
    },
  },
  chiasma: {
    id: 'chiasma',
    name: 'Chiasmata (Crossing Over)',
    category: 'Recombination Site',
    ncertNote:
      'X-shaped contact points visible during diplotene where non-sister chromatids exchanged DNA during pachytene.\nTerminalisation shifts chiasmata toward the ends during diakinesis.',
    pyq: {
      year: 'NEET 2023',
      prompt: 'X-shaped structures called chiasmata are distinctly visible during?',
      answer: 'Diplotene.',
    },
  },
}

export const CELL_DIV_NOTE = 'NCERT Class 11 Biology Ch. 10 · Cell Cycle & Cell Division'
