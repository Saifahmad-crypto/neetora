export interface BohrTransition {
  nInitial: number
  nFinal: number
  eInitialEv: number
  eFinalEv: number
  deltaEEv: number
  wavelengthNm: number
  seriesName: 'Lyman' | 'Balmer' | 'Paschen' | 'Brackett' | 'Pfund' | 'No emission'
  region: 'UV' | 'Visible' | 'IR' | '—'
  photonColor: string
}

export function bohrEnergyEv(n: number): number {
  return -13.6 / (n * n)
}

export function computeBohrTransition(nInitial: number, nFinal: number): BohrTransition {
  const eInitialEv = bohrEnergyEv(nInitial)
  const eFinalEv = bohrEnergyEv(nFinal)
  const deltaEEv = eInitialEv - eFinalEv

  if (deltaEEv <= 0) {
    return {
      nInitial,
      nFinal,
      eInitialEv,
      eFinalEv,
      deltaEEv: 0,
      wavelengthNm: 0,
      seriesName: 'No emission',
      region: '—',
      photonColor: '#7C8A83',
    }
  }

  const wavelengthNm = 1240 / deltaEEv
  let seriesName: BohrTransition['seriesName'] = 'Pfund'
  let region: BohrTransition['region'] = 'IR'
  let photonColor = '#C0665A'

  if (nFinal === 1) {
    seriesName = 'Lyman'
    region = 'UV'
    photonColor = '#8C78B2'
  } else if (nFinal === 2) {
    seriesName = 'Balmer'
    region = 'Visible'
    if (wavelengthNm > 620) photonColor = '#C8524A' // H-alpha red
    else if (wavelengthNm > 475) photonColor = '#4E9A9A' // H-beta cyan
    else if (wavelengthNm > 425) photonColor = '#5273B0' // H-gamma blue-violet
    else photonColor = '#7C5BA6' // H-delta violet
  } else if (nFinal === 3) {
    seriesName = 'Paschen'
    region = 'IR'
    photonColor = '#C87858'
  } else if (nFinal === 4) {
    seriesName = 'Brackett'
    region = 'IR'
    photonColor = '#B87C5C'
  }

  return {
    nInitial,
    nFinal,
    eInitialEv,
    eFinalEv,
    deltaEEv,
    wavelengthNm,
    seriesName,
    region,
    photonColor,
  }
}

export const BOHR_MODEL_NOTE =
  'Note: This is a simplified Bohr model of hydrogen (Eₙ = −13.6 / n² eV) to visualise quantised transitions. Real atoms are described by quantum-mechanical orbitals, not fixed planetary paths.'
