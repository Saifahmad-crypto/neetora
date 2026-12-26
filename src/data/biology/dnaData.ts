export type DnaTab = 'structure' | 'replication' | 'transcription' | 'translation'

export interface DnaStep {
  title: string
  summary: string
}

export interface DnaPartInfo {
  id: string
  name: string
  ncertLine: string
}

export interface DnaTabConfig {
  id: DnaTab
  label: string
  subtitle: string
  steps: DnaStep[]
}

export const DNA_BASE_PAIRS: Array<{ left: 'A' | 'T' | 'G' | 'C'; right: 'A' | 'T' | 'G' | 'C'; hBonds: 2 | 3 }> = [
  { left: 'A', right: 'T', hBonds: 2 },
  { left: 'G', right: 'C', hBonds: 3 },
  { left: 'C', right: 'G', hBonds: 3 },
  { left: 'T', right: 'A', hBonds: 2 },
  { left: 'A', right: 'T', hBonds: 2 },
  { left: 'G', right: 'C', hBonds: 3 },
  { left: 'T', right: 'A', hBonds: 2 },
  { left: 'C', right: 'G', hBonds: 3 },
  { left: 'A', right: 'T', hBonds: 2 },
  { left: 'G', right: 'C', hBonds: 3 },
  { left: 'T', right: 'A', hBonds: 2 },
  { left: 'A', right: 'T', hBonds: 2 },
]

export const DNA_CODONS: Array<{ codon: string; anticodon: string; aa: string }> = [
  { codon: 'AUG', anticodon: 'UAC', aa: 'Met' },
  { codon: 'UUU', anticodon: 'AAA', aa: 'Phe' },
  { codon: 'GGC', anticodon: 'CCG', aa: 'Gly' },
  { codon: 'AAG', anticodon: 'UUC', aa: 'Lys' },
  { codon: 'UAA', anticodon: '—', aa: 'Stop' },
]

export const DNA_TABS: DnaTabConfig[] = [
  {
    id: 'structure',
    label: 'Structure',
    subtitle: 'Right-handed B-DNA · 10 bp/turn · pitch 3.4 nm',
    steps: [
      {
        title: 'Sugar-phosphate backbone',
        summary: "Two antiparallel polynucleotide chains run 5' → 3' and 3' → 5'.",
      },
      {
        title: 'Complementary base pairing',
        summary: 'Adenine pairs with Thymine (2 H-bonds); Guanine pairs with Cytosine (3 H-bonds).',
      },
      {
        title: 'Helical pitch & turn',
        summary: 'One complete turn has 10 base pairs over a pitch of 3.4 nm (0.34 nm per bp).',
      },
      {
        title: 'Full double helix',
        summary: 'Tap any backbone, base, or hydrogen bond to inspect its NCERT fact.',
      },
    ],
  },
  {
    id: 'replication',
    label: 'Replication',
    subtitle: 'Semiconservative DNA synthesis (5′ → 3′)',
    steps: [
      {
        title: 'Helicase opens fork',
        summary: 'Helicase unwinds the double helix at the origin, forming a Y-shaped replication fork.',
      },
      {
        title: 'RNA primer binds',
        summary: 'Short RNA primers provide a free 3′-OH group to initiate DNA synthesis.',
      },
      {
        title: 'Leading strand (continuous)',
        summary: 'DNA polymerase adds nucleotides only in the 5′ → 3′ direction continuously.',
      },
      {
        title: 'Lagging strand (Okazaki)',
        summary: 'Discontinuous Okazaki fragments are synthesised 5′ → 3′ away from the fork.',
      },
      {
        title: 'DNA ligase joins',
        summary: 'DNA ligase seals the gaps between Okazaki fragments into a continuous strand.',
      },
      {
        title: 'Semiconservative result',
        summary: 'Each daughter DNA keeps one parental strand and one newly synthesised strand.',
      },
    ],
  },
  {
    id: 'transcription',
    label: 'Transcription',
    subtitle: 'DNA template → pre-mRNA → mature mRNA',
    steps: [
      {
        title: 'Initiation',
        summary: 'RNA polymerase binds the promoter and opens DNA to read the 3′ → 5′ template strand.',
      },
      {
        title: 'Elongation',
        summary: 'RNA polymerase builds a complementary RNA strand in the 5′ → 3′ direction (U replaces T).',
      },
      {
        title: 'Termination',
        summary: 'At the terminator sequence, the newly formed pre-mRNA (hnRNA) detaches.',
      },
      {
        title: 'Capping & tailing',
        summary: 'Eukaryotes add a 5′ methyl-GTP cap and a 3′ poly-A tail (200–300 A residues).',
      },
      {
        title: 'Splicing',
        summary: 'Non-coding introns are removed and coding exons join to form mature mRNA.',
      },
    ],
  },
  {
    id: 'translation',
    label: 'Translation',
    subtitle: 'mRNA codons → polypeptide chain at ribosome',
    steps: [
      {
        title: 'Initiation at AUG',
        summary: 'Small ribosomal subunit binds mRNA; initiator tRNA (UAC) matches start codon AUG (Met).',
      },
      {
        title: 'Codon–anticodon pairing',
        summary: 'Large subunit joins; charged tRNAs bring amino acids matching each mRNA codon.',
      },
      {
        title: 'Peptide bond formation',
        summary: 'Peptide bonds link amino acids into a growing polypeptide chain.',
      },
      {
        title: 'Translocation',
        summary: 'Ribosome moves along mRNA in the 5′ → 3′ direction codon by codon.',
      },
      {
        title: 'Termination at stop codon',
        summary: 'At UAA / UAG / UGA, release factor frees the completed polypeptide.',
      },
    ],
  },
]

