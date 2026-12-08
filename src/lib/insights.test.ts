import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import type { MonthEntry, RecurringItem } from './budget'
import { insightFor } from './insights'

const recurring: RecurringItem[] = [{ id: 'rent', name: 'Rent', kind: 'bill', amount: 120_000, varies: false }]

const november: MonthEntry = {
  month: '2026-11',
  ...planFields,
  income: 425_000,
  bills: { rent: 120_000, other: 24_400 },
  creditCard: 86_000,
  creditCardWants: 14_000,
  savings: 80_000,
  investments: 50_000,
  closedAt: '2026-12-01T00:00:00.000Z',
}

describe('insightFor', () => {
  it('says so when every target was hit', () => {
    expect(insightFor(november, undefined, recurring)).toBe('All three targets hit. Nice and steady.')
  })

  it('names the biggest line in a short month', () => {
    expect(insightFor({ ...november, income: 300_000 }, undefined, recurring)).toBe(
      'November ran $604 short. The biggest line was Rent at $1,200.',
    )
  })

  it('offers one idea when future you came up short', () => {
    expect(insightFor({ ...november, savings: 50_000 }, undefined, recurring)).toBe(
      'Future you came in $275 short of target. Moving savings right after payday makes it easier to hit.',
    )
  })

  it('names what drove needs over target', () => {
    expect(insightFor({ ...november, creditCard: 130_000 }, undefined, recurring)).toBe(
      'Needs went $54 over target. The biggest line was Rent at $1,200.',
    )
  })

  it('notes wants over target calmly', () => {
    expect(insightFor({ ...november, otherWants: 30_000 }, undefined, recurring)).toBe(
      'Wants went $15 over target. A quick look at Home mid-month helps keep track.',
    )
  })

  it('compares needs with the previous month when everything was hit', () => {
    const previous = { ...november, month: '2026-10', bills: { rent: 120_000, other: 34_400 } }
    expect(insightFor(november, previous, recurring)).toBe('All three targets hit. Needs were $100 lower than October.')
  })
})
