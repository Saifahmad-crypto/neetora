import type { LabStyle } from '../../components/lab/labTheme'

export interface BioAtlasPalette {
  style: LabStyle
  label: string
  bg: string
  fogColor: string
  uiSurface: string
  uiBorder: string
  uiText: string
  uiMuted: string
  accent: string
  leaderColor: string
  backboneA: string
  backboneB: string
  phosphate: string
  sugar: string
  baseA: string
  baseT: string
  baseG: string
  baseC: string
  hbond: string
  enzyme: string
  polymerase: string
  primer: string
  ligase: string
  rna: string
  intron: string
  cap: string
  peptide: string
  ribosome: string
  isDarkField: boolean
}

/**
 * Dedicated organic palette for Biology 3D Lab (Digital Anatomy Atlas).
 * Distinct from Chemistry/Physics instrument themes:
 *  - Realistic: soft translucent tissue over calm warm sage/slate
 *  - Cartoon: friendly illustrated textbook colours
 *  - Neon: authentic fluorescence microscope darkfield (DAPI, GFP, mCherry, YFP)
 */
export function getBioAtlasPalette(style: LabStyle, isDark: boolean): BioAtlasPalette {
  if (style === 'cartoon') {
    return {
      style,
      label: 'Illustrated',
      bg: isDark ? '#1A2421' : '#F6F4EE',
      fogColor: isDark ? '#1A2421' : '#F6F4EE',
      uiSurface: isDark ? 'rgba(26, 36, 33, 0.88)' : 'rgba(255, 253, 248, 0.90)',
      uiBorder: isDark ? 'rgba(130, 165, 150, 0.28)' : 'rgba(42, 62, 54, 0.14)',
      uiText: isDark ? '#F3F6F4' : '#1E2A26',
      uiMuted: isDark ? '#A5B8B0' : '#586A63',
      accent: '#1F9E84',
      leaderColor: isDark ? 'rgba(235, 245, 240, 0.65)' : 'rgba(30, 42, 38, 0.50)',
      backboneA: '#4C899A',
      backboneB: '#7BA59E',
      phosphate: '#E3A84B',
      sugar: '#F4EDE0',
      baseA: '#2BB396',
      baseT: '#E88B5A',
      baseG: '#5889C4',
      baseC: '#D66B6B',
      hbond: '#C5D8D2',
      enzyme: '#DE9254',
      polymerase: '#5A8AC2',
      primer: '#E3B04B',
      ligase: '#CE6268',
      rna: '#2BB396',
      intron: '#D66B6B',
      cap: '#E3B04B',
      peptide: '#DE776A',
      ribosome: '#8FA8A0',
      isDarkField: isDark,
    }
  }

  if (style === 'neon') {
    // Fluorescence microscope look (darkfield + DAPI, GFP, mCherry, YFP fluorophores)
    return {
      style,
      label: 'Fluorescence',
      bg: '#050911',
      fogColor: '#050911',
      uiSurface: 'rgba(8, 15, 28, 0.84)',
      uiBorder: 'rgba(92, 168, 224, 0.26)',
      uiText: '#EDF5FC',
      uiMuted: '#8FAAC4',
      accent: '#2CE6B8',
      leaderColor: 'rgba(130, 210, 245, 0.62)',
      backboneA: '#3B82F6', // DAPI blue
      backboneB: '#1DA6B8',
      phosphate: '#FACC48', // YFP gold
      sugar: '#7DB9E8',
      baseA: '#2CE6B8', // GFP teal-green
      baseT: '#FF8A4C',
      baseG: '#4DA3FF', // DAPI/CFP blue
      baseC: '#FF5D7A', // mCherry coral
      hbond: '#7CE8D8',
      enzyme: '#FFB347',
      polymerase: '#4DA3FF',
      primer: '#FACC48',
      ligase: '#FF5D7A',
      rna: '#2CE6B8',
      intron: '#FF5D7A',
      cap: '#FACC48',
      peptide: '#FF708A',
      ribosome: '#5B7FA6',
      isDarkField: true,
    }
  }

  // Realistic — soft translucent tissue, calm organic botanical/anatomical tone
  return {
    style: 'realistic',
    label: 'Tissue',
    bg: isDark ? '#111917' : '#EFF2EC',
    fogColor: isDark ? '#111917' : '#EFF2EC',
    uiSurface: isDark ? 'rgba(17, 25, 23, 0.86)' : 'rgba(250, 251, 247, 0.88)',
    uiBorder: isDark ? 'rgba(170, 195, 182, 0.18)' : 'rgba(30, 46, 39, 0.11)',
    uiText: isDark ? '#EFF4F0' : '#1B2622',
    uiMuted: isDark ? '#98ACA2' : '#566860',
    accent: isDark ? '#32B89B' : '#1A8570',
    leaderColor: isDark ? 'rgba(218, 234, 226, 0.52)' : 'rgba(27, 38, 34, 0.42)',
    backboneA: isDark ? '#5C8D89' : '#4E7C78',
    backboneB: isDark ? '#7FA096' : '#76958C',
    phosphate: isDark ? '#D9AA66' : '#C9964D',
    sugar: isDark ? '#DCE4DD' : '#F3F0E6',
    baseA: isDark ? '#35B395' : '#268C75',
    baseT: isDark ? '#D48A62' : '#C4754B',
    baseG: isDark ? '#5E88B8' : '#4B74A3',
    baseC: isDark ? '#C47470' : '#B5625E',
    hbond: isDark ? '#A5C2B8' : '#8BA69D',
    enzyme: isDark ? '#D29263' : '#C27E4D',
    polymerase: isDark ? '#648FB8' : '#4E78A1',
    primer: isDark ? '#D9B266' : '#C79B46',
    ligase: isDark ? '#C4716D' : '#B35D59',
    rna: isDark ? '#35B395' : '#268C75',
    intron: isDark ? '#C47470' : '#B5625E',
    cap: isDark ? '#D9B266' : '#C79B46',
    peptide: isDark ? '#CC7C74' : '#B8665E',
    ribosome: isDark ? '#7A928B' : '#8CA19A',
    isDarkField: isDark,
  }
}
