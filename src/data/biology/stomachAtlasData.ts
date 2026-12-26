import type { BioOrganConfig } from './bioOrgansData'

/**
 * Human Stomach (public/models/human-stomach.glb)
 * NCERT Class 11 — Digestion and Absorption
 */
export const STOMACH_ATLAS_CONFIG: BioOrganConfig = {
  id: 'human-stomach',
  title: 'Human Stomach',
  subtitle: 'Cardiac, fundic, body & pyloric regions',
  unit: 'Human Anatomy Atlas',
  classLevel: '11',
  modelUrl: '/models/human-stomach.glb',
  chapterNote: 'NCERT Class 11 · Gastric regions & sphincters',
  keywords: ['stomach', 'fundus', 'cardiac', 'pyloric', 'gastric', 'rugae', 'biology'],
  parts: [
    {
      id: 'fundus',
      shortLabel: 'Fundus',
      name: 'Fundic Region',
      category: 'Upper Dome',
      anchor: [0.36, 0.58, 0.18],
      side: 'right',
      offsetY: -18,
      ncertNote: 'Dome-shaped upper portion of the stomach rising above the oesophageal junction.\nFrequently collects swallowed air/gas.',
      pyqs: [],
    },
    {
      id: 'cardiac',
      shortLabel: 'Cardiac',
      name: 'Cardiac Region',
      category: 'Inlet',
      anchor: [-0.08, 0.48, 0.2],
      side: 'left',
      offsetY: -14,
      ncertNote: 'Region into which the oesophagus opens through the gastro-oesophageal sphincter.\nPrevents acidic reflux back into the oesophagus.',
      pyqs: [],
    },
    {
      id: 'body',
      shortLabel: 'Body (Corpus)',
      name: 'Main Body',
      category: 'Central Chamber',
      anchor: [0.18, -0.05, 0.3],
      side: 'right',
      offsetY: 8,
      ncertNote: 'Central main region where gastric glands secrete HCl (oxyntic cells) and pepsinogen (chief cells).\nChurns food into acidic chyme.',
      pyqs: [],
    },
    {
      id: 'pyloric',
      shortLabel: 'Pyloric Region',
      name: 'Pyloric Region',
      category: 'Outlet',
      anchor: [-0.46, -0.45, 0.2],
      side: 'left',
      offsetY: 18,
      ncertNote: 'Narrower lower region opening into the first part of the small intestine (duodenum) via the pyloric sphincter.',
      pyqs: [],
    },
  ],
}
