import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import type { MonthEntry } from './budget'
import { dailyPace, draftMonth, isPlanned, monthToClose, monthKey, monthName, previousMonthKey, followBillChanges, withCurrentBills } from './month'
import { emptyData, migrate } from './storage'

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

describe('monthToClose', () => {
  const today = new Date(2026, 11, 6)

  it('is this month, not yet due, for someone who just started', () => {
    expect(monthToClose(setup(), today)).toEqual({ key: '2026-12', due: false })
  })

  it('is an earlier month that was planned but never closed', () => {
    const data = setup()
    data.months['2026-11'] = { ...october, month: '2026-11', plannedAt: '2026-11-01T00:00:00.000Z', closedAt: null }
    expect(monthToClose(data, today)).toEqual({ key: '2026-11', due: true })
  })

  it('moves on once that month is closed', () => {
    const data = setup()
    data.months['2026-11'] = { ...october, month: '2026-11', closedAt: '2026-12-01T00:00:00.000Z' }
    expect(monthToClose(data, today)).toEqual({ key: '2026-12', due: false })
  })

  it('does not chase months that were never opened', () => {
    const data = setup()
    data.months['2026-10'] = { ...october, closedAt: null, income: 0, plannedAt: null }
    expect(monthToClose(data, today)).toEqual({ key: '2026-12', due: false })
  })
})

describe('isPlanned', () => {
  it('needs both a confirmed plan and some income', () => {
    expect(isPlanned(undefined)).toBe(false)
    expect(isPlanned({ ...october, plannedAt: null })).toBe(false)
    expect(isPlanned({ ...october, plannedAt: '2026-10-01T00:00:00.000Z' })).toBe(true)
    expect(isPlanned({ ...october, plannedAt: '2026-10-01T00:00:00.000Z', income: 0 })).toBe(false)
  })
})

describe('draftMonth', () => {
  it('pre-fills from setup when there is no history', () => {
    const d = draftMonth(setup(), '2026-11')
    expect(d.bills).toEqual({ rent: 120_000, power: 9_000, gym: 3_000 })
    expect(d.income).toBe(0)
  })

  it('carries over income and varying bills from the last closed month, and starts logs empty', () => {
    const data = { ...setup(), months: { '2026-10': october } }
    const d = draftMonth(data, '2026-11')
    expect(d.income).toBe(425_000)
    expect(d.savings).toBe(0)
    expect(d.tracking).toBe('logs')
    expect(d.spends).toEqual([])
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

describe('followBillChanges', () => {
  const before = setup().recurring
  const open = { ...draftMonth(setup(), '2026-12'), bills: { rent: 0, power: 9_000, gym: 3_000 }, confirmedBills: ['power'] }

  it('sets aside the new amount when a bill changes in setup', () => {
    const after = before.map((r) => (r.id === 'rent' ? { ...r, amount: 175_100 } : r))
    expect(followBillChanges(open, before, after).bills.rent).toBe(175_100)
  })

  it('keeps a real amount already entered this month', () => {
    const after = before.map((r) => (r.id === 'power' ? { ...r, amount: 8_400 } : r))
    expect(followBillChanges(open, before, after).bills.power).toBe(9_000)
  })

  it('adds new bills at their amount and drops removed ones', () => {
    const after = [...before.filter((r) => r.id !== 'gym'), { id: 'claude', name: 'Claude Pro', kind: 'subscription' as const, amount: 2_000, varies: false }]
    expect(followBillChanges(open, before, after).bills).toEqual({ rent: 0, power: 9_000, claude: 2_000 })
  })
})

describe('upgrading saved data to version 4', () => {
  it('fills in $0 bills of an open logged month from setup', () => {
    const data = setup()
    const month = { ...draftMonth(data, '2026-12'), bills: { rent: 0, power: 0, gym: 2_500 }, confirmedBills: ['power'] }
    const closed = { ...month, month: '2026-11', closedAt: '2026-12-01T00:00:00.000Z' }
    const upgraded = migrate({ ...data, version: 3, months: { '2026-12': month, '2026-11': closed } })
    expect(upgraded.months['2026-12'].bills).toEqual({ rent: 120_000, power: 0, gym: 2_500 })
    expect(upgraded.months['2026-11'].bills.rent).toBe(0)
  })
})

describe('dailyPace', () => {
  const dec16 = new Date(2026, 11, 16)
  it('spreads what is left over the days left, today included, in whole dollars', () => {
    // 16 days left in December from the 16th; $412 / 16 = $25.75 → $25
    expect(dailyPace(41200, '2026-12', dec16)).toBe(2500)
  })
  it('says nothing when there is nothing left, for other months, or under a dollar', () => {
    expect(dailyPace(0, '2026-12', dec16)).toBeUndefined()
    expect(dailyPace(-500, '2026-12', dec16)).toBeUndefined()
    expect(dailyPace(41200, '2026-11', dec16)).toBeUndefined()
    expect(dailyPace(1000, '2026-12', dec16)).toBeUndefined()
  })
  it('on the last day, the whole amount is for today', () => {
    expect(dailyPace(4250, '2026-12', new Date(2026, 11, 31))).toBe(4200)
  })
})
