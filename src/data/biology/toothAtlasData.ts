import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Tooth (public/models/human-tooth.glb)
 * NCERT Class 11 — Digestion and Absorption
 */
export const TOOTH_ATLAS_CONFIG: BioOrganConfig = {
  id: 'human-tooth',
  title: 'Human Tooth',
  subtitle: 'Thecodont tooth · enamel crown, dentine, pulp & root',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/human-tooth.glb',
  chapterNote: 'NCERT Class 11 · Thecodont, diphyodont & heterodont',
  keywords: ['tooth', 'enamel', 'dentine', 'pulp', 'root', 'thecodont', 'biology'],
  parts: [
    {
      id: 'enamel',
      shortLabel: 'Enamel (Crown)',
      name: 'Enamel',
      category: 'Hardest Tissue',
      anchor: [0.0, 0.62, 0.24],
      side: 'right',
      offsetY: -18,
      ncertNote: 'Hardest substance in the human body covering the exposed crown.\nAcellular, mineralised layer that helps mastication of food.',
      pyqs: [],
    },
    {
      id: 'neck',
      shortLabel: 'Neck / Gumline',
      name: 'Neck (Cervix)',
      category: 'Tooth Region',
      anchor: [-0.4, 0.08, 0.26],
      side: 'left',
      offsetY: 4,
      ncertNote: 'Slightly constricted junction between the exposed crown and the embedded root.',
      pyqs: [],
    },
    {
      id: 'root',
      shortLabel: 'Root',
      name: 'Root (Thecodont Socket)',
      category: 'Anchorage',
      anchor: [0.22, -0.58, 0.2],
      side: 'right',
      offsetY: 18,
      ncertNote: 'Embedded inside a socket of the jaw bone — this attachment type is called thecodont.',
      pyqs: [],
    },
  ],
}
