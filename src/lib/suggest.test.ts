import { describe, expect, it } from 'vitest'
import { isValidSplit } from './budget'
import { suggestSplit } from './suggest'

describe('suggestSplit', () => {
  it('matches the example: $2,000 of needs on $3,500 is 60/30/10', () => {
    expect(suggestSplit(350_000, 200_000)?.split).toEqual({ needs: 60, future: 30, wants: 10 })
  })

  it('never goes below 50% needs, and gives the classic 50/30/20 when needs are low', () => {
    expect(suggestSplit(350_000, 100_000)?.split).toEqual({ needs: 50, future: 30, wants: 20 })
  })

  it('rounds needs up to the next 5%', () => {
    expect(suggestSplit(100_000, 51_000)?.split).toEqual({ needs: 55, future: 30, wants: 15 })
    expect(suggestSplit(100_000, 66_000)?.split).toEqual({ needs: 70, future: 20, wants: 10 })
  })

  it('keeps something for future you when needs are high', () => {
    expect(suggestSplit(100_000, 88_000)?.split).toEqual({ needs: 90, future: 5, wants: 5 })
  })

  it('always suggests a valid split', () => {
    for (let needs = 0; needs <= 120_000; needs += 1_700) {
      const s = suggestSplit(100_000, needs)!
      expect(isValidSplit(s.split)).toBe(true)
    }
  })

  it('explains itself in plain words', () => {
    expect(suggestSplit(350_000, 200_000)?.reason).toBe(
      'Your needs take about 57% of your income. Rounding up to 60% gives a small cushion, and leaves 30% for future you and 10% for wants.',
    )
  })

  it('handles needs above income gently, and no income at all', () => {
    expect(suggestSplit(100_000, 120_000)?.reason).toContain('more than your take-home pay')
    expect(suggestSplit(0, 50_000)).toBeNull()
  })
})
