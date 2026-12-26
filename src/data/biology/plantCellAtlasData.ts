import type { BioOrganConfig } from './bioOrgansData'

/**
 * Plant Cell (public/models/plant-cell.glb)
 * NCERT Class 11 Ch. 8 — Cell: The Unit of Life
 *
 * Clearly visible on cutaway model:
 *   Cellulose Cell Wall, Large Central Vacuole, Chloroplast, Peripheral Nucleus
 * NOT visible (too small / unresolved on single mesh — NOT labelled):
 *   Plasmodesmata, Middle lamella calcium pectate layer, 80S Ribosomes, Peroxisomes
 */
export const PLANT_CELL_ATLAS_CONFIG: BioOrganConfig = {
  id: 'plant-cell',
  title: 'Plant Cell',
  subtitle: 'Cell wall, central vacuole, chloroplasts & nucleus',
  unit: 'Cell: The Unit of Life',
  classLevel: '11',
  modelUrl: '/models/plant-cell.glb',
  chapterNote: 'NCERT Class 11 Ch. 8 · Plant vs animal cell',
  keywords: ['plant cell', 'cell wall', 'vacuole', 'chloroplast', 'plastid', 'cellulose', 'biology'],
  parts: [
    {
      id: 'cellwall',
      shortLabel: 'Cell Wall',
      name: 'Cellulose Cell Wall',
      category: 'Outer Layer',
      anchor: [-0.64, 0.4, 0.22],
      side: 'left',
      offsetY: -16,
      ncertNote:
        'Rigid non-living outer layer made of cellulose, hemicellulose, pectins, and proteins.\nGives the plant cell its shape and prevents bursting in hypotonic surroundings.',
      pyqs: [],
    },
    {
      id: 'chloroplast',
      shortLabel: 'Chloroplast',
      name: 'Chloroplast',
      category: 'Plastid',
      anchor: [0.46, 0.34, 0.28],
      side: 'right',
      offsetY: -16,
      ncertNote:
        'Double-membrane bound plastid containing chlorophyll inside stacked thylakoids (grana).\nSite of photosynthesis; carries its own circular DNA and 70S ribosomes.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-ctuol-57)',
          prompt: 'Thylakoids arrange in stacks to form ____.',
          answer: 'Grana.',
        },
      ],
    },
    {
      id: 'vacuole',
      shortLabel: 'Vacuole',
      name: 'Large Central Vacuole',
      category: 'Storage',
      anchor: [0.05, -0.05, 0.32],
      side: 'right',
      offsetY: 18,
      ncertNote:
        'Can occupy up to 90% of a mature plant cell’s volume.\nBounded by the single-membrane tonoplast that maintains ion balance and turgor pressure.',
      pyqs: [
        {
          year: 'BioHack (bh-cu-9)',
          prompt: 'In plant cells, the vacuoles can occupy up to 90 per cent of the volume of the cell.',
          answer: 'True.',
        },
        {
          year: 'BioHack · NEET (bh-ocr-ctuol-49)',
          prompt: 'Vacuole membrane is called?',
          answer: 'Tonoplast.',
        },
      ],
    },
    {
      id: 'nucleus',
      shortLabel: 'Nucleus',
      name: 'Peripheral Nucleus',
      category: 'Control Organelle',
      anchor: [-0.42, -0.34, 0.28],
      side: 'left',
      offsetY: 18,
      ncertNote:
        'Pushed toward the edge of mature plant cells by the large central vacuole.\nStores chromatin DNA and coordinates cell growth and division.',
      pyqs: [],
    },
  ],
}
