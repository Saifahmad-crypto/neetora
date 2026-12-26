import type { BioOrganConfig } from './bioOrgansData'

/**
 * Digestive System (public/models/digestive-system.glb)
 * NCERT Class 11 — Digestion and Absorption
 */
export const DIGESTIVE_ATLAS_CONFIG: BioOrganConfig = {
  id: 'digestive-system',
  title: 'Digestive System',
  subtitle: 'Alimentary canal · oesophagus, stomach, liver & intestines',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/digestive-system.glb',
  chapterNote: 'NCERT Class 11 · Alimentary canal & digestive glands',
  keywords: ['digestive', 'oesophagus', 'stomach', 'liver', 'intestine', 'colon', 'biology'],
  parts: [
    {
      id: 'oesophagus',
      shortLabel: 'Oesophagus',
      name: 'Oesophagus',
      category: 'Alimentary Canal',
      anchor: [0.0, 0.72, 0.14],
      side: 'right',
      offsetY: -18,
      ncertNote: 'Thin, long muscular tube passing through the neck, thorax, and diaphragm.\nLeads into the J-shaped stomach regulated by the gastro-oesophageal sphincter.',
      pyqs: [],
    },
    {
      id: 'stomach',
      shortLabel: 'Stomach',
      name: 'Stomach',
      category: 'Alimentary Canal',
      anchor: [0.28, 0.18, 0.28],
      side: 'right',
      offsetY: -8,
      ncertNote: 'J-shaped muscular bag in the upper left abdominal cavity.\nStores food for 4–5 hours and mixes it with acidic gastric juice (chyme).',
      pyqs: [],
    },
    {
      id: 'liver',
      shortLabel: 'Liver',
      name: 'Liver',
      category: 'Digestive Gland',
      anchor: [-0.36, 0.24, 0.28],
      side: 'left',
      offsetY: -12,
      ncertNote: 'Largest gland of the body (~1.2–1.5 kg in adults).\nSecretes bile juice (stored in gall bladder) for emulsification of fats.',
      pyqs: [],
    },
    {
      id: 'small-intestine',
      shortLabel: 'Small Intestine',
      name: 'Small Intestine',
      category: 'Absorption Site',
      anchor: [0.0, -0.32, 0.3],
      side: 'left',
      offsetY: 16,
      ncertNote: 'Divided into C-shaped duodenum, coiled jejunum, and highly coiled ileum.\nPrincipal organ for both complete digestion and nutrient absorption via villi.',
      pyqs: [],
    },
    {
      id: 'large-intestine',
      shortLabel: 'Large Intestine',
      name: 'Large Intestine (Colon)',
      category: 'Water Absorption',
      anchor: [-0.42, -0.42, 0.24],
      side: 'right',
      offsetY: 20,
      ncertNote: 'Consists of caecum, colon (ascending, transverse, descending, sigmoid), and rectum.\nAbsorbs water, minerals, and certain drugs; forms faeces.',
      pyqs: [],
    },
  ],
}
