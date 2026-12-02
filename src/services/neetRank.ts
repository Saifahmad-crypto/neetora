export interface NeetRankEstimate {
  rankBand: string
  percentile: string
  seatOutlook: string
  tone: 'emerald' | 'teal' | 'amber' | 'rose'
}

export function estimateNeetRank(scoreOutOf720: number): NeetRankEstimate {
  const s = Math.max(-180, Math.min(720, Math.round(scoreOutOf720)))
  if (s >= 700) {
    return {
      rankBand: 'AIR 1 – 2,000',
      percentile: '99.9%+',
      seatOutlook: 'AIIMS Delhi / Top Central & State Govt MBBS',
      tone: 'emerald',
    }
  }
  if (s >= 660) {
    return {
      rankBand: 'AIR 2,000 – 18,000',
      percentile: '99.2%+',
      seatOutlook: 'Strong AIQ & State Quota Govt MBBS',
      tone: 'emerald',
    }
  }
  if (s >= 620) {
    return {
      rankBand: 'AIR 18,000 – 48,000',
      percentile: '97.8%+',
      seatOutlook: 'Competitive State Govt MBBS / Semi-Govt',
      tone: 'teal',
    }
  }
  if (s >= 560) {
    return {
      rankBand: 'AIR 48,000 – 1,10,000',
      percentile: '95.0%+',
      seatOutlook: 'Borderline State Govt / BDS / AYUSH / Private',
      tone: 'amber',
    }
  }
  if (s >= 450) {
    return {
      rankBand: 'AIR 1,10,000 – 2,80,000',
      percentile: '87%+',
      seatOutlook: 'Push +80–120 marks via Mistake Bank & NCERT revision',
      tone: 'amber',
    }
  }
  return {
    rankBand: 'AIR 2,80,000+',
    percentile: 'Building Base',
    seatOutlook: 'Focus on Biology 340+ NCERT mastery first',
    tone: 'rose',
  }
}
