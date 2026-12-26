export type MuscleZoomLevel = 'muscle' | 'fibre' | 'myofibril' | 'sarcomere'

export interface MuscleStep {
  id: string
  shortLabel: string
  title: string
  summary: string
  targetContraction: number // 0..1
}

export interface MusclePartInfo {
  id: string
  name: string
  category: string
  ncertNote: string
  pyq?: { year: string; prompt: string; answer: string }
}

export const MUSCLE_LEVELS: { id: MuscleZoomLevel; label: string; subtitle: string }[] = [
  { id: 'muscle', label: 'Muscle', subtitle: 'Bundles of fascicles held by fascia' },
  { id: 'fibre', label: 'Fibre', subtitle: 'Multinucleated cell wrapped in sarcolemma' },
  { id: 'myofibril', label: 'Myofibril', subtitle: 'Alternating light (I) and dark (A) striations' },
  { id: 'sarcomere', label: 'Sarcomere', subtitle: 'Functional unit between two Z lines' },
]

export const CROSS_BRIDGE_STEPS: MuscleStep[] = [
  {
    id: 'ca-release',
    shortLabel: 'Ca²⁺ Out',
    title: 'Ca²⁺ release from sarcoplasmic reticulum',
    summary: 'A neural signal at the neuromuscular junction releases acetylcholine, triggering Ca²⁺ release into the sarcoplasm.',
    targetContraction: 0,
  },
  {
    id: 'troponin',
    shortLabel: 'Troponin',
    title: 'Ca²⁺ binds to troponin',
    summary: 'Released Ca²⁺ ions bind to a specific subunit of troponin located on the thin actin filaments.',
    targetContraction: 0.05,
  },
  {
    id: 'exposed',
    shortLabel: 'Site Open',
    title: 'Active sites exposed on actin',
    summary: 'Conformational change shifts tropomyosin aside, unmasking active binding sites on actin for myosin.',
    targetContraction: 0.08,
  },
  {
    id: 'attach',
    shortLabel: 'Attach',
    title: 'Cross-bridge formation',
    summary: 'Energised myosin heads (carrying ADP + Pi) bind to the exposed active sites on actin filaments.',
    targetContraction: 0.15,
  },
  {
    id: 'pull',
    shortLabel: 'Power Stroke',
    title: 'Actin pulled inward toward M line',
    summary: 'Myosin heads pivot inward, pulling Z lines closer. I band & H zone shorten while A band stays constant.',
    targetContraction: 0.85,
  },
  {
    id: 'atp',
    shortLabel: 'ATP Break',
    title: 'ATP binds and detaches head',
    summary: 'A fresh ATP molecule binds to the myosin head, breaking the cross-bridge. ATP hydrolysis re-energises the head.',
    targetContraction: 0.72,
  },
  {
    id: 'relax',
    shortLabel: 'Relax',
    title: 'Ca²⁺ pumped back & relaxation',
    summary: 'Ca²⁺ ions return to the sarcoplasmic reticulum; actin sites are masked again and Z lines return to rest.',
    targetContraction: 0,
  },
]

