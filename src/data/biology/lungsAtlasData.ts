import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Lungs (public/models/human-lungs.glb)
 * NCERT Class 11 Ch. 17 — Breathing and Exchange of Gases
 *
 * Clearly visible on exterior model:
 *   Trachea, Right Lung, Left Lung, Cardiac Notch area, Diaphragm/Base
 * NOT visible (internal/microscopic — NOT labelled):
 *   Alveoli, Terminal bronchioles, Pleural fluid space, Diffusion membrane
 */
export const LUNGS_ATLAS_CONFIG: BioOrganConfig = {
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
      anchor: [0.0, 0.72, 0.14],
      side: 'right',
      offsetY: -20,
      ncertNote:
        'Straight tube extending up to the mid-thoracic cavity supported by incomplete C-shaped cartilaginous rings.\nDivides at the level of T5 vertebra into right and left primary bronchi.',
      pyqs: [],
    },
    {
      id: 'right-lung',
      shortLabel: 'Right Lung',
      name: 'Right Lung (3 Lobes)',
      category: 'Respiratory Organ',
      anchor: [-0.52, 0.08, 0.28],
      side: 'left',
      offsetY: -4,
      ncertNote:
        'Slightly larger and broader than the left lung, divided into three lobes.\nEnclosed in a double-layered pleura containing pleural fluid to reduce friction.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-baeog-21)',
          prompt: '____ are primary sites for exchange of gases.',
          answer: 'Alveoli.',
        },
      ],
    },
    {
      id: 'left-lung',
      shortLabel: 'Left Lung',
      name: 'Left Lung (2 Lobes)',
      category: 'Respiratory Organ',
      anchor: [0.52, 0.02, 0.28],
      side: 'right',
      offsetY: 6,
      ncertNote:
        'Slightly narrower than the right lung with two lobes.\nHouses a concave medial space (cardiac notch) where the heart rests.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-baeog-38)',
          prompt: 'Respiratory surface is decreased in ____ due to damage of ____.',
          answer: 'Emphysema, alveoli.',
        },
      ],
    },
    {
      id: 'base',
      shortLabel: 'Lung Base',
      name: 'Diaphragmatic Base',
      category: 'Ventilation Surface',
      anchor: [0.0, -0.58, 0.22],
      side: 'left',
      offsetY: 20,
      ncertNote:
        'Rests directly on the dome-shaped muscular diaphragm forming the floor of the thoracic chamber.\nDiaphragm contraction pulls air inward by lowering intrapulmonary pressure.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-baeog-2)',
          prompt: 'Inspiration occurs when there is positive/negative pressure in lungs wrt atmosphere?',
          answer: 'Negative pressure.',
        },
      ],
    },
  ],
}
