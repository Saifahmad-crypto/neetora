import type { BioOrganConfig } from './bioOrgansData'

/**
 * Blood Cells / Formed Elements (public/models/blood-cells.glb)
 * NCERT Class 11 Ch. 18 — Body Fluids and Circulation
 */
export const BLOOD_CELLS_ATLAS_CONFIG: BioOrganConfig = {
  id: 'blood-cells',
  title: 'Blood Cells',
  subtitle: 'Erythrocytes (RBC), Leucocytes (WBC) & Platelets',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/blood-cells.glb',
  chapterNote: 'NCERT Class 11 Ch. 18 · Formed elements of blood',
  keywords: ['blood', 'rbc', 'wbc', 'platelets', 'erythrocyte', 'leucocyte', 'haemoglobin', 'biology'],
  parts: [
    {
      id: 'rbc',
      shortLabel: 'RBC (Erythrocyte)',
      name: 'Erythrocytes (Red Blood Cells)',
      category: 'Oxygen Transport',
      anchor: [-0.36, 0.24, 0.28],
      side: 'left',
      offsetY: -14,
      ncertNote: 'Most abundant cells in blood (5–5.5 million/mm³); biconcave and devoid of nucleus in adult humans.\nContain haemoglobin (~12–16 g/100 mL) for O₂ and CO₂ transport.',
      pyqs: [],
    },
    {
      id: 'wbc',
      shortLabel: 'WBC (Leucocyte)',
      name: 'Leucocytes (White Blood Cells)',
      category: 'Immune Defence',
      anchor: [0.32, 0.16, 0.28],
      side: 'right',
      offsetY: -12,
      ncertNote: 'Nucleated, colourless cells (6,000–8,000/mm³) involved in immunity.\nInclude granulocytes (neutrophils, eosinophils, basophils) and agranulocytes (lymphocytes, monocytes).',
      pyqs: [
        {
          year: 'BioHack · NEET 2023 (bh-ocr-bfac-11)',
          prompt: 'Examples of agranulocytes are (2):',
          answer: 'Lymphocytes and monocytes.',
        },
      ],
    },
    {
      id: 'platelets',
      shortLabel: 'Platelets',
      name: 'Thrombocytes (Platelets)',
      category: 'Coagulation',
      anchor: [0.05, -0.36, 0.28],
      side: 'left',
      offsetY: 18,
      ncertNote: 'Cell fragments produced from megakaryocytes in bone marrow (1,50,000–3,50,000/mm³).\nRelease clotting factors essential for blood coagulation.',
      pyqs: [],
    },
  ],
}
