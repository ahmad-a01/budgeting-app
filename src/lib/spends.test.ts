import { describe, expect, it } from 'vitest'
import type { MonthEntry } from './budget'
import { checkMonth } from './plan'
import { addCover, addSpend, billForSpend, bucketForLabel, coverOptions, coverTotals, recommendBucket, isPaid, leftFor, payBill, quickLabels, removeSpend, reservedBills, setBill, updateSpend } from './spends'
import { CURRENT_VERSION, emptyData, migrate } from './storage'

/** Ahmad's example: $5,000 at 50/30/20, rent $1,500, internet $50, electricity estimated at $90. */
function december(): MonthEntry {
  return {
    month: '2026-12',
    income: 500_000,
    split: { needs: 50, future: 30, wants: 20 },
    plannedAt: '2026-12-01T00:00:00.000Z',
    leftoverTo: 'savings',
    bills: { rent: 150_000, internet: 5_000, power: 9_000 },
    creditCard: 0,
    creditCardWants: 0,
    otherWants: 0,
    savings: 0,
    investments: 0,
    closedAt: null,
    spends: [],
    covers: [],
    tracking: 'logs',
  }
}

describe("what's left in each bucket", () => {
  it('takes bills out of Needs up front', () => {
    const left = leftFor(december())
    expect(left.needs).toMatchObject({ target: 250_000, reserved: 164_000, spent: 0, left: 86_000 })
    expect(left.future.left).toBe(150_000)
    expect(left.wants.left).toBe(100_000)
  })

  it('takes each logged spend off its own bucket', () => {
    let m = addSpend(december(), { amount: 5_000, label: 'Gas', bucket: 'needs', day: '2026-12-13' })
    m = addSpend(m, { amount: 1_500, label: 'Takeout', bucket: 'wants', day: '2026-12-13' })
    m = addSpend(m, { amount: 30_000, label: 'Savings account', bucket: 'future', day: '2026-12-01' })
    const left = leftFor(m)
    expect(left.needs.left).toBe(81_000)
    expect(left.wants.left).toBe(98_500)
    expect(left.future.left).toBe(120_000)
  })

  it('lets a spend be changed or deleted', () => {
    let m = addSpend(december(), { amount: 5_000, label: 'Gas', bucket: 'needs', day: '2026-12-13' })
    const gas = m.spends[0]
    m = updateSpend(m, { ...gas, amount: 4_500 })
    expect(leftFor(m).needs.left).toBe(81_500)
    m = updateSpend(m, { ...gas, amount: 4_500, bucket: 'wants' })
    expect(leftFor(m).needs.left).toBe(86_000)
    expect(leftFor(m).wants.left).toBe(95_500)
    m = removeSpend(m, gas.id)
    expect(m.spends).toEqual([])
  })

  it('updates Needs when an estimated bill arrives', () => {
    expect(leftFor(setBill(december(), 'power', 8_200)).needs.left).toBe(86_800)
  })

  it('shows going over as a negative amount, and a cover moves target between buckets', () => {
    let m = addSpend(december(), { amount: 102_000, label: 'Concert', bucket: 'wants', day: '2026-12-20' })
    expect(leftFor(m).wants.left).toBe(-2_000)
    expect(coverOptions(m, 'wants')).toEqual([
      { bucket: 'needs', spare: 86_000, enough: true },
      { bucket: 'future', spare: 150_000, enough: true },
    ])
    m = addCover(m, 'needs', 'wants', 2_000)
    const left = leftFor(m)
    expect(left.wants.left).toBe(0)
    expect(left.needs.left).toBe(84_000)
    expect(left.needs.target + left.future.target + left.wants.target).toBe(500_000)
  })

  it('adds repeated covers up to one total per bucket', () => {
    let m = addCover(december(), 'future', 'wants', 3_400)
    m = addCover(m, 'needs', 'wants', 2_000)
    m = addCover(m, 'future', 'wants', 1_400)
    m = addCover(m, 'future', 'wants', 1_300)
    expect(coverTotals(m, 'wants')).toEqual([
      { bucket: 'needs', direction: 'in', amount: 2_000 },
      { bucket: 'future', direction: 'in', amount: 6_100 },
    ])
    expect(coverTotals(m, 'future')).toEqual([{ bucket: 'wants', direction: 'out', amount: 6_100 }])
    expect(coverTotals(december(), 'wants')).toEqual([])
  })
})

