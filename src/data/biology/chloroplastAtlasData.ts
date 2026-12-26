import type { BioOrganConfig } from './bioOrgansData'

/**
 * Chloroplast (public/models/chloroplast.glb)
 * NCERT Class 11 Ch. 8 & Ch. 13 — Photosynthesis
 */
export const CHLOROPLAST_ATLAS_CONFIG: BioOrganConfig = {
  id: 'chloroplast',
  title: 'Chloroplast',
  subtitle: 'Double membrane, stroma, thylakoid grana & stroma lamellae',
  unit: 'Cell: The Unit of Life',
  classLevel: '11',
  modelUrl: '/models/chloroplast.glb',
  chapterNote: 'NCERT Class 11 Ch. 8 & 13 · Site of photosynthesis',
  keywords: ['chloroplast', 'grana', 'thylakoid', 'stroma', 'chlorophyll', 'photosynthesis', 'biology'],
  parts: [
    {
      id: 'envelope',
      shortLabel: 'Outer Membrane',
      name: 'Double Membrane Envelope',
      category: 'Organelle Boundary',
      anchor: [-0.54, 0.34, 0.24],
      side: 'left',
      offsetY: -14,
      ncertNote: 'Bounded by an outer and an inner lipid bilayer membrane.\nThe inner membrane is relatively less permeable.',
      pyqs: [],
    },
    {
      id: 'grana',
      shortLabel: 'Grana (Thylakoids)',
      name: 'Grana & Thylakoids',
      category: 'Light Reaction',
      anchor: [0.16, 0.08, 0.3],
      side: 'right',
      offsetY: -16,
      ncertNote: 'Flattened membranous sacs called thylakoids arranged in stacks like piles of coins called grana.\nContain chlorophyll pigments and perform the light reaction.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-ctuol-57)',
          prompt: 'Thylakoids arrange in stacks to form ____.',
          answer: 'Grana.',
        },
      ],
    },
    {
      id: 'stroma',
      shortLabel: 'Stroma',
      name: 'Stroma (Matrix)',
      category: 'Dark Reaction (Calvin Cycle)',
      anchor: [-0.14, -0.32, 0.28],
      side: 'left',
      offsetY: 18,
      ncertNote: 'Space limited by the inner membrane containing enzymes for carbohydrate and protein synthesis (Calvin cycle), circular dsDNA, and 70S ribosomes.',
      pyqs: [],
    },
  ],
}
