import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Brain (public/models/human-brain.glb)
 * NCERT Class 11 Ch. 21 — Neural Control and Coordination
 *
 * Clearly visible on exterior model:
 *   Cerebrum, Frontal Lobe, Parietal/Occipital region, Cerebellum, Brainstem (Pons & Medulla)
 * NOT visible (deep internal — NOT labelled):
 *   Corpus callosum, Thalamus, Hypothalamus, Amygdala, Hippocampus, Limbic system
 */
export const BRAIN_ATLAS_CONFIG: BioOrganConfig = {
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
      name: 'Cerebrum (Cerebral Cortex)',
      category: 'Forebrain',
      anchor: [0.0, 0.56, 0.24],
      side: 'right',
      offsetY: -20,
      ncertNote:
        'Forms the major part of the human brain with deeply folded cerebral cortex (grey matter).\nResponsible for memory, reasoning, communication, and voluntary motor coordination.',
      pyqs: [],
    },
    {
      id: 'frontal',
      shortLabel: 'Frontal Lobe',
      name: 'Frontal Lobe',
      category: 'Cerebral Hemisphere',
      anchor: [-0.52, 0.24, 0.3],
      side: 'left',
      offsetY: -10,
      ncertNote:
        'Anterior region of each cerebral hemisphere controlling planning, decision making, and voluntary movement.\nSeparated from the other hemisphere by a deep longitudinal cleft.',
      pyqs: [],
    },
    {
      id: 'cerebellum',
      shortLabel: 'Cerebellum',
      name: 'Cerebellum',
      category: 'Hindbrain',
      anchor: [0.46, -0.34, -0.18],
      side: 'right',
      offsetY: 16,
      ncertNote:
        'Very convoluted hindbrain surface providing additional space for many more neurons.\nMaintains body posture, equilibrium, and precision of voluntary movements.',
      pyqs: [],
    },
    {
      id: 'brainstem',
      shortLabel: 'Brainstem',
      name: 'Pons & Medulla Oblongata',
      category: 'Hindbrain / Stem',
      anchor: [0.08, -0.66, 0.12],
      side: 'left',
      offsetY: 20,
      ncertNote:
        'Connects the brain directly to the spinal cord.\nThe medulla regulates vital involuntary centres: respiration, cardiovascular reflexes, and gastric secretions.',
      pyqs: [],
    },
  ],
}