export const DNA_PARTS: Record<string, DnaPartInfo> = {
  backbone: {
    id: 'backbone',
    name: 'Sugar-Phosphate Backbone',
    ncertLine: 'Deoxyribose sugars and phosphate groups linked by phosphodiester bonds form the outer antiparallel strands.',
  },
  baseA: {
    id: 'baseA',
    name: 'Adenine (A)',
    ncertLine: 'A purine base that pairs specifically with Thymine (T) using 2 hydrogen bonds.',
  },
  baseT: {
    id: 'baseT',
    name: 'Thymine (T)',
    ncertLine: 'A pyrimidine base in DNA (replaced by Uracil in RNA) that pairs with Adenine (A).',
  },
  baseG: {
    id: 'baseG',
    name: 'Guanine (G)',
    ncertLine: 'A purine base that pairs specifically with Cytosine (C) using 3 hydrogen bonds.',
  },
  baseC: {
    id: 'baseC',
    name: 'Cytosine (C)',
    ncertLine: 'A pyrimidine base that pairs with Guanine (G) using 3 hydrogen bonds for extra stability.',
  },
  hbond2: {
    id: 'hbond2',
    name: '2 Hydrogen Bonds (A=T)',
    ncertLine: 'Two weak hydrogen bonds hold Adenine and Thymine together across the double helix.',
  },
  hbond3: {
    id: 'hbond3',
    name: '3 Hydrogen Bonds (G≡C)',
    ncertLine: 'Three hydrogen bonds link Guanine and Cytosine, giving GC-rich DNA higher stability.',
  },
  helicase: {
    id: 'helicase',
    name: 'Helicase Enzyme',
    ncertLine: 'Unwinds the DNA double helix by breaking hydrogen bonds to open the replication fork.',
  },
  primer: {
    id: 'primer',
    name: 'RNA Primer',
    ncertLine: 'A short RNA segment providing a free 3′-OH end for DNA polymerase to begin synthesis.',
  },
  dnaPol: {
    id: 'dnaPol',
    name: 'DNA Polymerase',
    ncertLine: 'DNA-dependent DNA polymerase catalyses polymerisation only in the 5′ → 3′ direction.',
  },
  leading: {
    id: 'leading',
    name: 'Leading Strand',
    ncertLine: 'Synthesised continuously in the 5′ → 3′ direction toward the advancing replication fork.',
  },
  okazaki: {
    id: 'okazaki',
    name: 'Okazaki Fragments',
    ncertLine: 'Short DNA segments synthesised discontinuously (5′ → 3′) on the lagging strand.',
  },
  ligase: {
    id: 'ligase',
    name: 'DNA Ligase',
    ncertLine: 'Joins adjacent Okazaki fragments by forming phosphodiester bonds to seal the backbone.',
  },
  newStrand: {
    id: 'newStrand',
    name: 'Newly Synthesised Strand',
    ncertLine: 'Each daughter helix pairs one original parental strand with one new strand (semiconservative).',
  },
  rnaPol: {
    id: 'rnaPol',
    name: 'RNA Polymerase',
    ncertLine: 'Copies the 3′ → 5′ DNA template strand into a complementary 5′ → 3′ RNA strand.',
  },
  template: {
    id: 'template',
    name: 'Template Strand (3′ → 5′)',
    ncertLine: 'Only the strand with 3′ → 5′ polarity serves as the template for transcription.',
  },
  mrna: {
    id: 'mrna',
    name: 'pre-mRNA / mRNA',
    ncertLine: 'Single-stranded RNA carrying genetic codons (with Uracil instead of Thymine) to the ribosome.',
  },
  cap: {
    id: 'cap',
    name: '5′ Cap (m7G)',
    ncertLine: 'Methyl guanosine triphosphate added to the 5′ end protects mRNA and aids ribosome binding.',
  },
  tail: {
    id: 'tail',
    name: '3′ Poly-A Tail',
    ncertLine: '200–300 adenylate residues added to the 3′ end stabilise eukaryotic mRNA.',
  },
  exon: {
    id: 'exon',
    name: 'Exon (Coding Sequence)',
    ncertLine: 'Functional sequences retained in mature mRNA after splicing.',
  },
  intron: {
    id: 'intron',
    name: 'Intron (Non-coding)',
    ncertLine: 'Intervening sequences removed from hnRNA during eukaryotic splicing.',
  },
  ribosome: {
    id: 'ribosome',
    name: 'Ribosome',
    ncertLine: 'Cellular factory (small + large subunits) that reads mRNA codons 5′ → 3′ and forms peptide bonds.',
  },
  trna: {
    id: 'trna',
    name: 'tRNA with Anticodon',
    ncertLine: 'Adapter molecule whose anticodon base-pairs with an mRNA codon to deliver the right amino acid.',
  },
  codon: {
    id: 'codon',
    name: 'mRNA Codon',
    ncertLine: 'A triplet of bases coding for an amino acid; AUG is the start codon and UAA/UAG/UGA are stop codons.',
  },
  peptide: {
    id: 'peptide',
    name: 'Polypeptide Chain',
    ncertLine: 'Amino acids joined by peptide bonds grow into a protein until a stop codon is reached.',
  },
}

export const DNA_NOTE =
  'NCERT Class 12 Biology Ch. 6 (Molecular Basis of Inheritance): B-DNA has 10 bp per turn, 3.4 nm pitch, antiparallel polarity, semiconservative replication, and central dogma DNA → mRNA → Protein.'
