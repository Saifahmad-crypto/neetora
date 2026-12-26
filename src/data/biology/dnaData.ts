export type DnaTab = 'structure' | 'replication' | 'transcription' | 'translation'

export interface DnaStep {
  shortLabel: string
  title: string
  summary: string
}

export interface DnaPyq {
  year: string
  prompt: string
  answer: string
}

export interface DnaPartInfo {
  id: string
  name: string
  category: string
  ncertNote: string // 2-3 calm lines from NCERT Class 12 Ch. 6
  pyqs: DnaPyq[]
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
    subtitle: 'B-DNA · 10 bp per turn · 3.4 nm pitch',
    steps: [
      {
        shortLabel: 'Backbone',
        title: 'Antiparallel sugar-phosphate strands',
        summary: "Two polynucleotide chains wind in opposite polarity (5′ → 3′ and 3′ → 5′), forming the outer scaffold of B-DNA.",
      },
      {
        shortLabel: 'Base Pairs',
        title: 'Complementary hydrogen bonding',
        summary: 'Purine–pyrimidine pairing keeps the helix diameter uniform at ~2 nm: A pairs with T (2 H-bonds), G pairs with C (3 H-bonds).',
      },
      {
        shortLabel: 'Helix Pitch',
        title: 'Major & minor grooves (3.4 nm pitch)',
        summary: 'One full right-handed turn holds 10 base pairs across 3.4 nm, leaving 0.34 nm between adjacent rungs.',
      },
      {
        shortLabel: 'Full Atlas',
        title: 'Complete B-DNA double helix',
        summary: 'Tap any part or leader label to smoothly zoom in, fade the surroundings, and read NCERT notes & PYQs.',
      },
    ],
  },
  {
    id: 'replication',
    label: 'Replication',
    subtitle: 'Semiconservative synthesis · 5′ → 3′ only',
    steps: [
      {
        shortLabel: 'Unwind',
        title: 'Helicase opens the fork',
        summary: 'Helicase breaks hydrogen bonds between bases at the origin, opening a Y-shaped replication fork.',
      },
      {
        shortLabel: 'Primer',
        title: 'Short RNA primers attach',
        summary: 'Primase adds short RNA primers providing the free 3′-OH end needed before DNA polymerase can begin.',
      },
      {
        shortLabel: 'Leading',
        title: 'Continuous leading strand',
        summary: 'DNA polymerase reads the 3′ → 5′ template and builds the new strand continuously in the 5′ → 3′ direction.',
      },
      {
        shortLabel: 'Okazaki',
        title: 'Discontinuous lagging strand',
        summary: 'Short Okazaki fragments form away from the fork so that synthesis still proceeds strictly 5′ → 3′.',
      },
      {
        shortLabel: 'Ligase',
        title: 'DNA ligase seals the nicks',
        summary: 'DNA ligase joins adjacent Okazaki fragments via phosphodiester bonds to yield one continuous strand.',
      },
      {
        shortLabel: 'Result',
        title: 'Semiconservative daughters',
        summary: 'Each daughter DNA keeps one original parental strand paired with one newly synthesised strand.',
      },
    ],
  },
  {
    id: 'transcription',
    label: 'Transcription',
    subtitle: 'Template DNA → pre-mRNA → mature mRNA',
    steps: [
      {
        shortLabel: 'Initiate',
        title: 'Promoter recognition & unwinding',
        summary: 'RNA polymerase binds the promoter and exposes the 3′ → 5′ template strand for copying.',
      },
      {
        shortLabel: 'Elongate',
        title: '5′ → 3′ RNA elongation',
        summary: 'RNA polymerase joins ribonucleotides (A, U, G, C) complementary to the template strand.',
      },
      {
        shortLabel: 'Terminate',
        title: 'pre-mRNA release',
        summary: 'At the terminator sequence, RNA polymerase releases the newly formed hnRNA (pre-mRNA).',
      },
      {
        shortLabel: 'Cap & Tail',
        title: 'Eukaryotic 5′ capping & 3′ tailing',
        summary: 'A 5′ methyl-GTP cap and a 3′ poly-A tail (200–300 A residues) protect and stabilise eukaryotic mRNA.',
      },
      {
        shortLabel: 'Splicing',
        title: 'Intron removal & exon joining',
        summary: 'Non-coding introns are spliced out and coding exons join to form functional mature mRNA.',
      },
    ],
  },
  {
    id: 'translation',
    label: 'Translation',
    subtitle: 'mRNA codons → polypeptide chain',
    steps: [
      {
        shortLabel: 'Start AUG',
        title: 'Initiation at start codon AUG',
        summary: 'The small ribosomal subunit binds mRNA and the initiator tRNA (anticodon UAC) pairs with AUG (Methionine).',
      },
      {
        shortLabel: 'Pairing',
        title: 'Codon–anticodon recognition',
        summary: 'The large subunit joins; charged tRNAs bring matching amino acids to each successive mRNA codon.',
      },
      {
        shortLabel: 'Peptide',
        title: 'Peptide bond formation',
        summary: 'Adjacent amino acids join via peptide bonds, lengthening the nascent polypeptide chain.',
      },
      {
        shortLabel: 'Shift',
        title: 'Ribosome translocation',
        summary: 'The ribosome advances one codon along mRNA in the 5′ → 3′ direction, freeing the previous tRNA.',
      },
      {
        shortLabel: 'Stop',
        title: 'Termination at stop codon',
        summary: 'When UAA, UAG, or UGA enters the A-site, release factors free the completed polypeptide.',
      },
    ],
  },
]

