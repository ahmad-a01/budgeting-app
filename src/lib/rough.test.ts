import { describe, expect, it } from 'vitest'
import type { MonthEntry } from './budget'
import { savingsWin } from './closing'
import { chartPoints } from './history'
import { planFields } from './fixtures.test-helpers'
import { checkMonth } from './plan'
import { needsRoughCheckIn, roughHit, roughLabel, roughSummary } from './rough'

const month: MonthEntry = {
  month: '2026-12',
  ...planFields,
  tracking: 'logs',
  split: { needs: 50, future: 30, wants: 20 },
  income: 420_000,
  bills: { rent: 150_000 },
  creditCard: 0,
  creditCardWants: 0,
  savings: 0,
  investments: 0,
  closedAt: null,
}

describe('rough check-in', () => {
  it('is asked for only when nothing but bills was logged', () => {
    expect(needsRoughCheckIn(month)).toBe(true)
    const billOnly = { ...month, spends: [{ id: 'a', bucket: 'needs' as const, amount: 150_000, label: 'Rent', billId: 'rent', day: '2026-12-02' }] }
    expect(needsRoughCheckIn(billOnly)).toBe(true)
    const logged = { ...month, spends: [{ id: 'b', bucket: 'wants' as const, amount: 2_000, label: 'Coffee', day: '2026-12-02' }] }
    expect(needsRoughCheckIn(logged)).toBe(false)
    expect(needsRoughCheckIn({ ...month, tracking: 'items' })).toBe(false)
  })

  it('reads Less / More for savings', () => {
    expect(roughLabel('needs', 'under')).toBe('Under')
    expect(roughLabel('future', 'under')).toBe('Less')
    expect(roughLabel('future', 'over')).toBe('More')
    expect(roughLabel('wants', 'about')).toBe('About right')
  })

  it('counts hits from the guesses', () => {
    expect(roughHit('wants', 'over')).toBe(false)
    expect(roughHit('needs', 'under')).toBe(true)
    expect(roughHit('future', 'under')).toBe(false)
    expect(roughHit('future', 'over')).toBe(true)
  })

  it('puts a rough month on its targets', () => {
    const rough = { ...month, rough: { needs: 'about', future: 'over', wants: 'over' } as const, closedAt: 'x' }
    const check = checkMonth(rough)
    expect(check.hits).toBe(2)
    expect(check.leftover).toBe(0)
    expect(check.final).toEqual({ needs: 210_000, future: 126_000, wants: 84_000 })
    expect(chartPoints([rough])[0]).toMatchObject({ needs: 50, future: 30, wants: 20 })
    expect(roughSummary(rough.rough)).toBe('Needs about right, savings more, wants over.')
  })

  it('never compares savings with a guess', () => {
    const real = { ...month, month: '2026-11', savings: 10_000, closedAt: 'x' }
    const rough = { ...month, rough: { needs: 'about', future: 'about', wants: 'about' } as const, closedAt: 'x' }
    expect(savingsWin(rough, real)).toBeUndefined()
    expect(savingsWin({ ...real, month: '2027-01' }, rough)).toBeUndefined()
  })
})