describe('closing a month from its logs', () => {
  it('adds bills and logged spends into each bucket', () => {
    let m = addSpend(december(), { amount: 76_000, label: 'Groceries', bucket: 'needs', day: '2026-12-20' })
    m = addSpend(m, { amount: 150_000, label: 'Savings', bucket: 'future', day: '2026-12-01' })
    m = addSpend(m, { amount: 96_000, label: 'Fun', bucket: 'wants', day: '2026-12-20' })
    m = setBill(m, 'power', 8_200)
    const check = checkMonth(m)
    expect(check.buckets.map((b) => b.actual)).toEqual([239_200, 150_000, 96_000])
    expect(check.hits).toBe(3)
    expect(check.leftover).toBe(14_800)
  })

  it('judges a covered bucket against its new target', () => {
    let m = addSpend(december(), { amount: 102_000, label: 'Concert', bucket: 'wants', day: '2026-12-20' })
    m = addCover(m, 'needs', 'wants', 2_000)
    const wants = checkMonth(m).buckets[2]
    expect(wants).toMatchObject({ target: 102_000, actual: 102_000, hit: true })
  })
})

describe('labels', () => {
  it('remembers which bucket a label went in', () => {
    const data = emptyData()
    data.months['2026-12'] = addSpend(december(), { amount: 900, label: 'Gym', bucket: 'wants', day: '2026-12-02' })
    expect(bucketForLabel(data, 'gym')).toBe('wants')
    expect(bucketForLabel(data, 'Gas')).toBe('needs')
    expect(bucketForLabel(data, 'Something new')).toBeUndefined()
  })

  it('offers your most used labels first, then starters', () => {
    const data = emptyData()
    let m = addSpend(december(), { amount: 900, label: 'Gym', bucket: 'wants', day: '2026-12-02' })
    m = addSpend(m, { amount: 900, label: 'gym', bucket: 'wants', day: '2026-12-09' })
    data.months['2026-12'] = m
    expect(quickLabels(data)).toEqual(['gym', 'Groceries', 'Gas', 'Takeout'])
  })

  it('offers only labels for the bucket you are in', () => {
    const data = emptyData()
    data.months['2026-12'] = addSpend(december(), { amount: 900, label: 'Gym', bucket: 'wants', day: '2026-12-02' })
    expect(quickLabels(data, 4, 'needs')).toEqual(['Groceries', 'Gas'])
    expect(quickLabels(data, 4, 'wants')).toEqual(['Gym', 'Takeout', 'Coffee'])
    expect(quickLabels(data, 4, 'future')).toEqual(['Emergency fund', 'Investing'])
  })
})

describe('recommendBucket', () => {
  it('recommends a bucket for anything typed', () => {
    const data = emptyData()
    expect(recommendBucket(data, 'Walgreens')).toBe('needs')
    expect(recommendBucket(data, 'new sneakers')).toBe('wants')
    expect(recommendBucket(data, 'put some in my HYSA')).toBe('future')
    // Nothing known, no history: Wants, one tap to change.
    expect(recommendBucket(data, 'Zorblax')).toBe('wants')
    expect(recommendBucket(data, '')).toBeUndefined()
  })

  it('lets your own history win', () => {
    const data = emptyData()
    let m = addSpend(december(), { amount: 900, label: 'Coffee beans', bucket: 'needs', day: '2026-12-02' })
    m = addSpend(m, { amount: 900, label: 'Zorblax', bucket: 'needs', day: '2026-12-03' })
    data.months['2026-12'] = m
    expect(recommendBucket(data, 'coffee beans')).toBe('needs')
    expect(recommendBucket(data, 'Zorblax refill')).toBe('needs')
    // Unknown text leans to where you log most.
    expect(recommendBucket(data, 'Qwop')).toBe('needs')
  })
})

describe('upgrading saved data to version 3', () => {
  it('switches an untouched open month to logs and keeps closed months as line items', () => {
    const { spends: _s, covers: _c, tracking: _t, ...open } = december()
    const v2 = {
      version: 2,
      settings: { split: { needs: 50, future: 30, wants: 20 }, leftoverRule: 'savings', setupDone: true },
      recurring: [],
      lastBackupAt: null,
      months: {
        '2026-11': { ...open, month: '2026-11', savings: 80_000, creditCard: 50_000, closedAt: '2026-12-01T00:00:00.000Z' },
        '2026-12': { ...open, savings: 80_000, investments: 20_000 },
      },
    }
    const data = migrate(v2)
    expect(data.version).toBe(CURRENT_VERSION)
    expect(data.months['2026-11']).toMatchObject({ tracking: 'items', savings: 80_000, spends: [] })
    expect(data.months['2026-12']).toMatchObject({ tracking: 'logs', savings: 0, investments: 0, covers: [] })
  })
})

