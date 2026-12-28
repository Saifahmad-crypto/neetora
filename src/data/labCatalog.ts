export type LabSubjectFilter = 'All' | 'Chemistry' | 'Physics' | 'Biology'
export type LabClassFilter = 'All' | '11' | '12'

export type LabSimKey =
  // Chemistry (11)
  | 'vsepr'
  | 'hybridisation'
  | 'mo'
  | 'orbitals'
  | 'hbond'
  | 'isomerism'
  | 'ethane'
  | 'coordination'
  | 'sn1sn2'
  | 'daniell'
  | 'collision'
  | 'resonance'
  | 'dipole'
  | 'cft'
  | 'benzene-sub'
  | 'osmosis'
  | 'le-chatelier'
  // Physics (11)
  | 'charge'
  | 'current'
  | 'emi'
  | 'electric'
  | 'rotational'
  | 'optics'
  | 'ydse'
  | 'shm'
  | 'pn'
  | 'photoelectric'
  | 'bohr'
  | 'projectile'
  | 'orbits'
  | 'gauss'
  | 'capacitor'
  | 'em-waves'
  | 'kinetic-theory'
  | 'bernoulli'
  | 'lcr'
  // Biology (10)
  | 'dna'
  | 'cell-division'
  | 'muscle-contraction'
  | 'nerve-impulse'
  | 'human-heart-cutaway'
  | 'human-brain'
  | 'human-lungs'
  | 'human-kidney'
  | 'human-cell'
  | 'plant-cell'
  | 'digestive-system'
  | 'human-stomach'
  | 'human-liver'
  | 'pancreas'
  | 'human-tooth'
  | 'human-ear-anatomy'
  | 'human-skin-layers'
  | 'blood-cells'
  | 'chloroplast'
  | 'cell-membrane'
  | 'bacteria'
  | 'prokaryotic-cell'
  | 'virus'
  | 'human-ribcage'
  | 'human-skull'
  | 'human-skeleton'
  | 'human-spine'
  | 'human-muscles'
  | 'hand-skeleton'
  | 'human-foot-skeleton'
  | 'butterfly'
  | 'great-white-shark'
  | 'jellyfish'
  | 'octopus'

export interface LabCatalogEntry {
  id: LabSimKey
  subject: 'Chemistry' | 'Physics' | 'Biology'
  unit: string
  title: string
  subtitle: string
  classLevel: '11' | '12'
  keywords: string[]
}

export const LAB_UNITS: { subject: 'Chemistry' | 'Physics' | 'Biology'; unit: string }[] = [
  { subject: 'Chemistry', unit: 'Bonding & Structure' },
  { subject: 'Chemistry', unit: 'Organic & Coordination' },
  { subject: 'Chemistry', unit: 'Physical Chemistry' },
  { subject: 'Physics', unit: 'Electromagnetism' },
  { subject: 'Physics', unit: 'Optics & Waves' },
  { subject: 'Physics', unit: 'Mechanics & Modern' },
  { subject: 'Biology', unit: 'Molecular Basis of Inheritance' },
  { subject: 'Biology', unit: 'Cell Cycle and Cell Division' },
  { subject: 'Biology', unit: 'Locomotion and Movement' },
  { subject: 'Biology', unit: 'Neural Control and Coordination' },
  { subject: 'Biology', unit: 'Human Anatomy Atlas' },
  { subject: 'Biology', unit: 'Cell: The Unit of Life' },
]

