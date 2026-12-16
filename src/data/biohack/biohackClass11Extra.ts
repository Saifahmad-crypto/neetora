import type { BioHackChapter } from './biohackData'

export const BIOHACK_CLASS11_EXTRA: BioHackChapter[] = [
  {
    slug: 'plant-kingdom',
    title: 'Plant Kingdom',
    classLevel: '11',
    unit: 'Diversity in the Living World',
    items: [
      {
        id: 'bh-pk-1',
        type: 'fib',
        prompt:
          'Artificial systems of classification gave equal weightage to ___ and ___ characteristics.',
        answer: 'vegetative, sexual',
      },
      {
        id: 'bh-pk-2',
        type: 'tf',
        prompt:
          'In Phaeophyceae (brown algae), food is stored as complex carbohydrates in the form of laminarin or mannitol.',
        answer: 'True',
      },
      {
        id: 'bh-pk-3',
        type: 'fib',
        prompt:
          'Agar, used to grow microbes and in ice-creams, is obtained from ___ and ___.',
        answer: 'Gelidium, Gracilaria',
      },
      {
        id: 'bh-pk-4',
        type: 'tf',
        prompt:
          'In bryophytes, the dominant phase in the life cycle is the sporophyte.',
        answer: 'False',
        explanation: 'The dominant phase in bryophytes is the gametophyte.',
      },
      {
        id: 'bh-pk-5',
        type: 'fib',
        prompt:
          'In gymnosperms, the ovules are not enclosed by any ___ and remain exposed.',
        answer: 'ovary wall',
      },
    ],
  },
  {
    slug: 'animal-kingdom',
    title: 'Animal Kingdom',
    classLevel: '11',
    unit: 'Diversity in the Living World',
    items: [
      {
        id: 'bh-ak-1',
        type: 'fib',
        prompt:
          'Sponges have a water transport or ___ system; water enters through minute pores called ___.',
        answer: 'canal, ostia',
      },
      {
        id: 'bh-ak-2',
        type: 'tf',
        prompt:
          'Ctenophores are commonly known as sea walnuts or comb jellies and exhibit bioluminescence.',
        answer: 'True',
      },
      {
        id: 'bh-ak-3',
        type: 'fib',
        prompt:
          'Specialised cells called ___ help in osmoregulation and excretion in Platyhelminthes.',
        answer: 'flame cells',
      },
      {
        id: 'bh-ak-4',
        type: 'tf',
        prompt:
          'In Cyclostomata, the body is devoid of scales and paired fins.',
        answer: 'True',
      },
      {
        id: 'bh-ak-5',
        type: 'fib',
        prompt:
          'In Chondrichthyes, the teeth are modified ___ scales which are backwardly directed.',
        answer: 'placoid',
      },
    ],
  },
  {
    slug: 'morphology-of-flowering-plants',
    title: 'Morphology of Flowering Plants',
    classLevel: '11',
    unit: 'Structural Organisation in Plants and Animals',
    items: [
      {
        id: 'bh-mf-1',
        type: 'fib',
        prompt:
          'In monocotyledonous plants, the primary root is short-lived and is replaced by a large number of ___ roots.',
        answer: 'fibrous',
      },
      {
        id: 'bh-mf-2',
        type: 'tf',
        prompt:
          'In racemose inflorescence, the main axis terminates in a flower and growth is limited.',
        answer: 'False',
        explanation:
          'In racemose, the main axis continues to grow and flowers are borne laterally in acropetal succession.',
      },
      {
        id: 'bh-mf-3',
        type: 'fib',
        prompt:
          'A sterile stamen is called a ___.',
        answer: 'staminode',
      },
      {
        id: 'bh-mf-4',
        type: 'tf',
        prompt:
          'In mustard and Argemone, the placentation is parietal.',
        answer: 'True',
      },
    ],
  },
  {
    slug: 'anatomy-of-flowering-plants',
    title: 'Anatomy of Flowering Plants',
    classLevel: '11',
    unit: 'Structural Organisation in Plants and Animals',
    items: [
      {
        id: 'bh-af-1',
        type: 'fib',
        prompt:
          'The stomatal aperture, guard cells and the surrounding ___ cells are together called stomatal apparatus.',
        answer: 'subsidiary',
      },
      {
        id: 'bh-af-2',
        type: 'tf',
        prompt:
          'In monocot stems, vascular bundles are conjoint, closed, and lack cambium.',
        answer: 'True',
      },
      {
        id: 'bh-af-3',
        type: 'fib',
        prompt:
          'In grasses, certain adaxial epidermal cells along the veins modify themselves into large, empty, colourless cells called ___ cells.',
        answer: 'bulliform',
      },
      {
        id: 'bh-af-4',
        type: 'tf',
        prompt:
          'Casparian strips are found in the endodermis of roots and are made of suberin.',
        answer: 'True',
      },
    ],
  },
  {
    slug: 'structural-organisation-in-animals',
    title: 'Structural Organisation in Animals',
    classLevel: '11',
    unit: 'Structural Organisation in Plants and Animals',
    items: [
      {
        id: 'bh-so-1',
        type: 'fib',
        prompt:
          'In frog, the alimentary canal is short because frogs are ___ and hence the length of intestine is reduced.',
        answer: 'carnivores',
      },
      {
        id: 'bh-so-2',
        type: 'tf',
        prompt:
          'Frog has a three-chambered heart with two atria and one ventricle.',
        answer: 'True',
      },
      {
        id: 'bh-so-3',
        type: 'fib',
        prompt:
          'In frog, the vascular system is of closed type and special venous connection between liver and intestine is called ___ system.',
        answer: 'hepatic portal',
      },
      {
        id: 'bh-so-4',
        type: 'tf',
        prompt:
          'Frogs are uricotelic animals.',
        answer: 'False',
        explanation: 'Frogs excrete urea and are ureotelic animals.',
      },
    ],
  },
  {
    slug: 'biomolecules',
    title: 'Biomolecules',
    classLevel: '11',
    unit: 'Cell Structure and Functions',
    items: [
      {
        id: 'bh-bm-1',
        type: 'fib',
        prompt:
          '___ is the most abundant protein in the whole of the biosphere.',
        answer: 'RuBisCO',
      },
      {
        id: 'bh-bm-2',
        type: 'tf',
        prompt:
          'Inulin is a polymer of glucose.',
        answer: 'False',
        explanation: 'Inulin is a polymer of fructose.',
      },
      {
        id: 'bh-bm-3',
        type: 'fib',
        prompt:
          'The protein portion of a holoenzyme is called ___.',
        answer: 'apoenzyme',
      },
      {
        id: 'bh-bm-4',
        type: 'tf',
        prompt:
          'Competitive inhibitors closely resemble the substrate in molecular structure and inhibit enzyme activity.',
        answer: 'True',
      },
    ],
  },
  {
    slug: 'cell-cycle-and-cell-division',
    title: 'Cell Cycle and Cell Division',
    classLevel: '11',
    unit: 'Cell Structure and Functions',
    items: [
      {
        id: 'bh-cc-1',
        type: 'fib',
        prompt:
          'During ___ phase of interphase, DNA replication takes place and the amount of DNA per cell doubles.',
        answer: 'S (Synthesis)',
      },
      {
        id: 'bh-cc-2',
        type: 'tf',
        prompt:
          'Crossing over occurs during the pachytene stage of prophase I and is an enzyme-mediated process.',
        answer: 'True',
      },
      {
        id: 'bh-cc-3',
        type: 'fib',
        prompt:
          'The dissolution of the synaptonemal complex and formation of X-shaped structures called chiasmata occur in ___.',
        answer: 'diplotene',
      },
      {
        id: 'bh-cc-4',
        type: 'tf',
        prompt:
          'In quiescent stage (G0), cells are metabolically inactive.',
        answer: 'False',
        explanation:
          'Cells in G0 remain metabolically active but no longer proliferate unless called on.',
      },
    ],
  },
  {
    slug: 'photosynthesis-in-higher-plants',
    title: 'Photosynthesis in Higher Plants',
    classLevel: '11',
    unit: 'Plant Physiology',
    items: [
      {
        id: 'bh-ph-1',
        type: 'fib',
        prompt:
          'PS I has an absorption peak at ___ nm (P700), whereas PS II has absorption maxima at ___ nm (P680).',
        answer: '700, 680',
      },
      {
        id: 'bh-ph-2',
        type: 'tf',
        prompt:
          'In C4 plants, the primary CO2 acceptor is a 3-carbon molecule phosphoenolpyruvate (PEP) present in mesophyll cells.',
        answer: 'True',
      },
      {
        id: 'bh-ph-3',
        type: 'fib',
        prompt:
          'To make one molecule of glucose, ___ turns of the Calvin cycle are required.',
        answer: '6',
      },
      {
        id: 'bh-ph-4',
        type: 'tf',
        prompt:
          'Photorespiration occurs in C4 plants at a high rate.',
        answer: 'False',
        explanation: 'Photorespiration does not occur in C4 plants.',
      },
    ],
  },
  {
    slug: 'respiration-in-plants',
    title: 'Respiration in Plants',
    classLevel: '11',
    unit: 'Plant Physiology',
    items: [
      {
        id: 'bh-rp-1',
        type: 'fib',
        prompt:
          'Glycolysis occurs in the ___ of the cell and produces two molecules of ___ acid.',
        answer: 'cytoplasm, pyruvic',
      },
      {
        id: 'bh-rp-2',
        type: 'tf',
        prompt:
          'In the mitochondrial electron transport system, oxygen acts as the final hydrogen acceptor.',
        answer: 'True',
      },
      {
        id: 'bh-rp-3',
        type: 'fib',
        prompt:
          'The respiratory quotient (RQ) for carbohydrates is ___, while for tripalmitin (fat) it is ___.',
        answer: '1, 0.7',
      },
    ],
  },
  {
    slug: 'plant-growth-and-development',
    title: 'Plant Growth and Development',
    classLevel: '11',
    unit: 'Plant Physiology',
    items: [
      {
        id: 'bh-pg-1',
        type: 'fib',
        prompt:
          '___ is the only gaseous plant growth regulator.',
        answer: 'Ethylene',
      },
      {
        id: 'bh-pg-2',
        type: 'tf',
        prompt:
          'Abscisic acid (ABA) is also called the stress hormone as it increases tolerance of plants to various kinds of stresses.',
        answer: 'True',
      },
      {
        id: 'bh-pg-3',
        type: 'fib',
        prompt:
          'Bolting (internode elongation just prior to flowering) in beet and cabbages is promoted by ___.',
        answer: 'gibberellins',
      },
    ],
  },
  {
    slug: 'breathing-and-exchange-of-gases',
    title: 'Breathing and Exchange of Gases',
    classLevel: '11',
    unit: 'Human Physiology',
    items: [
      {
        id: 'bh-bg-1',
        type: 'fib',
        prompt:
          'A healthy human breathes ___ times/minute, and tidal volume is approximately ___ mL.',
        answer: '12–16, 500',
      },
      {
        id: 'bh-bg-2',
        type: 'tf',
        prompt:
          'Nearly 70% of CO2 is transported by RBCs as carbamino-haemoglobin.',
        answer: 'False',
        explanation:
          'Nearly 70% of CO2 is carried as bicarbonate; 20–25% as carbamino-haemoglobin.',
      },
      {
        id: 'bh-bg-3',
        type: 'fib',
        prompt:
          'The respiratory rhythm centre is located in the ___ region of the brain.',
        answer: 'medulla',
      },
    ],
  },
  {
    slug: 'body-fluids-and-circulation',
    title: 'Body Fluids and Circulation',
    classLevel: '11',
    unit: 'Human Physiology',
    items: [
      {
        id: 'bh-bf-1',
        type: 'fib',
        prompt:
          'The pacemaker of the human heart is the ___, which can generate up to ___ action potentials per minute.',
        answer: 'SAN (Sino-atrial node), 70–75',
      },
      {
        id: 'bh-bf-2',
        type: 'tf',
        prompt:
          'In an ECG, the QRS complex represents the depolarisation of the ventricles.',
        answer: 'True',
      },
      {
        id: 'bh-bf-3',
        type: 'fib',
        prompt:
          'Persons with blood group ___ are called universal donors, and those with ___ are universal recipients.',
        answer: 'O, AB',
      },
    ],
  },
  {
    slug: 'excretory-products-and-their-elimination',
    title: 'Excretory Products and their Elimination',
    classLevel: '11',
    unit: 'Human Physiology',
    items: [
      {
        id: 'bh-ep-1',
        type: 'fib',
        prompt:
          'The glomerular filtration rate (GFR) in a healthy individual is approximately ___ mL/minute.',
        answer: '125',
      },
      {
        id: 'bh-ep-2',
        type: 'tf',
        prompt:
          'The descending limb of loop of Henle is permeable to water but almost impermeable to electrolytes.',
        answer: 'True',
      },
      {
        id: 'bh-ep-3',
        type: 'fib',
        prompt:
          'ANF (Atrial Natriuretic Factor) causes ___ (vasodilation/vasoconstriction) and thereby decreases blood pressure.',
        answer: 'vasodilation',
      },
    ],
  },
  {
    slug: 'locomotion-and-movement',
    title: 'Locomotion and Movement',
    classLevel: '11',
    unit: 'Human Physiology',
    items: [
      {
        id: 'bh-lm-1',
        type: 'fib',
        prompt:
          'The functional unit of contraction in a myofibril is the ___, between two successive Z-lines.',
        answer: 'sarcomere',
      },
      {
        id: 'bh-lm-2',
        type: 'tf',
        prompt:
          'The 8th, 9th and 10th pairs of ribs are called floating ribs.',
        answer: 'False',
        explanation:
          '8th, 9th, 10th are false ribs; 11th and 12th pairs are floating ribs.',
      },
      {
        id: 'bh-lm-3',
        type: 'fib',
        prompt:
          'The joint between atlas and axis is a ___ joint.',
        answer: 'pivot',
      },
    ],
  },
  {
    slug: 'neural-control-and-coordination',
    title: 'Neural Control and Coordination',
    classLevel: '11',
    unit: 'Human Physiology',
    items: [
      {
        id: 'bh-nc-1',
        type: 'fib',
        prompt:
          'The gaps between two adjacent myelin sheaths are called ___.',
        answer: 'nodes of Ranvier',
      },
      {
        id: 'bh-nc-2',
        type: 'tf',
        prompt:
          'Transmission of an impulse across an electrical synapse is slower than across a chemical synapse.',
        answer: 'False',
        explanation:
          'Impulse transmission across an electrical synapse is always faster than across a chemical synapse.',
      },
      {
        id: 'bh-nc-3',
        type: 'fib',
        prompt:
          'The ___ contains centres which control respiration, cardiovascular reflexes and gastric secretions.',
        answer: 'medulla oblongata',
      },
    ],
  },
  {
    slug: 'chemical-coordination-and-integration',
    title: 'Chemical Coordination and Integration',
    classLevel: '11',
    unit: 'Human Physiology',
    items: [
      {
        id: 'bh-ci-1',
        type: 'fib',
        prompt:
          'The pineal gland secretes a hormone called ___, which regulates the 24-hour (diurnal) rhythm of our body.',
        answer: 'melatonin',
      },
      {
        id: 'bh-ci-2',
        type: 'tf',
        prompt:
          'Insulin is a hyperglycemic hormone that stimulates glycogenolysis.',
        answer: 'False',
        explanation:
          'Glucagon is hyperglycemic; insulin is a hypoglycemic hormone.',
      },
      {
        id: 'bh-ci-3',
        type: 'fib',
        prompt:
          '___ is secreted by the thymus and plays a major role in the differentiation of T-lymphocytes.',
        answer: 'Thymosins',
      },
    ],
  },
]
