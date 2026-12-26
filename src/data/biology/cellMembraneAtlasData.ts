import type { BioOrganConfig } from './bioOrgansData'

/**
 * Cell Membrane (public/models/cell-membrane.glb)
 * NCERT Class 11 Ch. 8 — Fluid Mosaic Model (Singer & Nicolson)
 */
export const CELL_MEMBRANE_ATLAS_CONFIG: BioOrganConfig = {
  id: 'cell-membrane',
  title: 'Cell Membrane',
  subtitle: 'Phospholipid bilayer, integral proteins & cholesterol',
  unit: 'Cell: The Unit of Life',
  classLevel: '11',
  modelUrl: '/models/cell-membrane.glb',
  chapterNote: 'NCERT Class 11 Ch. 8 · Fluid mosaic model',
  keywords: ['cell membrane', 'plasma membrane', 'phospholipid', 'bilayer', 'fluid mosaic', 'protein', 'biology'],
  parts: [
    {
      id: 'bilayer',
      shortLabel: 'Lipid Bilayer',
      name: 'Phospholipid Bilayer',
      category: 'Membrane Matrix',
      anchor: [-0.46, 0.16, 0.28],
      side: 'left',
      offsetY: -14,
      ncertNote: 'Lipids are arranged in a bilayer with polar hydrophilic heads toward the outer sides and hydrophobic tails toward the inner part.\nQuasi-fluid nature enables lateral movement of proteins.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-ctuol-31)',
          prompt: 'Which model of plasma membrane is universally accepted?',
          answer: 'Fluid mosaic model of plasma membrane.',
        },
      ],
    },
    {
      id: 'integral',
      shortLabel: 'Integral Protein',
      name: 'Integral / Channel Protein',
      category: 'Transport',
      anchor: [0.22, 0.12, 0.3],
      side: 'right',
      offsetY: -16,
      ncertNote: 'Partially or totally buried in the lipid bilayer.\nFacilitates active and passive transport of polar molecules across the selectively permeable membrane.',
      pyqs: [],
    },
    {
      id: 'carb',
      shortLabel: 'Glycoprotein',
      name: 'Carbohydrate / Glycoprotein Chain',
      category: 'Cell Recognition',
      anchor: [0.02, 0.44, 0.24],
      side: 'right',
      offsetY: -22,
      ncertNote: 'Branched sugar chains attached to membrane lipids or proteins on the outer surface.\nInvolved in cell-to-cell recognition and signalling.',
      pyqs: [],
    },
  ],
}
