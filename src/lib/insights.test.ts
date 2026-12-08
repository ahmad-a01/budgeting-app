import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import { DEFAULT_SPLIT, type MonthEntry, type RecurringItem } from './budget'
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
  it('offers to move leftover to savings when needs come in under plan', () => {
    const i = insightFor(november, undefined, recurring, DEFAULT_SPLIT, 'wants')
    expect(i.text).toBe('Needs came in $386 under plan. Want to put some of your leftover toward savings?')
    expect(i.action).toEqual({ label: 'Move $380 to savings', moveToSavings: 38_000 })
  })

  it('names the biggest line in a short month', () => {
    const i = insightFor({ ...november, income: 300_000 }, undefined, recurring, DEFAULT_SPLIT, 'wants')
    expect(i.text).toBe('November ran $604 short. The biggest line was Rent at $1,200.')
    expect(i.action).toBeUndefined()
  })

  it('suggests closing a savings gap when the leftover goes to savings anyway but is too small', () => {
    const lean = { ...november, savings: 20_000, investments: 10_000, creditCardWants: 0, creditCard: 186_000 }
    const i = insightFor(lean, undefined, recurring, DEFAULT_SPLIT, 'savings')
    expect(i.text).toContain('your plan is 30%')
  })

  it('compares needs with the previous month', () => {
    const previous = { ...november, month: '2026-10', bills: { rent: 120_000, other: 34_400 } }
    const onPlan = { ...november, savings: 130_000, investments: 64_600 }
    const i = insightFor(onPlan, previous, recurring, DEFAULT_SPLIT, 'savings')
    expect(i.text).toBe('Needs were $100 lower than October.')
  })
})
