import type { BioOrganConfig } from './bioOrgansData'

/**
 * Animal / Human Cell (public/models/human-cell.glb)
 * NCERT Class 11 Ch. 8 — Cell: The Unit of Life
 *
 * Clearly visible on cutaway model:
 *   Plasma Membrane, Nucleus, Mitochondria, ER / Golgi region
 * NOT visible (too small / unresolved on single mesh — NOT labelled):
 *   80S Ribosomes, Microtubules, Centrosome centrioles, Lysosomal enzymes
 */
export const HUMAN_CELL_ATLAS_CONFIG: BioOrganConfig = {
  id: 'human-cell',
  title: 'Animal Cell',
  subtitle: 'Eukaryotic cell · nucleus, mitochondria, ER & Golgi',
  unit: 'Cell: The Unit of Life',
  classLevel: '11',
  modelUrl: '/models/human-cell.glb',
  chapterNote: 'NCERT Class 11 Ch. 8 · Eukaryotic cell structure',
  keywords: ['animal cell', 'human cell', 'nucleus', 'mitochondria', 'golgi', 'er', 'ribosome', 'biology'],
  parts: [
    {
      id: 'membrane',
      shortLabel: 'Membrane',
      name: 'Plasma Membrane',
      category: 'Cell Boundary',
      anchor: [-0.62, 0.24, 0.22],
      side: 'left',
      offsetY: -16,
      ncertNote:
        'Selectively permeable phospholipid bilayer embedded with proteins (fluid mosaic model).\nRegulates transport of molecules and ions into and out of the cell.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-ctuol-31)',
          prompt: 'Which model of plasma membrane is universally accepted?',
          answer: 'Fluid mosaic model of plasma membrane.',
        },
      ],
    },
    {
      id: 'nucleus',
      shortLabel: 'Nucleus',
      name: 'Nucleus',
      category: 'Control Organelle',
      anchor: [0.0, 0.14, 0.26],
      side: 'right',
      offsetY: -20,
      ncertNote:
        'Double-membrane bound organelle housing chromatin DNA and the dense nucleolus.\nControls heredity, RNA transcription, and cellular metabolism.',
      pyqs: [],
    },
    {
      id: 'mito',
      shortLabel: 'Mitochondria',
      name: 'Mitochondrion',
      category: 'Energy Organelle',
      anchor: [0.46, -0.24, 0.28],
      side: 'right',
      offsetY: 16,
      ncertNote:
        'Site of aerobic respiration producing cellular ATP (“powerhouse of the cell”).\nInner membrane folds into cristae; possesses its own circular DNA and 70S ribosomes.',
      pyqs: [
        {
          year: 'BioHack · NEET 2011 (bh-ocr-ctuol-23)',
          prompt: 'Mitochondrial DNA is single/double and circular/linear?',
          answer: 'Single circular DNA molecule.',
        },
      ],
    },
    {
      id: 'golgi',
      shortLabel: 'ER & Golgi',
      name: 'ER & Golgi Apparatus',
      category: 'Endomembrane System',
      anchor: [-0.36, -0.38, 0.28],
      side: 'left',
      offsetY: 18,
      ncertNote:
        'Rough ER synthesises proteins; smooth ER synthesises lipids.\nGolgi cisternae modify, package, and form glycoproteins and glycolipids for secretion.',
      pyqs: [
        {
          year: 'BioHack · NEET (bh-ocr-ctuol-46)',
          prompt: 'Golgi apparatus is an important site of formation of ____ and ____.',
          answer: 'Glycoproteins and glycolipids.',
        },
      ],
    },
  ],
}