export const LAB_CATALOG: LabCatalogEntry[] = [
  // Chemistry — Bonding & Structure
  {
    id: 'vsepr',
    subject: 'Chemistry',
    unit: 'Bonding & Structure',
    title: 'VSEPR Molecule Shapes',
    subtitle: 'Bond pairs, lone pairs, geometries & bond angles',
    classLevel: '11',
    keywords: ['vsepr', 'shape', 'geometry', 'bond angle', 'lone pair', 'sf4', 'nh3', 'h2o', 'ch4'],
  },
  {
    id: 'hybridisation',
    subject: 'Chemistry',
    unit: 'Bonding & Structure',
    title: 'Hybridisation',
    subtitle: 'sp³, sp², sp mixing with σ and π overlaps',
    classLevel: '11',
    keywords: ['hybridisation', 'sp3', 'sp2', 'sp', 'sigma', 'pi', 'ch4', 'c2h4', 'c2h2'],
  },
  {
    id: 'mo',
    subject: 'Chemistry',
    unit: 'Bonding & Structure',
    title: 'Molecular Orbitals',
    subtitle: 'H₂ to F₂ MO energy diagram, bond order & magnetism',
    classLevel: '11',
    keywords: ['mot', 'molecular orbital', 'bond order', 'paramagnetic', 'o2', 'n2', 'c2', 'he2'],
  },
  {
    id: 'orbitals',
    subject: 'Chemistry',
    unit: 'Bonding & Structure',
    title: 'Atomic Orbitals',
    subtitle: '1s, 2s cutaway, 2p & 3d boundary surfaces and nodes',
    classLevel: '11',
    keywords: ['orbital', '1s', '2s', '2p', '3d', 'radial node', 'angular node', 'quantum'],
  },
  {
    id: 'hbond',
    subject: 'Chemistry',
    unit: 'Bonding & Structure',
    title: 'Hydrogen Bonding',
    subtitle: 'Water, open ice cage, HF chain & nitrophenols',
    classLevel: '11',
    keywords: ['hydrogen bond', 'ice', 'water', 'hf', 'o-nitrophenol', 'p-nitrophenol', 'volatile'],
  },
  {
    id: 'resonance',
    subject: 'Chemistry',
    unit: 'Bonding & Structure',
    title: 'Resonance',
    subtitle: 'Benzene & ozone canonical forms, hybrid & equal bond lengths',
    classLevel: '11',
    keywords: ['resonance', 'benzene', 'ozone', 'o3', 'c6h6', 'kekule', 'hybrid', 'delocalised'],
  },
  {
    id: 'dipole',
    subject: 'Chemistry',
    unit: 'Bonding & Structure',
    title: 'Dipole Moment',
    subtitle: 'CO₂, H₂O, BF₃, CH₄, NH₃ & NF₃ vector sum and lone pairs',
    classLevel: '11',
    keywords: ['dipole', 'polarity', 'nh3', 'nf3', 'co2', 'h2o', 'bf3', 'ch4', 'debye'],
  },
  // Chemistry — Organic & Coordination
  {
    id: 'isomerism',
    subject: 'Chemistry',
    unit: 'Organic & Coordination',
    title: 'Isomerism',
    subtitle: 'cis/trans but-2-ene & optical butan-2-ol mirror image',
    classLevel: '11',
    keywords: ['isomer', 'cis', 'trans', 'optical', 'chiral', 'enantiomer', 'but-2-ene', 'butan-2-ol'],
  },
  {
    id: 'ethane',
    subject: 'Chemistry',
    unit: 'Organic & Coordination',
    title: 'Ethane Conformations',
    subtitle: 'Eclipsed, staggered, Newman/Sawhorse & 12.5 kJ/mol graph',
    classLevel: '11',
    keywords: ['ethane', 'conformation', 'newman', 'sawhorse', 'staggered', 'eclipsed', 'dihedral'],
  },
  {
    id: 'coordination',
    subject: 'Chemistry',
    unit: 'Organic & Coordination',
    title: 'Coordination Compounds',
    subtitle: 'VBT geometries & cis/trans, fac/mer, optical isomers',
    classLevel: '12',
    keywords: ['coordination', 'complex', 'octahedral', 'square planar', 'fac', 'mer', 'ligand'],
  },
  {
    id: 'cft',
    subject: 'Chemistry',
    unit: 'Organic & Coordination',
    title: 'Crystal Field Splitting',
    subtitle: 'Octahedral/tetrahedral d orbitals, t₂g/eg, weak/strong field & μ',
    classLevel: '12',
    keywords: ['cft', 'crystal field', 't2g', 'eg', 'octahedral', 'tetrahedral', 'magnetic moment', 'high spin', 'low spin'],
  },
  {
    id: 'sn1sn2',
    subject: 'Chemistry',
    unit: 'Organic & Coordination',
    title: 'SN1 & SN2 Mechanisms',
    subtitle: 'Walden inversion, carbocation, energy profile & rate law',
    classLevel: '12',
    keywords: ['sn1', 'sn2', 'substitution', 'nucleophilic', 'carbocation', 'racemic', 'walden', 'inversion'],
  },
  {
    id: 'benzene-sub',
    subject: 'Chemistry',
    unit: 'Organic & Coordination',
    title: 'Benzene Substitution',
    subtitle: 'Nitration, halogenation & Friedel–Crafts with curved arrows',
    classLevel: '11',
    keywords: ['benzene', 'nitration', 'halogenation', 'friedel crafts', 'arenium', 'eas', 'electrophile', 'no2'],
  },
  // Chemistry — Physical Chemistry
  {
    id: 'daniell',
    subject: 'Chemistry',
    unit: 'Physical Chemistry',
    title: 'Daniell Cell',
    subtitle: 'Zn–Cu electrodes, salt bridge, 1.10 V & external voltage',
    classLevel: '12',
    keywords: ['daniell', 'galvanic', 'electrochemistry', 'salt bridge', 'anode', 'cathode', '1.10'],
  },
  {
    id: 'collision',
    subject: 'Chemistry',
    unit: 'Physical Chemistry',
    title: 'Collision Theory',
    subtitle: 'Activation energy, catalyst, orientation & energy curve',
    classLevel: '12',
    keywords: ['collision', 'kinetics', 'activation energy', 'catalyst', 'maxwell', 'rate'],
  },
  {
    id: 'osmosis',
    subject: 'Chemistry',
    unit: 'Physical Chemistry',
    title: 'Osmosis & RO',
    subtitle: 'Semipermeable membrane, piston, reverse osmosis & π = CRT',
    classLevel: '12',
    keywords: ['osmosis', 'reverse osmosis', 'ro', 'osmotic pressure', 'crt', 'semipermeable', 'solutions'],
  },
  {
    id: 'le-chatelier',
    subject: 'Chemistry',
    unit: 'Physical Chemistry',
    title: 'Le Chatelier',
    subtitle: 'N₂ + 3H₂ ⇌ 2NH₃ piston, stress shifts & concentration graph',
    classLevel: '11',
    keywords: ['le chatelier', 'equilibrium', 'haber', 'nh3', 'pressure', 'temperature', 'catalyst'],
  },

  // Physics — Electromagnetism
  {
    id: 'charge',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'Charge in Magnetic Field',
    subtitle: 'Line, circle & helical path with v, B, F vectors',
    classLevel: '12',
    keywords: ['lorentz', 'helix', 'cyclotron', 'charge', 'magnetic field', 'radius', 'pitch'],
  },
  {
    id: 'current',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'Magnetic Field of Current',
    subtitle: 'Straight wire, circular loop & solenoid with probe',
    classLevel: '12',
    keywords: ['biot savart', 'solenoid', 'loop', 'straight wire', 'ampere', 'current'],
  },
  {
    id: 'emi',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'EMI & AC Generator',
    subtitle: 'Faraday–Lenz magnet coil & rotating AC armature',
    classLevel: '12',
    keywords: ['emi', 'faraday', 'lenz', 'ac generator', 'flux', 'emf', 'slip rings'],
  },
  {
    id: 'electric',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'Electric Field & Dipole',
    subtitle: 'Draggable charges, 3D field lines & dipole torque',
    classLevel: '12',
    keywords: ['electric field', 'dipole', 'coulomb', 'torque', 'potential energy', 'equilibrium'],
  },
  {
    id: 'gauss',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'Gauss Law',
    subtitle: 'Point, line, plane sheet & shell Gaussian surfaces with flux q/ε₀',
    classLevel: '12',
    keywords: ['gauss', 'flux', 'epsilon', 'shell', 'line charge', 'plane sheet', 'electrostatics'],
  },
  {
    id: 'capacitor',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'Capacitor',
    subtitle: 'Plate area, separation, dielectric slab & battery toggle',
    classLevel: '12',
    keywords: ['capacitor', 'capacitance', 'dielectric', 'charge', 'voltage', 'energy', 'parallel plate'],
  },
  {
    id: 'em-waves',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'EM Waves',
    subtitle: 'Perpendicular E & B fields in phase, propagation & EM spectrum uses',
    classLevel: '12',
    keywords: ['em wave', 'electromagnetic', 'spectrum', 'radio', 'microwave', 'infrared', 'visible', 'uv', 'x-ray', 'gamma'],
  },
  {
    id: 'lcr',
    subject: 'Physics',
    unit: 'Electromagnetism',
    title: 'LCR Circuit',
    subtitle: 'R, L, C & frequency sliders, rotating phasors, resonance & Q factor',
    classLevel: '12',
    keywords: ['lcr', 'rlc', 'phasor', 'resonance', 'impedance', 'q factor', 'alternating current', 'ac'],
  },
  // Physics — Optics & Waves
  {
    id: 'optics',
    subject: 'Physics',
    unit: 'Optics & Waves',
    title: 'Ray Optics',
    subtitle: 'Convex/concave lens & mirror, prism deviation & dispersion',
    classLevel: '12',
    keywords: ['ray optics', 'lens', 'mirror', 'prism', 'dispersion', 'deviation', 'focal'],
  },
  {
    id: 'ydse',
    subject: 'Physics',
    unit: 'Optics & Waves',
    title: "Young's Double Slit",
    subtitle: 'Coherent wavefronts, fringes, path difference & λD/d',
    classLevel: '12',
    keywords: ['ydse', 'double slit', 'interference', 'fringe width', 'wavefront', 'wavelength'],
  },
  {
    id: 'shm',
    subject: 'Physics',
    unit: 'Optics & Waves',
    title: 'SHM & Waves',
    subtitle: 'Spring, pendulum, UCM projection & standing waves',
    classLevel: '11',
    keywords: ['shm', 'spring', 'pendulum', 'wave', 'standing wave', 'node', 'antinode', 'transverse'],
  },
  // Physics — Mechanics & Modern
  {
    id: 'rotational',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'Rotational Motion',
    subtitle: 'Ring, disc, solid & hollow sphere rolling race',
    classLevel: '11',
    keywords: ['rotational', 'rolling', 'moment of inertia', 'ring', 'disc', 'sphere', 'incline'],
  },
  {
    id: 'projectile',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'Projectile & Circular Motion',
    subtitle: 'Range, height, velocity components & string-cut tangent',
    classLevel: '11',
    keywords: ['projectile', 'range', 'height', 'circular', 'centripetal', 'tangent', 'string cut'],
  },
  {
    id: 'orbits',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'Satellite Orbits',
    subtitle: 'Fall, circular, elliptical & escape paths, Kepler areas & energy',
    classLevel: '11',
    keywords: ['orbit', 'satellite', 'kepler', 'escape velocity', 'gravitation', 'elliptical', 'period'],
  },
  {
    id: 'kinetic-theory',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'Kinetic Theory',
    subtitle: 'Gas particles in a box, T/V/n sliders, pressure & vrms = √(3RT/M)',
    classLevel: '11',
    keywords: ['kinetic theory', 'ktg', 'gas', 'maxwell', 'boltzmann', 'vrms', 'pressure', 'temperature', 'ideal gas'],
  },
  {
    id: 'bernoulli',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'Bernoulli',
    subtitle: 'Pipe flow, changing width & height, pressure tubes & continuity',
    classLevel: '11',
    keywords: ['bernoulli', 'fluid', 'continuity', 'pipe', 'pressure', 'venturi', 'streamline', 'ideal fluid'],
  },
  {
    id: 'pn',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'PN Junction',
    subtitle: 'Depletion width, forward/reverse bias, I–V & rectifiers',
    classLevel: '12',
    keywords: ['pn junction', 'diode', 'depletion', 'rectifier', 'half wave', 'full wave', 'semiconductor'],
  },
  {
    id: 'photoelectric',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'Photoelectric Effect',
    subtitle: 'KEmax = hν − φ₀, stopping potential & metal work function',
    classLevel: '12',
    keywords: ['photoelectric', 'einstein', 'work function', 'threshold', 'stopping potential', 'photon'],
  },
  {
    id: 'bohr',
    subject: 'Physics',
    unit: 'Mechanics & Modern',
    title: 'Bohr Model',
    subtitle: 'Hydrogen orbits n = 1–6, Lyman, Balmer & Paschen series',
    classLevel: '12',
    keywords: ['bohr', 'hydrogen', 'lyman', 'balmer', 'paschen', 'orbit', 'spectrum'],
  },
  // Biology — Molecular Basis of Inheritance
  {
    id: 'dna',
    subject: 'Biology',
    unit: 'Molecular Basis of Inheritance',
    title: 'DNA',
    subtitle: 'Double helix structure, replication, transcription & translation',
    classLevel: '12',
    keywords: ['dna', 'rna', 'helix', 'replication', 'transcription', 'translation', 'okazaki', 'ribosome', 'trna', 'mrna', 'codon', 'biology'],
  },
  {
    id: 'cell-division',
    subject: 'Biology',
    unit: 'Cell Cycle and Cell Division',
    title: 'Cell Division',
    subtitle: 'Mitosis, Meiosis I & II (Prophase I substages), crossing over & 2n/4C graph',
    classLevel: '11',
    keywords: ['mitosis', 'meiosis', 'prophase', 'leptotene', 'zygotene', 'pachytene', 'diplotene', 'diakinesis', 'chiasmata', 'crossing over', 'synapsis', 'biology'],
  },
  {
    id: 'muscle-contraction',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Muscle Contraction',
    subtitle: 'Muscle → sarcomere zoom, sliding filament, cross-bridge cycle & A/I/H bands',
    classLevel: '11',
    keywords: ['muscle', 'sarcomere', 'actin', 'myosin', 'troponin', 'tropomyosin', 'cross bridge', 'z line', 'm line', 'a band', 'i band', 'h zone', 'biology'],
  },
  {
    id: 'nerve-impulse',
    subject: 'Biology',
    unit: 'Neural Control and Coordination',
    title: 'Nerve Impulse',
    subtitle: 'Neuron, Na⁺/K⁺ pump, action potential, saltatory conduction & synapse',
    classLevel: '11',
    keywords: ['neuron', 'nerve', 'axon', 'myelin', 'ranvier', 'synapse', 'neurotransmitter', 'action potential', 'depolarisation', 'pump', 'biology'],
  },
  // Biology — Human Anatomy Atlas (GLB models, optimized WebP + Meshopt)
  {
    id: 'human-heart-cutaway',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Heart',
    subtitle: 'Four-chambered cutaway · valves, aorta & myocardium',
    classLevel: '11',
    keywords: ['heart', 'ventricle', 'atrium', 'aorta', 'valve', 'cardiac', 'circulation', 'biology'],
  },
  {
    id: 'human-brain',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Brain',
    subtitle: 'Cerebrum, frontal lobe, cerebellum & brainstem',
    classLevel: '11',
    keywords: ['brain', 'cerebrum', 'cerebellum', 'medulla', 'pons', 'cns', 'biology'],
  },
  {
    id: 'human-lungs',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Lungs',
    subtitle: 'Trachea, bronchi & left/right pulmonary lobes',
    classLevel: '11',
    keywords: ['lungs', 'trachea', 'bronchi', 'alveoli', 'breathing', 'respiration', 'biology'],
  },
  {
    id: 'human-kidney',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Kidney',
    subtitle: 'Renal cortex, medulla, pelvis & ureter',
    classLevel: '11',
    keywords: ['kidney', 'nephron', 'cortex', 'medulla', 'pelvis', 'ureter', 'excretion', 'biology'],
  },
  {
    id: 'digestive-system',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Digestive System',
    subtitle: 'Alimentary canal · oesophagus, stomach, liver & intestines',
    classLevel: '11',
    keywords: ['digestive', 'oesophagus', 'stomach', 'liver', 'intestine', 'colon', 'biology'],
  },
  {
    id: 'human-stomach',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Stomach',
    subtitle: 'Cardiac, fundic, body & pyloric regions',
    classLevel: '11',
    keywords: ['stomach', 'fundus', 'cardiac', 'pyloric', 'gastric', 'biology'],
  },
  {
    id: 'human-liver',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Liver',
    subtitle: 'Right & left hepatic lobes and gall bladder',
    classLevel: '11',
    keywords: ['liver', 'hepatic', 'bile', 'gall bladder', 'biology'],
  },
  {
    id: 'pancreas',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Pancreas',
    subtitle: 'Composite (heterocrine) gland · head, body & tail',
    classLevel: '11',
    keywords: ['pancreas', 'insulin', 'glucagon', 'islets', 'langerhans', 'biology'],
  },
  {
    id: 'human-tooth',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Tooth',
    subtitle: 'Thecodont tooth · enamel crown, neck & root',
    classLevel: '11',
    keywords: ['tooth', 'enamel', 'dentine', 'root', 'thecodont', 'biology'],
  },
  {
    id: 'human-ear-anatomy',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Ear',
    subtitle: 'Pinna, tympanic membrane, ear ossicles & cochlea',
    classLevel: '11',
    keywords: ['ear', 'pinna', 'cochlea', 'ossicles', 'tympanum', 'biology'],
  },
  {
    id: 'human-skin-layers',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Human Skin Layers',
    subtitle: 'Epidermis, dermis & subcutaneous adipose tissue',
    classLevel: '11',
    keywords: ['skin', 'epidermis', 'dermis', 'hypodermis', 'biology'],
  },
  {
    id: 'blood-cells',
    subject: 'Biology',
    unit: 'Human Anatomy Atlas',
    title: 'Blood Cells',
    subtitle: 'Erythrocytes (RBC), Leucocytes (WBC) & Platelets',
    classLevel: '11',
    keywords: ['blood', 'rbc', 'wbc', 'platelets', 'biology'],
  },
  // Biology — Cell: The Unit of Life (GLB models)
  {
    id: 'human-cell',
    subject: 'Biology',
    unit: 'Cell: The Unit of Life',
    title: 'Animal Cell',
    subtitle: 'Plasma membrane, nucleus, mitochondria, ER & Golgi',
    classLevel: '11',
    keywords: ['animal cell', 'human cell', 'nucleus', 'mitochondria', 'golgi', 'er', 'biology'],
  },
  {
    id: 'plant-cell',
    subject: 'Biology',
    unit: 'Cell: The Unit of Life',
    title: 'Plant Cell',
    subtitle: 'Cell wall, central vacuole, chloroplast & peripheral nucleus',
    classLevel: '11',
    keywords: ['plant cell', 'cell wall', 'vacuole', 'chloroplast', 'tonoplast', 'biology'],
  },
  {
    id: 'chloroplast',
    subject: 'Biology',
    unit: 'Cell: The Unit of Life',
    title: 'Chloroplast',
    subtitle: 'Double membrane, grana thylakoids & stroma',
    classLevel: '11',
    keywords: ['chloroplast', 'grana', 'thylakoid', 'stroma', 'biology'],
  },
  {
    id: 'cell-membrane',
    subject: 'Biology',
    unit: 'Cell: The Unit of Life',
    title: 'Cell Membrane',
    subtitle: 'Phospholipid bilayer, integral proteins & glycoprotein',
    classLevel: '11',
    keywords: ['cell membrane', 'fluid mosaic', 'phospholipid', 'bilayer', 'biology'],
  },
  {
    id: 'bacteria',
    subject: 'Biology',
    unit: 'Biological Classification & Cell',
    title: 'Bacteria',
    subtitle: 'Prokaryotic cell envelope, nucleoid & flagellum',
    classLevel: '11',
    keywords: ['bacteria', 'prokaryote', 'cell envelope', 'nucleoid', 'flagellum', 'biology'],
  },
  {
    id: 'prokaryotic-cell',
    subject: 'Biology',
    unit: 'Cell: The Unit of Life',
    title: 'Prokaryotic Cell',
    subtitle: 'Bacterial ultrastructure, 70S ribosomes & plasmid',
    classLevel: '11',
    keywords: ['prokaryotic', 'cell', 'ribosome', '70S', 'plasmid', 'mesosome', 'biology'],
  },
  {
    id: 'virus',
    subject: 'Biology',
    unit: 'Biological Classification',
    title: 'Virus (Bacteriophage)',
    subtitle: 'Capsid head, contractile sheath & tail fibres',
    classLevel: '11',
    keywords: ['virus', 'bacteriophage', 'capsid', 'capsomere', 'tail fibre', 'biology'],
  },
  {
    id: 'human-ribcage',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Human Rib Cage',
    subtitle: 'Sternum, true ribs, false ribs & floating ribs',
    classLevel: '11',
    keywords: ['rib', 'ribcage', 'sternum', 'thorax', 'true ribs', 'floating ribs', 'biology'],
  },
  {
    id: 'human-skull',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Human Skull',
    subtitle: 'Cranium (8), facial bones (14) & mandible',
    classLevel: '11',
    keywords: ['skull', 'cranium', 'facial', 'mandible', 'axial skeleton', 'biology'],
  },
  {
    id: 'human-skeleton',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Human Skeleton',
    subtitle: 'Axial & appendicular skeleton (206 bones)',
    classLevel: '11',
    keywords: ['skeleton', 'axial', 'appendicular', 'femur', 'pelvic girdle', 'biology'],
  },
  {
    id: 'human-spine',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Vertebral Column',
    subtitle: 'Cervical, thoracic, lumbar, sacral & coccygeal regions',
    classLevel: '11',
    keywords: ['spine', 'vertebrae', 'cervical', 'thoracic', 'lumbar', 'sacrum', 'biology'],
  },
  {
    id: 'human-muscles',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Human Muscular System',
    subtitle: 'Skeletal muscles, tendons & antagonistic pairs',
    classLevel: '11',
    keywords: ['muscle', 'muscular', 'skeletal muscle', 'tendon', 'biceps', 'biology'],
  },
  {
    id: 'hand-skeleton',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Hand Skeleton',
    subtitle: 'Carpals (8), metacarpals (5) & phalanges (14)',
    classLevel: '11',
    keywords: ['hand', 'carpals', 'metacarpals', 'phalanges', 'wrist', 'biology'],
  },
  {
    id: 'human-foot-skeleton',
    subject: 'Biology',
    unit: 'Locomotion and Movement',
    title: 'Foot Skeleton',
    subtitle: 'Tarsals (7), metatarsals (5) & phalanges (14)',
    classLevel: '11',
    keywords: ['foot', 'tarsals', 'metatarsals', 'phalanges', 'ankle', 'biology'],
  },
  {
    id: 'butterfly',
    subject: 'Biology',
    unit: 'Animal Kingdom',
    title: 'Butterfly (Arthropoda)',
    subtitle: 'Jointed appendages, chitinous exoskeleton & wings',
    classLevel: '11',
    keywords: ['butterfly', 'arthropoda', 'insect', 'chitin', 'animal kingdom', 'biology'],
  },
  {
    id: 'great-white-shark',
    subject: 'Biology',
    unit: 'Animal Kingdom',
    title: 'Great White Shark (Chondrichthyes)',
    subtitle: 'Cartilaginous endoskeleton, gill slits & placoid scales',
    classLevel: '11',
    keywords: ['shark', 'carcharodon', 'chondrichthyes', 'cartilage', 'animal kingdom', 'biology'],
  },
  {
    id: 'jellyfish',
    subject: 'Biology',
    unit: 'Animal Kingdom',
    title: 'Jellyfish (Coelenterata)',
    subtitle: 'Medusa body form, radial symmetry & cnidoblasts',
    classLevel: '11',
    keywords: ['jellyfish', 'aurelia', 'coelenterata', 'cnidaria', 'medusa', 'biology'],
  },
  {
    id: 'octopus',
    subject: 'Biology',
    unit: 'Animal Kingdom',
    title: 'Octopus (Mollusca)',
    subtitle: 'Soft unsegmented body, muscular foot & mantle',
    classLevel: '11',
    keywords: ['octopus', 'mollusca', 'devil fish', 'mantle', 'radula', 'biology'],
  },
]

