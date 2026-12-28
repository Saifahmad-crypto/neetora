import { BACTERIA_ATLAS_CONFIG } from './bacteriaAtlasData'
import { BLOOD_CELLS_ATLAS_CONFIG } from './bloodCellsAtlasData'
import { BRAIN_ATLAS_CONFIG } from './brainAtlasData'
import { BUTTERFLY_ATLAS_CONFIG } from './butterflyAtlasData'
import { CELL_MEMBRANE_ATLAS_CONFIG } from './cellMembraneAtlasData'
import { CHLOROPLAST_ATLAS_CONFIG } from './chloroplastAtlasData'
import { DIGESTIVE_ATLAS_CONFIG } from './digestiveAtlasData'
import { EAR_ATLAS_CONFIG } from './earAtlasData'
import { FOOT_SKELETON_ATLAS_CONFIG } from './footSkeletonAtlasData'
import { HAND_SKELETON_ATLAS_CONFIG } from './handSkeletonAtlasData'
import { HUMAN_CELL_ATLAS_CONFIG } from './humanCellAtlasData'
import { HUMAN_MUSCLES_ATLAS_CONFIG } from './humanMusclesAtlasData'
import { HUMAN_SKELETON_ATLAS_CONFIG } from './humanSkeletonAtlasData'
import { HUMAN_SPINE_ATLAS_CONFIG } from './humanSpineAtlasData'
import { JELLYFISH_ATLAS_CONFIG } from './jellyfishAtlasData'
import { KIDNEY_ATLAS_CONFIG } from './kidneyAtlasData'
import { LIVER_ATLAS_CONFIG } from './liverAtlasData'
import { LUNGS_ATLAS_CONFIG } from './lungsAtlasData'
import { OCTOPUS_ATLAS_CONFIG } from './octopusAtlasData'
import { PANCREAS_ATLAS_CONFIG } from './pancreasAtlasData'
import { PLANT_CELL_ATLAS_CONFIG } from './plantCellAtlasData'
import { PROKARYOTIC_CELL_ATLAS_CONFIG } from './prokaryoticCellAtlasData'
import { RIBCAGE_ATLAS_CONFIG } from './ribcageAtlasData'
import { SHARK_ATLAS_CONFIG } from './sharkAtlasData'
import { SKIN_ATLAS_CONFIG } from './skinAtlasData'
import { SKULL_ATLAS_CONFIG } from './skullAtlasData'
import { STOMACH_ATLAS_CONFIG } from './stomachAtlasData'
import { TOOTH_ATLAS_CONFIG } from './toothAtlasData'
import { VIRUS_ATLAS_CONFIG } from './virusAtlasData'

export type BioOrganId =
  | 'human-heart-cutaway'
  | 'human-brain'
  | 'human-lungs'
  | 'human-kidney'
  | 'human-cell'
  | 'plant-cell'
  | 'digestive-system'
  | 'human-stomach'
  | 'human-liver'
  | 'pancreas'
  | 'human-tooth'
  | 'human-ear-anatomy'
  | 'human-skin-layers'
  | 'blood-cells'
  | 'chloroplast'
  | 'cell-membrane'
  | 'bacteria'
  | 'prokaryotic-cell'
  | 'virus'
  | 'human-ribcage'
  | 'human-skull'
  | 'human-skeleton'
  | 'human-spine'
  | 'human-muscles'
  | 'hand-skeleton'
  | 'human-foot-skeleton'
  | 'butterfly'
  | 'great-white-shark'
  | 'jellyfish'
  | 'octopus'

export interface BioOrganPyq {
  year: string
  prompt: string
  answer: string
}

export interface BioOrganPart {
  id: string
  shortLabel: string
  name: string
  category: string
  /** Normalized anchor relative to model centre (-1..1 box space) */
  anchor: [number, number, number]
  side: 'left' | 'right'
  offsetY: number
  ncertNote: string
  /** Single or multiple verified questions from existing repo data; omit/empty hides PYQ section */
  pyq?: BioOrganPyq
  pyqs?: BioOrganPyq[]
}

export interface BioOrganConfig {
  id: BioOrganId
  title: string
  subtitle: string
  unit: string
  classLevel: '11' | '12'
  modelUrl: string
  chapterNote: string
  keywords: string[]
  parts: BioOrganPart[]
}