export const DNA_PARTS: Record<string, DnaPartInfo> = {
  backbone: {
    id: 'backbone',
    name: 'Sugar-Phosphate Backbone',
    category: 'Structural Scaffold',
    ncertNote:
      'Alternating deoxyribose pentose sugars and phosphate groups linked by 3′→5′ phosphodiester bonds form the outer strands.\nThe two strands run antiparallel to each other, giving DNA both chemical stability and a uniform outer geometry.',
    pyqs: [
      {
        year: 'NEET 2020',
        prompt: 'The backbone of a DNA helix is composed of?',
        answer: 'Sugar and phosphate groups (phosphodiester bonds).',
      },
    ],
  },
  phosphate: {
    id: 'phosphate',
    name: 'Phosphate Group (PO₄³⁻)',
    category: 'Backbone Unit',
    ncertNote:
      'Links the 3′-carbon of one deoxyribose sugar to the 5′-carbon of the next through a phosphodiester bond.\nGives DNA its overall negative charge, which helps it wrap tightly around positively charged histone octamers.',
    pyqs: [
      {
        year: 'NEET 2019',
        prompt: 'Why is DNA negatively charged?',
        answer: 'Due to the presence of negatively charged phosphate groups.',
      },
    ],
  },
  sugar: {
    id: 'sugar',
    name: 'Deoxyribose Sugar',
    category: 'Pentose Sugar',
    ncertNote:
      'A five-carbon pentose sugar lacking an oxygen atom at the 2′-carbon (compared to ribose in RNA).\nThis missing 2′-OH group makes DNA significantly more chemically stable than RNA for genetic storage.',
    pyqs: [
      {
        year: 'NEET 2016',
        prompt: 'Which feature makes DNA a more stable genetic material than RNA?',
        answer: 'Absence of the reactive 2′-OH group in deoxyribose sugar.',
      },
    ],
  },
  baseA: {
    id: 'baseA',
    name: 'Adenine (A)',
    category: 'Purine Base',
    ncertNote:
      'A double-ring purine nitrogenous base present in both DNA and RNA.\nPairs specifically with Thymine (T) in DNA via 2 hydrogen bonds, following Chargaff’s rule (A = T).',
    pyqs: [
      {
        year: 'NEET 2018',
        prompt: 'In DNA, if cytosine is 18%, what is the percentage of adenine?',
        answer: '32% (C = G = 18%, so A + T = 64%, A = 32%).',
      },
    ],
  },
  baseT: {
    id: 'baseT',
    name: 'Thymine (T)',
    category: 'Pyrimidine Base',
    ncertNote:
      'A single-ring pyrimidine base found exclusively in DNA (5-methyl uracil).\nIn RNA it is replaced by Uracil; thymine confers extra stability to DNA against degradation.',
    pyqs: [
      {
        year: 'AIPMT 2012',
        prompt: 'Chemically, thymine is also known as?',
        answer: '5-methyl uracil.',
      },
    ],
  },
  baseG: {
    id: 'baseG',
    name: 'Guanine (G)',
    category: 'Purine Base',
    ncertNote:
      'A double-ring purine base that pairs exclusively with Cytosine (C) through 3 hydrogen bonds.\nRegions rich in G–C pairs require higher temperature to denature.',
    pyqs: [
      {
        year: 'NEET 2017',
        prompt: 'Which base pair confers greater thermal stability to dsDNA?',
        answer: 'G–C pairs (linked by 3 hydrogen bonds).',
      },
    ],
  },
  baseC: {
    id: 'baseC',
    name: 'Cytosine (C)',
    category: 'Pyrimidine Base',
    ncertNote:
      'A single-ring pyrimidine base found in both DNA and RNA.\nAlways pairs across the helix with the purine Guanine (G) using 3 hydrogen bonds.',
    pyqs: [
      {
        year: 'NEET 2021',
        prompt: 'Purines found in both DNA and RNA are?',
        answer: 'Adenine and Guanine (Cytosine is a pyrimidine).',
      },
    ],
  },
  hbond2: {
    id: 'hbond2',
    name: 'Hydrogen Bonds (A=T)',
    category: 'Base Pairing',
    ncertNote:
      'Two weak non-covalent hydrogen bonds bridge Adenine and Thymine across the helix.\nIndividually weak so DNA can unzip easily during replication, yet collectively stable along long chromosomes.',
    pyqs: [
      {
        year: 'NEET 2015',
        prompt: 'How many hydrogen bonds occur between Adenine and Thymine?',
        answer: 'Two hydrogen bonds (A=T).',
      },
    ],
  },
  hbond3: {
    id: 'hbond3',
    name: 'Hydrogen Bonds (G≡C)',
    category: 'Base Pairing',
    ncertNote:
      'Three hydrogen bonds bridge Guanine and Cytosine, keeping the two antiparallel strands aligned.\nHigher GC content increases the melting temperature (Tm) of the DNA duplex.',
    pyqs: [
      {
        year: 'NEET 2019',
        prompt: 'Hydrogen bonds between Guanine and Cytosine number?',
        answer: 'Three hydrogen bonds (G≡C).',
      },
    ],
  },
  helicase: {
    id: 'helicase',
    name: 'Helicase Complex',
    category: 'Replication Enzyme',
    ncertNote:
      'Hexameric ring enzyme that moves along the replication fork breaking hydrogen bonds between paired bases.\nUnwinds double-stranded parental DNA into two single-stranded templates.',
    pyqs: [
      {
        year: 'NEET 2022',
        prompt: 'Which enzyme unwinds the DNA double helix at the replication fork?',
        answer: 'DNA helicase.',
      },
    ],
  },
  primer: {
    id: 'primer',
    name: 'RNA Primer',
    category: 'Replication Initiator',
    ncertNote:
      'Short RNA oligonucleotide laid down by primase complementary to the exposed template.\nProvides a free 3′-OH group because DNA polymerase cannot start a new chain from scratch.',
    pyqs: [
      {
        year: 'NEET 2016',
        prompt: 'Synthesis of DNA requires a pre-existing?',
        answer: 'Free 3′-OH end supplied by an RNA primer.',
      },
    ],
  },
  dnaPol: {
    id: 'dnaPol',
    name: 'DNA Polymerase',
    category: 'Replication Enzyme',
    ncertNote:
      'DNA-dependent DNA polymerase adds deoxynucleotides at high speed with proofreading accuracy.\nIt catalyses polymerisation strictly in the 5′ → 3′ direction.',
    pyqs: [
      {
        year: 'NEET 2023',
        prompt: 'DNA polymerase catalyses polymerisation in which direction?',
        answer: 'Only in the 5′ → 3′ direction.',
      },
    ],
  },
  leading: {
    id: 'leading',
    name: 'Leading Strand',
    category: 'New DNA Strand',
    ncertNote:
      'Formed along the template strand with 3′ → 5′ polarity facing the replication fork.\nSynthesised continuously in one uninterrupted piece as the fork opens.',
    pyqs: [
      {
        year: 'NEET 2020',
        prompt: 'On which template polarity is DNA replication continuous?',
        answer: 'Template with 3′ → 5′ polarity.',
      },
    ],
  },
  okazaki: {
    id: 'okazaki',
    name: 'Okazaki Fragments',
    category: 'Lagging Strand',
    ncertNote:
      'Short DNA segments built discontinuously on the 5′ → 3′ template strand.\nSynthesis still runs 5′ → 3′, moving away from the opening fork.',
    pyqs: [
      {
        year: 'NEET 2018',
        prompt: 'Discontinuously synthesised DNA fragments are later joined by?',
        answer: 'DNA ligase.',
      },
    ],
  },
  ligase: {
    id: 'ligase',
    name: 'DNA Ligase',
    category: 'Replication Enzyme',
    ncertNote:
      'Seals the sugar-phosphate nicks between neighbouring Okazaki fragments.\nRestores a continuous phosphodiester backbone on the lagging strand.',
    pyqs: [
      {
        year: 'NEET 2021',
        prompt: 'Which enzyme joins Okazaki fragments?',
        answer: 'DNA ligase.',
      },
    ],
  },
  newStrand: {
    id: 'newStrand',
    name: 'Daughter DNA Strand',
    category: 'Semiconservative Product',
    ncertNote:
      'Each resulting double helix retains one original parental strand and one newly built strand.\nDemonstrated experimentally in E. coli by Meselson and Stahl (1958).',
    pyqs: [
      {
        year: 'NEET 2019',
        prompt: 'Meselson and Stahl proved DNA replication is?',
        answer: 'Semiconservative.',
      },
    ],
  },
  rnaPol: {
    id: 'rnaPol',
    name: 'RNA Polymerase',
    category: 'Transcription Enzyme',
    ncertNote:
      'DNA-dependent RNA polymerase transcribes the 3′ → 5′ template strand into complementary 5′ → 3′ RNA.\nIn eukaryotes, RNA Polymerase II transcribes the precursor of mRNA (hnRNA).',
    pyqs: [
      {
        year: 'NEET 2022',
        prompt: 'Which eukaryotic RNA polymerase transcribes hnRNA?',
        answer: 'RNA Polymerase II.',
      },
    ],
  },
  template: {
    id: 'template',
    name: 'Template Strand (3′ → 5′)',
    category: 'Transcription',
    ncertNote:
      'The strand of DNA with 3′ → 5′ polarity used as the master copy during transcription.\nThe opposite strand (5′ → 3′) is called the coding strand.',
    pyqs: [
      {
        year: 'NEET 2021',
        prompt: 'The mRNA sequence is identical (except U for T) to which DNA strand?',
        answer: 'Coding strand (5′ → 3′).',
      },
    ],
  },
  mrna: {
    id: 'mrna',
    name: 'mRNA (Messenger RNA)',
    category: 'RNA Transcript',
    ncertNote:
      'Carries genetic instructions from DNA in the nucleus to ribosomes in the cytoplasm.\nRead in triplets (codons) from the 5′ end toward the 3′ end.',
    pyqs: [
      {
        year: 'NEET 2017',
        prompt: 'A single codon on mRNA consists of how many nucleotides?',
        answer: 'Three nucleotides (triplet codon).',
      },
    ],
  },
  cap: {
    id: 'cap',
    name: '5′ Cap (m⁷G)',
    category: 'RNA Processing',
    ncertNote:
      'An unusual nucleotide (methyl guanosine triphosphate) added to the 5′ end of eukaryotic hnRNA.\nProtects the transcript from degradation and guides ribosome attachment.',
    pyqs: [
      {
        year: 'NEET 2020',
        prompt: 'Which nucleotide is added at the 5′ end during capping?',
        answer: 'Methyl guanosine triphosphate (m⁷GTP).',
      },
    ],
  },
  tail: {
    id: 'tail',
    name: '3′ Poly-A Tail',
    category: 'RNA Processing',
    ncertNote:
      '200–300 adenylate residues added to the 3′ end in a template-independent manner.\nEnhances mRNA stability and export from the nucleus.',
    pyqs: [
      {
        year: 'NEET 2018',
        prompt: 'Tailing adds adenylate residues at which end of hnRNA?',
        answer: '3′ end (200–300 residues).',
      },
    ],
  },
  exon: {
    id: 'exon',
    name: 'Exon (Coding Sequence)',
    category: 'Splicing',
    ncertNote:
      'Expressed sequences that are retained and joined together during eukaryotic splicing.\nForm the continuous coding message of mature mRNA.',
    pyqs: [
      {
        year: 'NEET 2016',
        prompt: 'Sequences that appear in mature processed eukaryotic mRNA are?',
        answer: 'Exons.',
      },
    ],
  },
  intron: {
    id: 'intron',
    name: 'Intron (Intervening Sequence)',
    category: 'Splicing',
    ncertNote:
      'Non-coding regions present in eukaryotic hnRNA that are excised during splicing.\nSplit genes represent a hallmark feature of eukaryotic genomes.',
    pyqs: [
      {
        year: 'NEET 2023',
        prompt: 'Removal of introns and joining of exons in a defined order is called?',
        answer: 'Splicing.',
      },
    ],
  },
  ribosome: {
    id: 'ribosome',
    name: 'Ribosome',
    category: 'Translation Complex',
    ncertNote:
      'Composed of a small and a large subunit made of rRNA and structural proteins.\nAligns mRNA with charged tRNAs and acts as a catalyst (ribozyme) for peptide bond formation.',
    pyqs: [
      {
        year: 'NEET 2019',
        prompt: 'The catalyst for peptide bond formation in bacteria is?',
        answer: '23S rRNA (ribozyme in the large subunit).',
      },
    ],
  },
  trna: {
    id: 'trna',
    name: 'tRNA (Adapter Molecule)',
    category: 'Translation',
    ncertNote:
      'Carries a specific amino acid on its 3′ end and an anticodon loop that reads the mRNA codon.\nDescribed by Francis Crick as the adapter molecule linking genetic code to amino acids.',
    pyqs: [
      {
        year: 'NEET 2020',
        prompt: 'Which RNA acts as an adapter molecule during translation?',
        answer: 'tRNA.',
      },
    ],
  },
  codon: {
    id: 'codon',
    name: 'mRNA Codon',
    category: 'Genetic Code',
    ncertNote:
      'AUG initiates translation and codes for Methionine (dual function).\nUAA, UAG, and UGA are stop codons that signal termination.',
    pyqs: [
      {
        year: 'NEET 2022',
        prompt: 'Which codon performs dual functions (initiator + Methionine)?',
        answer: 'AUG.',
      },
    ],
  },
  peptide: {
    id: 'peptide',
    name: 'Polypeptide Chain',
    category: 'Translation Product',
    ncertNote:
      'Chain of amino acids covalently joined by peptide bonds between –COOH and –NH₂ groups.\nFolds into a functional protein after release at the stop codon.',
    pyqs: [
      {
        year: 'NEET 2015',
        prompt: 'Amino acids are linked together in a polypeptide by?',
        answer: 'Peptide bonds.',
      },
    ],
  },
}

export const DNA_NOTE =
  'NCERT Class 12 Biology Ch. 6 · Molecular Basis of Inheritance'
