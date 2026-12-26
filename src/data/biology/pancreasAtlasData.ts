import type { BioOrganConfig } from './bioOrgansData'

/**
 * Pancreas (public/models/pancreas.glb)
 * NCERT Class 11 — Digestion & Chemical Coordination
 */
export const PANCREAS_ATLAS_CONFIG: BioOrganConfig = {
  id: 'pancreas',
  title: 'Pancreas',
  subtitle: 'Composite (heterocrine) gland · head, body & tail',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/pancreas.glb',
  chapterNote: 'NCERT Class 11 · Exocrine enzymes & endocrine islets',
  keywords: ['pancreas', 'insulin', 'glucagon', 'islets', 'langerhans', 'amylase', 'trypsin', 'biology'],
  parts: [
    {
      id: 'head',
      shortLabel: 'Head',
      name: 'Pancreatic Head',
      category: 'Composite Gland',
      anchor: [-0.52, -0.1, 0.26],
      side: 'left',
      offsetY: 10,
      ncertNote: 'Broad region nestled inside the C-shaped loop of the duodenum.\nDelivers alkaline pancreatic juice via the pancreatic duct.',
      pyqs: [],
    },
    {
      id: 'body',
      shortLabel: 'Body',
      name: 'Pancreatic Body',
      category: 'Exocrine & Endocrine',
      anchor: [0.0, 0.12, 0.28],
      side: 'right',
      offsetY: -16,
      ncertNote: 'Exocrine acini secrete trypsinogen, amylase, and lipases.\nEndocrine Islets of Langerhans (α & β cells) secrete glucagon and insulin.',
      pyqs: [],
    },
    {
      id: 'tail',
      shortLabel: 'Tail',
      name: 'Pancreatic Tail',
      category: 'Composite Gland',
      anchor: [0.58, 0.24, 0.2],
      side: 'right',
      offsetY: -12,
      ncertNote: 'Tapered left end extending toward the spleen.\nRich in endocrine Islets of Langerhans regulating blood glucose homeostasis.',
      pyqs: [],
    },
  ],
}