describe('logging a set-aside bill as paid', () => {
  const rent = { id: 'rent', name: 'Rent', kind: 'bill' as const, amount: 150_000, varies: false }
  const power = { id: 'power', name: 'Electricity', kind: 'bill' as const, amount: 9_000, varies: true }

  it('turns the reservation into a spend, so what is left stays the same', () => {
    const m = payBill(december(), rent, 150_000, '2026-12-01')
    expect(isPaid(m, 'rent')).toBe(true)
    expect(leftFor(m).needs).toMatchObject({ reserved: 14_000, spent: 150_000, left: 86_000 })
    expect(m.spends[0]).toMatchObject({ label: 'Rent', bucket: 'needs', billId: 'rent' })
  })

  it('counts a paid bill once when the month closes', () => {
    const m = payBill(december(), rent, 150_000, '2026-12-01')
    expect(checkMonth(m).buckets[0].actual).toBe(164_000)
  })

  it('uses the real amount of an estimate and stops calling it one', () => {
    const m = payBill(december(), power, 8_400, '2026-12-14')
    expect(leftFor(m).needs.left).toBe(86_600)
    expect(m.confirmedBills).toContain('power')
  })

  it('goes back to set aside when the spend is removed', () => {
    const m = payBill(december(), rent, 150_000, '2026-12-01')
    expect(reservedBills(removeSpend(m, m.spends[0].id)).needs).toBe(164_000)
  })

  it('finds the bill a Needs spend is paying by its name, once', () => {
    const m = december()
    expect(billForSpend(m, [rent, power], { label: ' rent ', bucket: 'needs' })).toBe(rent)
    expect(billForSpend(m, [rent, power], { label: 'Rent', bucket: 'wants' })).toBeUndefined()
    expect(billForSpend(payBill(m, rent, 150_000, '2026-12-01'), [rent], { label: 'Rent', bucket: 'needs' })).toBeUndefined()
  })
})

describe('subscriptions count as Wants', () => {
  const spotify = { id: 'spotify', name: 'Spotify', kind: 'subscription' as const, amount: 1_200, varies: false }
  const withSpotify = (): MonthEntry => ({ ...december(), bills: { ...december().bills, spotify: 1_200 }, wantBills: ['spotify'] })

  it('sets a subscription aside in Wants, not Needs', () => {
    const left = leftFor(withSpotify())
    expect(left.needs.reserved).toBe(164_000)
    expect(left.wants).toMatchObject({ reserved: 1_200, left: 98_800 })
  })

  it('logs a paid subscription as a Wants spend, counted once at month end', () => {
    const m = payBill(withSpotify(), spotify, 1_200, '2026-12-05')
    expect(m.spends[0]).toMatchObject({ bucket: 'wants', billId: 'spotify' })
    expect(leftFor(m).wants).toMatchObject({ reserved: 0, spent: 1_200, left: 98_800 })
    expect(checkMonth(m).buckets.find((b) => b.bucket === 'wants')!.actual).toBe(1_200)
  })

  it('matches a subscription logged the long way only in Wants', () => {
    expect(billForSpend(withSpotify(), [spotify], { label: 'Spotify', bucket: 'wants' })).toBe(spotify)
    expect(billForSpend(withSpotify(), [spotify], { label: 'Spotify', bucket: 'needs' })).toBeUndefined()
  })
})

describe('upgrading saved data to version 5', () => {
  it('moves subscriptions to Wants in open months only', () => {
    const recurring = [
      { id: 'rent', name: 'Rent', kind: 'bill', amount: 150_000, varies: false },
      { id: 'spotify', name: 'Spotify', kind: 'subscription', amount: 1_200, varies: false },
    ]
    const paid = { id: 's1', amount: 1_200, label: 'Spotify', bucket: 'needs', day: '2026-12-05', billId: 'spotify' }
    const open = { ...december(), bills: { rent: 150_000, spotify: 1_200 }, spends: [paid] }
    const closed = { ...december(), month: '2026-11', bills: { rent: 150_000, spotify: 1_200 }, closedAt: '2026-12-01T00:00:00.000Z' }
    const data = migrate({ ...emptyData(), version: 4, recurring, months: { '2026-12': open, '2026-11': closed } })
    expect(data.version).toBe(CURRENT_VERSION)
    expect(data.months['2026-12'].wantBills).toEqual(['spotify'])
    expect(data.months['2026-12'].spends[0].bucket).toBe('wants')
    expect(data.months['2026-11'].wantBills).toBeUndefined()
    expect(checkMonth(data.months['2026-11']).buckets[0].actual).toBe(151_200)
  })
})