export const BIO_ORGANS: BioOrganConfig[] = [
  {
    id: 'human-heart-cutaway',
    title: 'Human Heart',
    subtitle: 'Four-chambered cutaway · valves, septum & great vessels',
    unit: 'Body Fluids and Circulation',
    classLevel: '11',
    modelUrl: '/models/human-heart-cutaway.glb',
    chapterNote: 'NCERT Class 11 Ch. 18 · Double circulation & cardiac cycle',
    keywords: ['heart', 'ventricle', 'atrium', 'aorta', 'valve', 'septum', 'circulation', 'cardiac', 'biology'],
    parts: [
      {
        id: 'aorta',
        shortLabel: 'Aorta',
        name: 'Aorta (Systemic Arch)',
        category: 'Great Artery',
        anchor: [0.06, 0.72, 0.08],
        side: 'right',
        offsetY: -22,
        ncertNote: 'Largest systemic artery arising from the left ventricle.\nDistributes oxygenated blood to all body tissues under high pressure; guarded at its base by the aortic semilunar valve.',
        pyqs: [
          {
            year: 'Neetoraa Sheet (sbts8-104)',
            prompt: 'When is blood pressure in the mammalian aorta maximum?',
            answer: 'Systole of left ventricle.',
          },
          {
            year: 'BioHack · NEET 2018 (bh-ocr-bfac-31)',
            prompt: 'Semilunar valves are present between?',
            answer: 'Ventricle and pulmonary artery & Ventricle and aorta.',
          },
        ],
      },
      {
        id: 'vena-cava',
        shortLabel: 'Vena Cava',
        name: 'Superior Vena Cava',
        category: 'Great Vein',
        anchor: [-0.36, 0.62, 0.05],
        side: 'left',
        offsetY: -22,
        ncertNote: 'Large systemic vein returning deoxygenated blood from the upper body into the right atrium.\nContains no thick muscular wall like arteries because venous blood flows under lower pressure.',
        pyqs: [],
      },
      {
        id: 'pulmonary-artery',
        shortLabel: 'Pulm. Artery',
        name: 'Pulmonary Artery',
        category: 'Great Artery',
        anchor: [0.22, 0.48, 0.25],
        side: 'right',
        offsetY: -6,
        ncertNote: 'Emerges from the right ventricle and carries deoxygenated blood to the lungs for oxygenation.\nGuarded at its ventricular opening by a semilunar valve.',
        pyqs: [
          {
            year: 'Neetoraa Sheet (sbts8-b107)',
            prompt: 'Blood pressure in pulmonary artery is:',
            answer: 'More than pulmonary vein.',
          },
        ],
      },
      {
        id: 'ra',
        shortLabel: 'Right Atrium',
        name: 'Right Atrium',
        category: 'Chamber',
        anchor: [-0.48, 0.22, 0.2],
        side: 'left',
        offsetY: -6,
        ncertNote: 'Upper right thin-walled chamber receiving deoxygenated blood from the venae cavae and coronary sinus.\nThe Sino-Atrial Node (SAN / pacemaker) lies in its right upper corner.',
        pyqs: [
          {
            year: 'BioHack (bh-ocr-bfac-29)',
            prompt: 'Describe location of SAN.',
            answer: 'Right upper corner of right atrium.',
          },
          {
            year: 'BioHack (bh-bf-4)',
            prompt: 'The ___ valve guards the opening between the right atrium and the right ventricle.',
            answer: 'Tricuspid.',
          },
        ],
      },
      {
        id: 'la',
        shortLabel: 'Left Atrium',
        name: 'Left Atrium',
        category: 'Chamber',
        anchor: [0.46, 0.22, 0.16],
        side: 'right',
        offsetY: 4,
        ncertNote: 'Upper left chamber receiving oxygenated blood from the lungs through pulmonary veins.\nEmpties into the left ventricle via the bicuspid (mitral) valve.',
        pyqs: [
          {
            year: 'BioHack · NEET (bh-ocr-bfac-30)',
            prompt: '____ valve is also called ____.',
            answer: 'Bicuspid, Mitral.',
          },
        ],
      },
      {
        id: 'tricuspid',
        shortLabel: 'Tricuspid Valve',
        name: 'Tricuspid Valve (Right AV)',
        category: 'Valve',
        anchor: [-0.22, -0.04, 0.28],
        side: 'left',
        offsetY: 12,
        ncertNote: 'Three-flapped muscular valve guarding the opening between the right atrium and right ventricle.\nPrevents backflow of blood into the right atrium during ventricular systole (lub sound).',
        pyqs: [
          {
            year: 'Neetoraa Sheet (sbts8-b97)',
            prompt: 'If chordae tendineae of tricuspid valve are partially non-functional, immediate effect is:',
            answer: 'Flow into pulmonary artery is reduced.',
          },
          {
            year: 'BioHack (bh-bf-5)',
            prompt: 'The first heart sound (lub) is associated with the closure of the tricuspid and bicuspid valves.',
            answer: 'True.',
          },
        ],
      },
      {
        id: 'rv',
        shortLabel: 'Right Ventricle',
        name: 'Right Ventricle',
        category: 'Chamber',
        anchor: [-0.32, -0.38, 0.28],
        side: 'left',
        offsetY: 22,
        ncertNote: 'Pumps deoxygenated blood into the pulmonary artery toward the lungs.\nIts muscular wall is thinner than the left ventricle because the pulmonary circuit operates at lower pressure.',
        pyqs: [],
      },
      {
        id: 'lv',
        shortLabel: 'Left Ventricle',
        name: 'Left Ventricle',
        category: 'Chamber',
        anchor: [0.34, -0.44, 0.25],
        side: 'right',
        offsetY: 20,
        ncertNote: 'Possesses the thickest muscular wall (myocardium) of all four heart chambers.\nGenerates high pressure to pump oxygenated blood throughout the entire systemic circulation via the aorta.',
        pyqs: [
          {
            year: 'Neetoraa Sheet (sbts8-104)',
            prompt: 'When is blood pressure in mammalian aorta maximum?',
            answer: 'Systole of left ventricle.',
          },
        ],
      },
      {
        id: 'septum',
        shortLabel: 'Septum',
        name: 'Interventricular Septum',
        category: 'Partition Wall',
        anchor: [0.02, -0.34, 0.28],
        side: 'right',
        offsetY: 32,
        ncertNote: 'Thick muscular wall completely separating the right and left ventricles.\nPrevents mixing of deoxygenated and oxygenated blood, enabling complete double circulation in humans.',
        pyqs: [
          {
            year: 'BioHack (bh-ocr-bfac-28)',
            prompt: 'Atrio-ventricular septum is made of thick/thin ____ tissue.',
            answer: 'Thick fibrous.',
          },
        ],
      },
    ],
  },
  BRAIN_ATLAS_CONFIG,
  LUNGS_ATLAS_CONFIG,
  KIDNEY_ATLAS_CONFIG,
  HUMAN_CELL_ATLAS_CONFIG,
  PLANT_CELL_ATLAS_CONFIG,
  DIGESTIVE_ATLAS_CONFIG,
  STOMACH_ATLAS_CONFIG,
  LIVER_ATLAS_CONFIG,
  PANCREAS_ATLAS_CONFIG,
  TOOTH_ATLAS_CONFIG,
  EAR_ATLAS_CONFIG,
  SKIN_ATLAS_CONFIG,
  BLOOD_CELLS_ATLAS_CONFIG,
  CHLOROPLAST_ATLAS_CONFIG,
  CELL_MEMBRANE_ATLAS_CONFIG,
  BACTERIA_ATLAS_CONFIG,
  PROKARYOTIC_CELL_ATLAS_CONFIG,
  VIRUS_ATLAS_CONFIG,
  RIBCAGE_ATLAS_CONFIG,
  SKULL_ATLAS_CONFIG,
  HUMAN_SKELETON_ATLAS_CONFIG,
  HUMAN_SPINE_ATLAS_CONFIG,
  HUMAN_MUSCLES_ATLAS_CONFIG,
  HAND_SKELETON_ATLAS_CONFIG,
  FOOT_SKELETON_ATLAS_CONFIG,
  BUTTERFLY_ATLAS_CONFIG,
  SHARK_ATLAS_CONFIG,
  JELLYFISH_ATLAS_CONFIG,
  OCTOPUS_ATLAS_CONFIG,
]

export function getBioOrgan(id: string): BioOrganConfig | undefined {
  return BIO_ORGANS.find((o) => o.id === id)
}