export const MUSCLE_PARTS: Record<string, MusclePartInfo> = {
  actin: {
    id: 'actin',
    name: 'Actin (Thin Filament)',
    category: 'Contractile Protein',
    ncertNote:
      'Made of two helically wound F-actin strands associated with tropomyosin and troponin.\nAnchored firmly to the Z lines; slides inward over myosin during contraction without changing its own length.',
    pyq: {
      year: 'NEET 2020',
      prompt: 'During muscle contraction, thin filament length?',
      answer: 'Remains constant (only overlap increases).',
    },
  },
  myosin: {
    id: 'myosin',
    name: 'Myosin (Thick Filament)',
    category: 'Contractile Protein',
    ncertNote:
      'Polymer of meromyosins; each globular head (HMM) has an ATP-binding site and an actin-binding site.\nForms cross-bridges that pull thin actin filaments toward the central M line.',
    pyq: {
      year: 'NEET 2019',
      prompt: 'Which part of myosin acts as an ATPase enzyme?',
      answer: 'The globular head (heavy meromyosin).',
    },
  },
  troponin: {
    id: 'troponin',
    name: 'Troponin Complex',
    category: 'Regulatory Protein',
    ncertNote:
      'A complex protein distributed at regular intervals on tropomyosin.\nIn the resting state a subunit masks active binding sites on actin; binding Ca²⁺ removes this masking.',
    pyq: {
      year: 'NEET 2021',
      prompt: 'Calcium binds to which protein during muscle contraction?',
      answer: 'A subunit of troponin on actin filaments.',
    },
  },
  tropomyosin: {
    id: 'tropomyosin',
    name: 'Tropomyosin',
    category: 'Regulatory Protein',
    ncertNote:
      'Two filamentous protein strands running close to the F-actin helices throughout their length.\nShifts aside when Ca²⁺ binds troponin, exposing myosin-binding sites on actin.',
  },
  zline: {
    id: 'zline',
    name: 'Z Line (Krause’s Membrane)',
    category: 'Sarcomere Boundary',
    ncertNote:
      'An elastic fibre bisecting each isotropic (I) band to which thin actin filaments are firmly attached.\nThe region between two successive Z lines is one sarcomere.',
    pyq: {
      year: 'NEET 2022',
      prompt: 'Functional unit of contraction between two successive Z lines is?',
      answer: 'Sarcomere.',
    },
  },
  mline: {
    id: 'mline',
    name: 'M Line',
    category: 'Sarcomere Centre',
    ncertNote:
      'A thin fibrous membrane running down the middle of the anisotropic (A) band.\nHolds thick myosin filaments in precise alignment.',
  },
  aband: {
    id: 'aband',
    name: 'A Band (Dark Band)',
    category: 'Sarcomere Zone',
    ncertNote:
      'Contains the full length of thick myosin filaments (plus overlapping actin ends).\nIts width stays completely unchanged during muscle contraction.',
    pyq: {
      year: 'NEET 2018',
      prompt: 'Which band retains its length during skeletal muscle contraction?',
      answer: 'A band (anisotropic band).',
    },
  },
  iband: {
    id: 'iband',
    name: 'I Band (Light Band)',
    category: 'Sarcomere Zone',
    ncertNote:
      'Contains only thin actin filaments on either side of the Z line.\nShortens markedly as actin slides inward over myosin.',
  },
  hzone: {
    id: 'hzone',
    name: 'H Zone (Hensen’s Zone)',
    category: 'Sarcomere Zone',
    ncertNote:
      'The central part of the thick filament not overlapped by thin filaments at rest.\nProgressively narrows and nearly disappears at maximal contraction.',
    pyq: {
      year: 'NEET 2023',
      prompt: 'During muscle contraction, which zone shortens or disappears?',
      answer: 'H zone (and I band shortens).',
    },
  },
  muscle: {
    id: 'muscle',
    name: 'Skeletal Muscle Belly',
    category: 'Organ Level',
    ncertNote:
      'Composed of many muscle bundles (fascicles) held together by a common collagenous connective tissue layer called fascia.',
  },
  fibre: {
    id: 'fibre',
    name: 'Muscle Fibre (Myocyte)',
    category: 'Cellular Level',
    ncertNote:
      'Lined by plasma membrane (sarcolemma) enclosing sarcoplasm and many nuclei (syncytium).\nContains the sarcoplasmic reticulum, the storehouse of Ca²⁺ ions.',
  },
}

/** Exact NCERT band readouts (in µm) — A band & filament lengths never change! */
export function computeSarcomereBands(contraction: number) {
  const c = Math.max(0, Math.min(1, contraction))
  const aBandUm = 1.6 // constant thick filament length
  const iBandUm = 1.0 - c * 0.68 // shortens from 1.00 → 0.32 µm
  const hZoneUm = 0.6 - c * 0.56 // shortens from 0.60 → 0.04 µm
  const sarcomereUm = aBandUm + iBandUm // 2.60 → 1.92 µm
  return { aBandUm, iBandUm, hZoneUm, sarcomereUm }
}

export const MUSCLE_NOTE = 'NCERT Class 11 Biology Ch. 20 · Sliding Filament Theory'
