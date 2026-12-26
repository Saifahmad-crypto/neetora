import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Liver (public/models/human-liver.glb)
 * NCERT Class 11 — Digestion and Absorption
 */
export const LIVER_ATLAS_CONFIG: BioOrganConfig = {
  id: 'human-liver',
  title: 'Human Liver',
  subtitle: 'Right & left hepatic lobes, falciform ligament & gall bladder',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/human-liver.glb',
  chapterNote: 'NCERT Class 11 · Largest digestive gland',
  keywords: ['liver', 'hepatic', 'bile', 'gall bladder', 'glisson', 'lobule', 'biology'],
  parts: [
    {
      id: 'right-lobe',
      shortLabel: 'Right Lobe',
      name: 'Right Hepatic Lobe',
      category: 'Hepatic Lobe',
      anchor: [-0.46, 0.14, 0.28],
      side: 'left',
      offsetY: -12,
      ncertNote: 'Larger of the two main lobes of the liver, composed of hepatic lobules.\nEach lobule is covered by a thin connective tissue sheath called Glisson’s capsule.',
      pyqs: [],
    },
    {
      id: 'left-lobe',
      shortLabel: 'Left Lobe',
      name: 'Left Hepatic Lobe',
      category: 'Hepatic Lobe',
      anchor: [0.46, 0.18, 0.26],
      side: 'right',
      offsetY: -12,
      ncertNote: 'Smaller tapered lobe separated from the right lobe by the falciform ligament.\nHepatic cells secrete bile into hepatic ducts.',
      pyqs: [],
    },
    {
      id: 'gallbladder',
      shortLabel: 'Gall Bladder',
      name: 'Gall Bladder',
      category: 'Bile Storage',
      anchor: [-0.15, -0.45, 0.3],
      side: 'left',
      offsetY: 18,
      ncertNote: 'Thin muscular sac tucked beneath the liver.\nStores and concentrates bile before releasing it through the cystic duct into the common bile duct.',
      pyqs: [],
    },
  ],
}
