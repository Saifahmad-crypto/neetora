import type { BioOrganConfig } from './bioOrgansData'

export const OCTOPUS_ATLAS_CONFIG: BioOrganConfig = {
  id: 'octopus',
  title: 'Octopus (Mollusca)',
  subtitle: 'Soft unsegmented body, muscular foot & mantle',
  unit: 'Animal Kingdom',
  classLevel: '11',
  modelUrl: '/models/octopus.glb',
  chapterNote: 'NCERT Class 11 Ch. 4 · Phylum Mollusca — second largest animal phylum (Devil fish)',
  keywords: ['octopus', 'mollusca', 'devil fish', 'mantle', 'radula', 'animal kingdom', 'biology'],
  parts: [
    {
      id: 'visceral-mantle',
      shortLabel: 'Head & Mantle',
      name: 'Visceral Hump & Mantle',
      category: 'Body Plan',
      anchor: [0.0, 0.3, 0.2],
      side: 'right',
      offsetY: -20,
      ncertNote: 'Body is unsegmented with a distinct head, muscular foot, and visceral hump.\nA soft and spongy layer of skin forms a mantle over the visceral hump.',
      pyqs: [],
    },
    {
      id: 'tentacular-arms',
      shortLabel: 'Muscular Arms',
      name: 'Eight Muscular Arms with Suckers',
      category: 'Locomotion & Feeding',
      anchor: [0.35, -0.2, 0.25],
      side: 'left',
      offsetY: 20,
      ncertNote: 'Molluscs have a file-like rasping organ for feeding called radula.\nOctopus (devil fish) uses its eight muscular arms with suckers for locomotion and prey capture.',
      pyqs: [],
    },
  ],
}
