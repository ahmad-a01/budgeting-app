import { describe, expect, it } from 'vitest'
import { actualFromItems, type MonthEntry } from './budget'
import { planFields } from './fixtures.test-helpers'
import { checkMonth, isHit, targetsFor, withLeftover } from './plan'
import { CURRENT_VERSION, migrate } from './storage'

describe('targetsFor', () => {
  it('splits income into a dollar target per bucket', () => {
    expect(targetsFor(500_000, { needs: 60, future: 30, wants: 10 })).toEqual({
      needs: 300_000,
      future: 150_000,
      wants: 50_000,
    })
  })

  it('always adds up to exactly the income, even when cents do not divide evenly', () => {
    const t = targetsFor(100_001, { needs: 60, future: 30, wants: 10 })
    expect(t.needs + t.future + t.wants).toBe(100_001)
    const odd = targetsFor(100, { needs: 34, future: 33, wants: 33 })
    expect(odd.needs + odd.future + odd.wants).toBe(100)
  })

  it('gives zero targets for zero income', () => {
    expect(targetsFor(0, { needs: 60, future: 30, wants: 10 })).toEqual({ needs: 0, future: 0, wants: 0 })
  })
})

describe('isHit', () => {
  it('treats needs and wants as limits and savings as a goal', () => {
    expect(isHit('needs', 300_000, 300_000)).toBe(true)
    expect(isHit('needs', 300_000, 300_001)).toBe(false)
    expect(isHit('wants', 50_000, 20_000)).toBe(true)
    expect(isHit('future', 150_000, 149_999)).toBe(false)
    expect(isHit('future', 150_000, 160_000)).toBe(true)
  })
})

const december: MonthEntry = {
  month: '2026-12',
  ...planFields,
  income: 500_000,
  split: { needs: 60, future: 30, wants: 10 },
  bills: { rent: 200_000 },
  creditCard: 100_000,
  creditCardWants: 20_000,
  otherWants: 40_000,
  savings: 100_000,
  investments: 50_000,
  closedAt: null,
}

describe('actualFromItems', () => {
  it('adds the line items up into bucket totals', () => {
    expect(actualFromItems(december)).toEqual({ needs: 280_000, future: 150_000, wants: 60_000 })
  })
})

describe('checkMonth', () => {
  it('compares each bucket with its target', () => {
    const c = checkMonth(december)
    expect(c.buckets).toEqual([
      { bucket: 'needs', target: 300_000, actual: 280_000, difference: -20_000, hit: true },
      { bucket: 'future', target: 150_000, actual: 150_000, difference: 0, hit: true },
      { bucket: 'wants', target: 50_000, actual: 60_000, difference: 10_000, hit: false },
    ])
    expect(c.hits).toBe(2)
    expect(c.leftover).toBe(10_000)
  })

  it('sends the leftover where the person chose', () => {
    expect(checkMonth({ ...december, leftoverTo: 'savings' }).final.future).toBe(160_000)
    expect(checkMonth({ ...december, leftoverTo: 'wants' }).final.wants).toBe(70_000)
  })

  it('never adds a shortfall to a bucket', () => {
    const short = checkMonth({ ...december, income: 450_000 })
    expect(short.leftover).toBe(-40_000)
    expect(short.final).toEqual(actualFromItems(december))
    expect(withLeftover(actualFromItems(december), -1, 'savings')).toEqual(actualFromItems(december))
  })
})

describe('upgrading saved data from version 1', () => {
  it('gives saved months their own plan and keeps every line item', () => {
    const v1 = {
      version: 1,
      settings: { split: { needs: 50, future: 30, wants: 20 }, leftoverRule: 'savings', setupDone: true },
      recurring: [],
      lastBackupAt: null,
      months: {
        '2026-11': {
          month: '2026-11',
          income: 425_000,
          bills: { rent: 120_000, power: 9_000 },
          creditCard: 86_000,
          creditCardWants: 14_000,
          savings: 80_000,
          investments: 50_000,
          closedAt: '2026-12-01T00:00:00.000Z',
        },
      },
    }
    const data = migrate(v1)
    expect(data.version).toBe(CURRENT_VERSION)
    expect(data.months['2026-11'].tracking).toBe('items')
    const nov = data.months['2026-11']
    expect(nov.split).toEqual({ needs: 50, future: 30, wants: 20 })
    expect(nov.leftoverTo).toBe('savings')
    expect(nov.plannedAt).toBe('2026-12-01T00:00:00.000Z')
    expect(nov.otherWants).toBe(0)
    expect(nov.creditCard).toBe(86_000)
    expect(actualFromItems(nov)).toEqual({ needs: 120_000 + 9_000 + 86_000 - 14_000, future: 130_000, wants: 14_000 })
  })
})
