import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import { isValidSplit, PRESETS, summarize, type MonthEntry } from './budget'
import { formatCents, parseCents } from './money'
import { CURRENT_VERSION, emptyData, exportBackup, importBackup, migrate } from './storage'

// November from the wireframes: income $4,250.
const november: MonthEntry = {
  month: '2026-11',
  ...planFields,
  income: 425_000,
  bills: { rent: 120_000, electricity: 9_200, internet: 6_500, phone: 4_500, spotify: 1_199, gym: 3_001 },
  creditCard: 86_000,
  creditCardWants: 14_000,
  savings: 80_000,
  investments: 50_000,
  closedAt: null,
}

describe('summarize', () => {
  it('moves card wants from needs to wants and gives leftover to wants', () => {
    const s = summarize(november, 'wants')
    expect(s.needs).toBe(216_400)
    expect(s.future).toBe(130_000)
    expect(s.leftover).toBe(64_600)
    expect(s.wants).toBe(14_000 + 64_600)
    expect(s.needs + s.future + s.wants).toBe(s.income)
    expect(s.percent).toEqual({ needs: 51, future: 31, wants: 18 })
  })

  it('sends leftover to savings when the rule says so', () => {
    const s = summarize(november, 'savings')
    expect(s.future).toBe(130_000 + 64_600)
    expect(s.wants).toBe(14_000)
  })

  it('reports a short month as negative leftover without adding it anywhere', () => {
    const s = summarize({ ...november, income: 300_000 }, 'wants')
    expect(s.leftover).toBe(-60_400)
    expect(s.wants).toBe(14_000)
  })

  it('never counts more card wants than the card bill', () => {
    const s = summarize({ ...november, creditCardWants: 999_999 }, 'wants')
    expect(s.needs).toBe(216_400 - 72_000)
  })
})

describe('money', () => {
  it('parses typed amounts into cents', () => {
    expect(parseCents('1,200')).toBe(120_000)
    expect(parseCents('$11.99')).toBe(1_199)
    expect(parseCents('45.5')).toBe(4_550)
    expect(parseCents('')).toBe(0)
    expect(parseCents('12.345')).toBeNull()
    expect(parseCents('abc')).toBeNull()
  })

  it('formats cents as dollars', () => {
    expect(formatCents(64_600)).toBe('$646')
    expect(formatCents(1_199)).toBe('$11.99')
  })
})

describe('splits', () => {
  it('accepts presets and rejects splits that do not add to 100', () => {
    Object.values(PRESETS).forEach((p) => expect(isValidSplit(p)).toBe(true))
    expect(isValidSplit({ needs: 60, future: 30, wants: 20 })).toBe(false)
  })
})

describe('storage', () => {
  it('round-trips a backup', () => {
    const data = { ...emptyData(), months: { '2026-11': november } }
    expect(importBackup(exportBackup(data))).toEqual(data)
  })

  it('rejects files that are not Tally data or are from a newer version', () => {
    expect(() => migrate({ hello: 'world' })).toThrow()
    expect(() => migrate({ version: CURRENT_VERSION + 1 })).toThrow(/newer version/)
  })
})
