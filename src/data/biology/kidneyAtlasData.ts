import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Kidney (public/models/human-kidney.glb)
 * NCERT Class 11 Ch. 19 — Excretory Products and Their Elimination
 *
 * Clearly visible on model:
 *   Renal Cortex, Renal Medulla (Pyramids), Hilum / Renal Pelvis, Ureter
 * NOT visible (microscopic — NOT labelled):
 *   Nephron, Glomerulus, Bowman’s capsule, PCT, DCT, Loop of Henle, Vasa recta, JGA
 */
export const KIDNEY_ATLAS_CONFIG: BioOrganConfig = {
  id: 'human-kidney',
  title: 'Human Kidney',
  subtitle: 'Renal cortex, medulla, hilum, pelvis & ureter',
  unit: 'Excretory Products and Their Elimination',
  classLevel: '11',
  modelUrl: '/models/human-kidney.glb',
  chapterNote: 'NCERT Class 11 Ch. 19 · Urinary & excretory system',
  keywords: ['kidney', 'nephron', 'cortex', 'medulla', 'pelvis', 'ureter', 'excretion', 'biology'],
  parts: [
    {
      id: 'cortex',
      shortLabel: 'Cortex',
      name: 'Renal Cortex',
      category: 'Outer Zone',
      anchor: [-0.42, 0.44, 0.18],
      side: 'left',
      offsetY: -18,
      ncertNote:
        'Outer granular region extending inward between medullary pyramids as Columns of Bertini.\nHouses Malpighian corpuscles, PCT, and DCT of nephrons.',
      pyqs: [
        {
          year: 'Neetoraa Sheet (sbts8-b148)',
          prompt: 'Malpighian corpuscle, PCT, and DCT are located in which region of kidney?',
          answer: 'Cortical region.',
        },
        {
          year: 'BioHack (bh-ocr-epate-14)',
          prompt: 'Cortex extends in between medullary pyramids as renal columns called?',
          answer: 'Renal columns of Bertini.',
        },
      ],
    },
    {
      id: 'medulla',
      shortLabel: 'Medulla',
      name: 'Renal Medulla (Pyramids)',
      category: 'Inner Zone',
      anchor: [0.28, 0.16, 0.24],
      side: 'right',
      offsetY: -8,
      ncertNote:
        'Inner zone divided into conical medullary pyramids projecting into calyces.\nContains loops of Henle and collecting ducts that maintain the concentration gradient.',
      pyqs: [
        {
          year: 'Neetoraa Sheet (sbts8-b147)',
          prompt: 'In humans, medulla of kidney is divided into:',
          answer: 'Medullary pyramids.',
        },
        {
          year: 'Neetoraa Sheet (sbts8-138)',
          prompt: 'Nephrons with a long loop of Henle that extends deep into the medulla are known as:',
          answer: 'Juxtamedullary nephrons.',
        },
      ],
    },
    {
      id: 'pelvis',
      shortLabel: 'Hilum / Pelvis',
      name: 'Hilum & Renal Pelvis',
      category: 'Collecting Funnel',
      anchor: [-0.08, -0.08, 0.28],
      side: 'left',
      offsetY: 14,
      ncertNote:
        'Broad funnel-shaped space inner to the concave notch (hilum) where ureter, blood vessels, and nerves enter.\nCollects urine from calyces and channels it toward the ureter.',
      pyqs: [
        {
          year: 'Neetoraa Sheet (sbts8-b142)',
          prompt: 'Notch on inner concave surface of kidney where vessels, nerves, ureter enter is:',
          answer: 'Hilum.',
        },
      ],
    },
    {
      id: 'ureter',
      shortLabel: 'Ureter',
      name: 'Ureter',
      category: 'Duct',
      anchor: [0.22, -0.66, 0.12],
      side: 'right',
      offsetY: 18,
      ncertNote:
        'Muscular duct extending downward from the renal pelvis.\nConducts urine continuously to the urinary bladder for temporary storage.',
      pyqs: [],
    },
  ],
}
