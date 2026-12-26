export type BioOrganId =
  | 'human-heart-cutaway'
  | 'human-brain'
  | 'human-lungs'
  | 'human-kidney'
  | 'human-cell'
  | 'plant-cell'

export interface BioOrganPart {
  id: string
  shortLabel: string
  name: string
  category: string
  /** Normalized anchor relative to model centre (-1..1 box space) */
  anchor: [number, number, number]
  side: 'left' | 'right'
  offsetY: number
  ncertNote: string
  pyq?: { year: string; prompt: string; answer: string }
}

export interface BioOrganConfig {
  id: BioOrganId
  title: string
  subtitle: string
  unit: string
  classLevel: '11' | '12'
  modelUrl: string
  chapterNote: string
  keywords: string[]
  parts: BioOrganPart[]
}

export const BIO_ORGANS: BioOrganConfig[] = [
  {
    id: 'human-heart-cutaway',
    title: 'Human Heart',
    subtitle: 'Four-chambered cutaway · valves, septum & great vessels',
    unit: 'Body Fluids and Circulation',
    classLevel: '11',
    modelUrl: '/models/human-heart-cutaway.glb',
    chapterNote: 'NCERT Class 11 Ch. 18 · Double circulation & cardiac cycle',
    keywords: ['heart', 'ventricle', 'atrium', 'aorta', 'valve', 'septum', 'circulation', 'cardiac', 'biology'],
    parts: [
      {
        id: 'aorta',
        shortLabel: 'Aorta',
        name: 'Aorta',
        category: 'Great Artery',
        anchor: [0.08, 0.72, 0.1],
        side: 'right',
        offsetY: -18,
        ncertNote: 'Largest systemic artery arising from the left ventricle.\nCarries oxygenated blood to all body tissues under high pressure.',
        pyq: { year: 'NEET 2020', prompt: 'Which valve guards the opening of the left ventricle into the aorta?', answer: 'Semilunar (aortic) valve.' },
      },
      {
        id: 'ra',
        shortLabel: 'Right Atrium',
        name: 'Right Atrium',
        category: 'Chamber',
        anchor: [-0.46, 0.25, 0.2],
        side: 'left',
        offsetY: -14,
        ncertNote: 'Receives deoxygenated blood from the venae cavae and coronary sinus.\nHouses the SA node (pacemaker) in its right upper corner.',
        pyq: { year: 'NEET 2019', prompt: 'The pacemaker of the human heart is located in?', answer: 'Right upper corner of the right atrium (SA node).' },
      },
      {
        id: 'la',
        shortLabel: 'Left Atrium',
        name: 'Left Atrium',
        category: 'Chamber',
        anchor: [0.45, 0.24, 0.18],
        side: 'right',
        offsetY: -8,
        ncertNote: 'Receives oxygenated blood from the lungs via four pulmonary veins.\nPumps blood into the left ventricle through the bicuspid (mitral) valve.',
      },
      {
        id: 'rv',
        shortLabel: 'Right Ventricle',
        name: 'Right Ventricle',
        category: 'Chamber',
        anchor: [-0.36, -0.35, 0.28],
        side: 'left',
        offsetY: 16,
        ncertNote: 'Separated from the right atrium by the tricuspid valve.\nPumps deoxygenated blood to the lungs through the pulmonary artery.',
        pyq: { year: 'NEET 2021', prompt: 'Tricuspid valve is present between?', answer: 'Right atrium and right ventricle.' },
      },
      {
        id: 'lv',
        shortLabel: 'Left Ventricle',
        name: 'Left Ventricle',
        category: 'Chamber',
        anchor: [0.32, -0.45, 0.26],
        side: 'right',
        offsetY: 18,
        ncertNote: 'Possesses the thickest muscular wall (myocardium) of all chambers.\nGenerates high pressure to pump oxygenated blood through the systemic aorta.',
      },
    ],
  },
  {
    id: 'human-brain',
    title: 'Human Brain',
    subtitle: 'Cerebrum, cerebellum & brainstem anatomy',
    unit: 'Neural Control and Coordination',
    classLevel: '11',
    modelUrl: '/models/human-brain.glb',
    chapterNote: 'NCERT Class 11 Ch. 21 · Central nervous system',
    keywords: ['brain', 'cerebrum', 'cerebellum', 'pons', 'medulla', 'cortex', 'cns', 'biology'],
    parts: [
      {
        id: 'cerebrum',
        shortLabel: 'Cerebrum',
        name: 'Cerebrum',
        category: 'Forebrain',
        anchor: [0.0, 0.58, 0.2],
        side: 'right',
        offsetY: -18,
        ncertNote: 'Forms the major part of the human brain with folded cerebral cortex (gyri & sulci).\nControls memory, reasoning, voluntary movement, and sensory processing.',
        pyq: { year: 'NEET 2018', prompt: 'The two cerebral hemispheres are connected by a tract of nerve fibres called?', answer: 'Corpus callosum.' },
      },
      {
        id: 'frontal',
        shortLabel: 'Frontal Lobe',
        name: 'Frontal Lobe',
        category: 'Cerebral Cortex',
        anchor: [-0.52, 0.25, 0.3],
        side: 'left',
        offsetY: -12,
        ncertNote: 'Anterior region of the cerebral cortex responsible for planning, speech (Broca’s area), and motor control.',
      },
      {
        id: 'cerebellum',
        shortLabel: 'Cerebellum',
        name: 'Cerebellum',
        category: 'Hindbrain',
        anchor: [0.46, -0.35, -0.15],
        side: 'right',
        offsetY: 18,
        ncertNote: 'Convoluted hindbrain structure situated below the occipital lobe.\nMaintains posture, balance, and precision of voluntary movements.',
        pyq: { year: 'NEET 2019', prompt: 'Which part of the brain controls balance and posture?', answer: 'Cerebellum.' },
      },
      {
        id: 'brainstem',
        shortLabel: 'Brainstem',
        name: 'Pons & Medulla',
        category: 'Hindbrain',
        anchor: [0.1, -0.68, 0.05],
        side: 'left',
        offsetY: 20,
        ncertNote: 'Medulla oblongata regulates vital involuntary centres: respiration, cardiovascular reflexes, and gastric secretions.',
        pyq: { year: 'NEET 2022', prompt: 'Centres for respiration and gastric secretion lie in?', answer: 'Medulla oblongata.' },
      },
    ],
  },
  {
    id: 'human-lungs',
    title: 'Human Lungs',
    subtitle: 'Trachea, bronchi & left/right pulmonary lobes',
    unit: 'Breathing and Exchange of Gases',
    classLevel: '11',
    modelUrl: '/models/human-lungs.glb',
    chapterNote: 'NCERT Class 11 Ch. 17 · Respiratory system',
    keywords: ['lungs', 'trachea', 'bronchi', 'alveoli', 'breathing', 'respiration', 'pleura', 'biology'],
    parts: [
      {
        id: 'trachea',
        shortLabel: 'Trachea',
        name: 'Trachea (Windpipe)',
        category: 'Conducting Zone',
        anchor: [0.0, 0.72, 0.1],
        side: 'right',
        offsetY: -18,
        ncertNote: 'Straight tube extending up to the mid-thoracic cavity supported by incomplete C-shaped cartilaginous rings.\nDivides at T5 vertebra into right and left primary bronchi.',
        pyq: { year: 'NEET 2020', prompt: 'Incomplete cartilaginous rings support the trachea up to?', answer: 'Initial bronchioles.' },
      },
      {
        id: 'right-lung',
        shortLabel: 'Right Lung',
        name: 'Right Lung (3 Lobes)',
        category: 'Respiratory Organ',
        anchor: [-0.52, 0.05, 0.25],
        side: 'left',
        offsetY: 0,
        ncertNote: 'Slightly larger and broader than the left lung, divided into three lobes.\nEnclosed in a double-layered pleura with pleural fluid to reduce friction.',
      },
      {
        id: 'left-lung',
        shortLabel: 'Left Lung',
        name: 'Left Lung (2 Lobes)',
        category: 'Respiratory Organ',
        anchor: [0.52, -0.05, 0.25],
        side: 'right',
        offsetY: 8,
        ncertNote: 'Has two lobes and a cardiac notch on its medial surface accommodating the heart.\nHouses millions of vascularised alveoli for O₂/CO₂ diffusion.',
        pyq: { year: 'NEET 2018', prompt: 'Actual site of diffusion of O₂ and CO₂ between blood and air is?', answer: 'Alveoli (diffusion membrane).' },
      },
      {
        id: 'base',
        shortLabel: 'Diaphragm Base',
        name: 'Lung Base / Diaphragm Surface',
        category: 'Ventilation',
        anchor: [0.0, -0.62, 0.2],
        side: 'left',
        offsetY: 18,
        ncertNote: 'Rests on the dome-shaped muscular diaphragm.\nContraction of the diaphragm increases thoracic volume during inspiration.',
      },
    ],
  },
  {
    id: 'human-kidney',
    title: 'Human Kidney',
    subtitle: 'Renal cortex, medulla, pelvis & ureter',
    unit: 'Excretory Products and Their Elimination',
    classLevel: '11',
    modelUrl: '/models/human-kidney.glb',
    chapterNote: 'NCERT Class 11 Ch. 19 · Urinary & excretory system',
    keywords: ['kidney', 'nephron', 'cortex', 'medulla', 'pelvis', 'ureter', 'excretion', 'biology'],
    parts: [
      {
        id: 'cortex',
        shortLabel: 'Cortex',
        name: 'Renal Cortex',
        category: 'Outer Zone',
        anchor: [-0.42, 0.48, 0.15],
        side: 'left',
        offsetY: -16,
        ncertNote: 'Outer granular zone housing Malpighian corpuscles (glomerulus + Bowman’s capsule), PCT, and DCT of nephrons.',
        pyq: { year: 'NEET 2019', prompt: 'Which part of the nephron lies in the renal cortex?', answer: 'Glomerulus, Bowman’s capsule, PCT, and DCT.' },
      },
      {
        id: 'medulla',
        shortLabel: 'Medulla',
        name: 'Renal Medulla (Pyramids)',
        category: 'Inner Zone',
        anchor: [0.3, 0.15, 0.22],
        side: 'right',
        offsetY: -10,
        ncertNote: 'Divided into conical medullary pyramids projecting into calyces.\nContains loops of Henle and collecting ducts responsible for urine concentration.',
      },
      {
        id: 'pelvis',
        shortLabel: 'Renal Pelvis',
        name: 'Renal Pelvis & Hilum',
        category: 'Collecting Funnel',
        anchor: [-0.1, -0.1, 0.25],
        side: 'left',
        offsetY: 14,
        ncertNote: 'Broad funnel-shaped space inside the hilum that collects urine from calyces and directs it into the ureter.',
      },
      {
        id: 'ureter',
        shortLabel: 'Ureter',
        name: 'Ureter',
        category: 'Duct',
        anchor: [0.22, -0.68, 0.08],
        side: 'right',
        offsetY: 18,
        ncertNote: 'Long muscular tube carrying urine from the renal pelvis to the urinary bladder for storage.',
      },
    ],
  },
  {
    id: 'human-cell',
    title: 'Animal Cell',
    subtitle: 'Eukaryotic cell · nucleus, mitochondria, ER & Golgi',
    unit: 'Cell: The Unit of Life',
    classLevel: '11',
    modelUrl: '/models/human-cell.glb',
    chapterNote: 'NCERT Class 11 Ch. 8 · Eukaryotic cell structure',
    keywords: ['animal cell', 'human cell', 'nucleus', 'mitochondria', 'golgi', 'er', 'ribosome', 'biology'],
    parts: [
      {
        id: 'membrane',
        shortLabel: 'Membrane',
        name: 'Plasma Membrane',
        category: 'Cell Boundary',
        anchor: [-0.62, 0.25, 0.2],
        side: 'left',
        offsetY: -14,
        ncertNote: 'Selectively permeable phospholipid bilayer with embedded proteins (fluid mosaic model by Singer & Nicolson).',
        pyq: { year: 'NEET 2020', prompt: 'Fluid mosaic model of plasma membrane was proposed by?', answer: 'Singer and Nicolson (1972).' },
      },
      {
        id: 'nucleus',
        shortLabel: 'Nucleus',
        name: 'Nucleus',
        category: 'Control Organelle',
        anchor: [0.0, 0.15, 0.22],
        side: 'right',
        offsetY: -20,
        ncertNote: 'Double-membrane bound organelle storing chromatin DNA and a dense nucleolus for ribosomal RNA synthesis.',
      },
      {
        id: 'mito',
        shortLabel: 'Mitochondria',
        name: 'Mitochondrion',
        category: 'Energy Organelle',
        anchor: [0.46, -0.25, 0.26],
        side: 'right',
        offsetY: 16,
        ncertNote: 'Site of aerobic respiration generating ATP (“powerhouse of the cell”).\nContains its own circular DNA and 70S ribosomes.',
        pyq: { year: 'NEET 2021', prompt: 'Which organelles contain their own circular DNA and 70S ribosomes?', answer: 'Mitochondria and chloroplasts.' },
      },
      {
        id: 'golgi',
        shortLabel: 'Golgi / ER',
        name: 'ER & Golgi Apparatus',
        category: 'Endomembrane System',
        anchor: [-0.36, -0.4, 0.26],
        side: 'left',
        offsetY: 18,
        ncertNote: 'RER synthesises proteins; SER synthesises lipids. Golgi modifies, packages, and forms glycoproteins and glycolipids.',
      },
    ],
  },
  {
    id: 'plant-cell',
    title: 'Plant Cell',
    subtitle: 'Cell wall, central vacuole, chloroplasts & nucleus',
    unit: 'Cell: The Unit of Life',
    classLevel: '11',
    modelUrl: '/models/plant-cell.glb',
    chapterNote: 'NCERT Class 11 Ch. 8 · Plant vs animal cell',
    keywords: ['plant cell', 'cell wall', 'vacuole', 'chloroplast', 'plastid', 'cellulose', 'biology'],
    parts: [
      {
        id: 'cellwall',
        shortLabel: 'Cell Wall',
        name: 'Cellulose Cell Wall',
        category: 'Outer Layer',
        anchor: [-0.65, 0.42, 0.2],
        side: 'left',
        offsetY: -14,
        ncertNote: 'Rigid non-living outer layer made of cellulose, hemicellulose, and pectins.\nProvides shape and protects the plant cell from mechanical damage and osmotic bursting.',
      },
      {
        id: 'chloroplast',
        shortLabel: 'Chloroplast',
        name: 'Chloroplast',
        category: 'Plastid',
        anchor: [0.46, 0.35, 0.25],
        side: 'right',
        offsetY: -16,
        ncertNote: 'Double-membrane plastid containing chlorophyll inside thylakoid stacks (grana) for photosynthesis.\nSemi-autonomous with circular DNA and 70S ribosomes.',
        pyq: { year: 'NEET 2019', prompt: 'Light reaction of photosynthesis takes place in?', answer: 'Thylakoid membranes (grana) of chloroplasts.' },
      },
      {
        id: 'vacuole',
        shortLabel: 'Vacuole',
        name: 'Large Central Vacuole',
        category: 'Storage',
        anchor: [0.05, -0.05, 0.3],
        side: 'right',
        offsetY: 18,
        ncertNote: 'Can occupy up to 90% of a mature plant cell’s volume.\nBounded by the tonoplast membrane, which actively maintains ion concentration and turgor pressure.',
        pyq: { year: 'NEET 2020', prompt: 'The single membrane enclosing the plant vacuole is called?', answer: 'Tonoplast.' },
      },
      {
        id: 'nucleus',
        shortLabel: 'Nucleus',
        name: 'Peripheral Nucleus',
        category: 'Control Organelle',
        anchor: [-0.42, -0.35, 0.26],
        side: 'left',
        offsetY: 18,
        ncertNote: 'Pushed toward the periphery in mature plant cells by the large central vacuole.\nDirects cellular growth and heredity.',
      },
    ],
  },
]

export function getBioOrgan(id: string): BioOrganConfig | undefined {
  return BIO_ORGANS.find((o) => o.id === id)
}
