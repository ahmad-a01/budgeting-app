import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import type { MonthEntry } from './budget'
import { checkInMonth, draftMonth, monthKey, monthName, previousMonthKey, withCurrentBills } from './month'
import { emptyData } from './storage'

const october: MonthEntry = {
  month: '2026-10',
  ...planFields,
  income: 425_000,
  bills: { rent: 120_000, power: 8_800 },
  creditCard: 70_000,
  creditCardWants: 10_000,
  savings: 80_000,
  investments: 47_500,
  closedAt: '2026-11-01T12:00:00.000Z',
}

function setup() {
  return {
    ...emptyData(),
    recurring: [
      { id: 'rent', name: 'Rent', kind: 'bill' as const, amount: 120_000, varies: false },
      { id: 'power', name: 'Electricity', kind: 'bill' as const, amount: 9_000, varies: true },
      { id: 'gym', name: 'Gym', kind: 'subscription' as const, amount: 3_000, varies: false },
    ],
  }
}

describe('month keys', () => {
  it('formats and steps back across a year', () => {
    expect(monthKey(new Date(2026, 11, 6))).toBe('2026-12')
    expect(previousMonthKey('2027-01')).toBe('2026-12')
    expect(monthName('2026-11')).toBe('November')
    expect(monthName('2026-11', true)).toBe('November 2026')
  })
})

describe('checkInMonth', () => {
  it('is last month until last month is closed', () => {
    const data = setup()
    expect(checkInMonth(data, new Date(2026, 11, 6))).toBe('2026-11')
    data.months['2026-11'] = { ...october, month: '2026-11', closedAt: '2026-12-01T00:00:00.000Z' }
    expect(checkInMonth(data, new Date(2026, 11, 31))).toBe('2026-12')
  })
})

describe('draftMonth', () => {
  it('pre-fills from setup when there is no history', () => {
    const d = draftMonth(setup(), '2026-11')
    expect(d.bills).toEqual({ rent: 120_000, power: 9_000, gym: 3_000 })
    expect(d.income).toBe(0)
  })

  it('carries over income, savings and varying bills from the last closed month', () => {
    const data = { ...setup(), months: { '2026-10': october } }
    const d = draftMonth(data, '2026-11')
    expect(d.income).toBe(425_000)
    expect(d.savings).toBe(80_000)
    expect(d.investments).toBe(47_500)
    expect(d.bills.power).toBe(8_800)
    expect(d.bills.rent).toBe(120_000)
    expect(d.creditCard).toBe(0)
  })

  it('returns an existing draft unchanged', () => {
    const draft = { ...october, month: '2026-11', closedAt: null, income: 1 }
    const data = { ...setup(), months: { '2026-11': draft } }
    expect(draftMonth(data, '2026-11')).toBe(draft)
  })
})

describe('withCurrentBills', () => {
  it('adds new bills and drops removed ones, keeping amounts already entered', () => {
    const draft = draftMonth(setup(), '2026-11')
    const edited = { ...draft, bills: { ...draft.bills, rent: 125_000, oldBill: 500 } }
    const recurring = [...setup().recurring, { id: 'phone', name: 'Phone', kind: 'subscription' as const, amount: 4_500, varies: false }]
    expect(withCurrentBills(edited, recurring).bills).toEqual({ rent: 125_000, power: 9_000, gym: 3_000, phone: 4_500 })
  })
})
