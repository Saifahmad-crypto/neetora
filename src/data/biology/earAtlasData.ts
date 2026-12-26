import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Ear Anatomy (public/models/human-ear-anatomy.glb)
 * NCERT Class 11 Ch. 21 — Neural Control and Coordination (Sense Organs)
 */
export const EAR_ATLAS_CONFIG: BioOrganConfig = {
  id: 'human-ear-anatomy',
  title: 'Human Ear',
  subtitle: 'Outer ear (pinna), tympanic membrane, ossicles & cochlea',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/human-ear-anatomy.glb',
  chapterNote: 'NCERT Class 11 Ch. 21 · Hearing & balance',
  keywords: ['ear', 'pinna', 'tympanic', 'malleus', 'incus', 'stapes', 'cochlea', 'semicircular', 'biology'],
  parts: [
    {
      id: 'pinna',
      shortLabel: 'Pinna',
      name: 'Pinna (Outer Ear)',
      category: 'Outer Ear',
      anchor: [-0.62, 0.14, 0.25],
      side: 'left',
      offsetY: -12,
      ncertNote: 'Collects vibrations in the air which produce sound and directs them into the external auditory meatus (canal).',
      pyqs: [],
    },
    {
      id: 'tympanum',
      shortLabel: 'Tympanic Mem.',
      name: 'Tympanic Membrane (Eardrum)',
      category: 'Middle Ear Boundary',
      anchor: [-0.12, 0.02, 0.22],
      side: 'left',
      offsetY: 16,
      ncertNote: 'Thin membrane composed of connective tissues covered with skin outside and mucous membrane inside.\nVibrates in response to sound waves.',
      pyqs: [],
    },
    {
      id: 'ossicles',
      shortLabel: 'Ear Ossicles',
      name: 'Malleus, Incus & Stapes',
      category: 'Middle Ear',
      anchor: [0.16, 0.16, 0.22],
      side: 'right',
      offsetY: -18,
      ncertNote: 'Three tiny bones attached in a chain that increase the efficiency of transmission of sound waves to the inner ear.\nStapes is attached to the oval window of the cochlea.',
      pyqs: [],
    },
    {
      id: 'cochlea',
      shortLabel: 'Cochlea',
      name: 'Cochlea (Inner Ear)',
      category: 'Hearing Organ',
      anchor: [0.54, -0.08, 0.2],
      side: 'right',
      offsetY: 14,
      ncertNote: 'Coiled portion of the labyrinth containing the Organ of Corti on the basilar membrane.\nHair cells act as auditory receptors converting sound vibrations into nerve impulses.',
      pyqs: [],
    },
  ],
}
