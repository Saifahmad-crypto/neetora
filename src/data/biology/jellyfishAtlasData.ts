import type { BioOrganConfig } from './bioOrgansData'

export const JELLYFISH_ATLAS_CONFIG: BioOrganConfig = {
  id: 'jellyfish',
  title: 'Jellyfish (Coelenterata)',
  subtitle: 'Medusa body form, radial symmetry & cnidoblasts',
  unit: 'Animal Kingdom',
  classLevel: '11',
  modelUrl: '/models/jellyfish.glb',
  chapterNote: 'NCERT Class 11 Ch. 4 · Phylum Coelenterata (Cnidaria) — Aurelia (Jellyfish)',
  keywords: ['jellyfish', 'aurelia', 'coelenterata', 'cnidaria', 'medusa', 'cnidoblast', 'animal kingdom', 'biology'],
  parts: [
    {
      id: 'umbrella-bell',
      shortLabel: 'Medusa Bell',
      name: 'Umbrella-shaped Medusa Body',
      category: 'Body Form',
      anchor: [0.0, 0.35, 0.2],
      side: 'right',
      offsetY: -20,
      ncertNote: 'Aurelia (jellyfish) exhibits the free-swimming, umbrella-shaped medusa body form.\nShows radial symmetry and tissue level of organisation (diploblastic).',
      pyqs: [],
    },
    {
      id: 'tentacles',
      shortLabel: 'Tentacles & Cnidoblasts',
      name: 'Tentacles with Cnidoblasts',
      category: 'Defense & Capture',
      anchor: [0.25, -0.3, 0.2],
      side: 'left',
      offsetY: 20,
      ncertNote: 'Cnidoblasts (stinging capsules / nematocytes) are present on the tentacles and body.\nUsed for anchorage, defense, and capture of prey.',
      pyqs: [],
    },
  ],
}
