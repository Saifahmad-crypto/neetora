import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Skin Layers (public/models/human-skin-layers.glb)
 * NCERT Class 11 — Structural Organisation in Animals
 */
export const SKIN_ATLAS_CONFIG: BioOrganConfig = {
  id: 'human-skin-layers',
  title: 'Human Skin Layers',
  subtitle: 'Epidermis, dermis, hair follicle & subcutaneous tissue',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/human-skin-layers.glb',
  chapterNote: 'NCERT Class 11 · Epithelial & connective tissue layers',
  keywords: ['skin', 'epidermis', 'dermis', 'subcutaneous', 'hair follicle', 'sweat gland', 'biology'],
  parts: [
    {
      id: 'epidermis',
      shortLabel: 'Epidermis',
      name: 'Epidermis (Outer Layer)',
      category: 'Epithelial Tissue',
      anchor: [0.0, 0.52, 0.26],
      side: 'right',
      offsetY: -18,
      ncertNote: 'Outermost protective layer formed of compound (stratified squamous) epithelium.\nProvides protection against mechanical and chemical stress.',
      pyqs: [],
    },
    {
      id: 'dermis',
      shortLabel: 'Dermis',
      name: 'Dermis (Connective Layer)',
      category: 'Dense Connective Tissue',
      anchor: [-0.36, 0.04, 0.28],
      side: 'left',
      offsetY: 0,
      ncertNote: 'Thick middle layer of dense irregular connective tissue containing collagen fibres, blood vessels, nerves, and hair follicles.',
      pyqs: [],
    },
    {
      id: 'hypodermis',
      shortLabel: 'Hypodermis',
      name: 'Subcutaneous / Adipose Layer',
      category: 'Loose Connective Tissue',
      anchor: [0.24, -0.45, 0.26],
      side: 'right',
      offsetY: 18,
      ncertNote: 'Innermost layer rich in adipose tissue (fat-storing cells) beneath the skin.\nProvides thermal insulation and shock absorption.',
      pyqs: [],
    },
  ],
}
