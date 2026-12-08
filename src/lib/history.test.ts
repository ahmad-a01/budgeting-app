import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import type { MonthEntry } from './budget'
import { chartPoints, closedMonths, historyLine, targetStreak } from './history'

const month = (key: string, savings: number, closed = true): MonthEntry => ({
  month: key,
  ...planFields,
  income: 100_000,
  bills: { rent: 50_000 },
  creditCard: 0,
  creditCardWants: 0,
  savings,
  investments: 0,
  closedAt: closed ? '2026-12-01T00:00:00.000Z' : null,
})

const months = {
  '2026-09': month('2026-09', 20_000),
  '2026-10': month('2026-10', 30_000),
  '2026-11': month('2026-11', 35_000),
  '2026-12': month('2026-12', 0, false),
}

describe('history', () => {
  it('lists only closed months, newest first', () => {
    expect(closedMonths(months).map((m) => m.month)).toEqual(['2026-11', '2026-10', '2026-09'])
  })

  it('builds chart points oldest first, with leftover in its bucket', () => {
    const points = chartPoints(closedMonths(months))
    expect(points.map((p) => p.month)).toEqual(['2026-09', '2026-10', '2026-11'])
    expect(points[0]).toEqual({ month: '2026-09', needs: 50, future: 20, wants: 30 })
  })

  it('counts the all-targets streak from the newest month back', () => {
    expect(targetStreak(closedMonths(months))).toBe(2)
    expect(historyLine(closedMonths(months))).toBe("You've hit all three targets 2 months in a row.")
  })

  it('has gentle lines for no months and the first month', () => {
    expect(historyLine([])).toBe('No months closed yet. Each one shows up here once you close it.')
    expect(historyLine([month('2026-11', 0)])).toBe('Your first month is in the books.')
  })
})