export function getLabEntry(id: LabSimKey): LabCatalogEntry {
  return LAB_CATALOG.find((e) => e.id === id) ?? LAB_CATALOG[0]
}

export function resolveSimParam(simParam: string | null, molParam: string | null): LabSimKey | null {
  if (simParam) {
    const normalized = simParam.toLowerCase().trim()
    const aliases: Record<string, LabSimKey> = {
      'ray-optics': 'optics',
      'youngs-double-slit': 'ydse',
      'shm-waves': 'shm',
      'pn-junction': 'pn',
      'daniell-cell': 'daniell',
      'h-bonding': 'hbond',
      'collision-theory': 'collision',
      'mo-theory': 'mo',
      'sn1-sn2': 'sn1sn2',
    }
    if (aliases[normalized]) return aliases[normalized]
    const direct = LAB_CATALOG.find((e) => e.id === normalized)
    if (direct) return direct.id
  }
  if (molParam) {
    // PYQ deep links for Chemical Bonding open VSEPR or Hybridisation directly
    if (['ch4', 'c2h4', 'c2h2'].includes(molParam.toLowerCase())) {
      return 'hybridisation'
    }
    return 'vsepr'
  }
  return null
}

const RECENT_KEY = 'neetora_3d_lab_recent_v1'

export function readRecentLabs(): LabSimKey[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((id): id is LabSimKey => LAB_CATALOG.some((e) => e.id === id))
      .slice(0, 3)
  } catch {
    return []
  }
}

export function pushRecentLab(id: LabSimKey): LabSimKey[] {
  const prev = readRecentLabs().filter((item) => item !== id)
  const next = [id, ...prev].slice(0, 3)
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      // ignore storage quota errors
    }
  }
  return next
}
