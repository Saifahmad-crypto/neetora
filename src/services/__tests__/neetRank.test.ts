import { describe, expect, it } from 'vitest'
import { estimateNeetRank } from '../neetRank'

describe('estimateNeetRank', () => {
  it('returns top emerald band for scores >= 700', () => {
    const res = estimateNeetRank(715)
    expect(res.tone).toBe('emerald')
    expect(res.rankBand).toBe('AIR 1 – 2,000')
  })

  it('clamps out-of-range scores to [-180, 720]', () => {
    expect(estimateNeetRank(999).rankBand).toBe('AIR 1 – 2,000')
    expect(estimateNeetRank(-500).tone).toBe('rose')
  })

  it('returns expected bands across score thresholds', () => {
    expect(estimateNeetRank(660).rankBand).toBe('AIR 2,000 – 18,000')
    expect(estimateNeetRank(620).tone).toBe('teal')
    expect(estimateNeetRank(560).tone).toBe('amber')
    expect(estimateNeetRank(450).rankBand).toBe('AIR 1,10,000 – 2,80,000')
    expect(estimateNeetRank(300).tone).toBe('rose')
  })
})
