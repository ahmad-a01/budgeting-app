import type { MonthEntry, RecurringItem } from './budget'
import type { TallyData } from './storage'

/** "2026-11" for November 2026. */
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function previousMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number)
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`
}

/** "November" or "November 2026". */
export function monthName(key: string, withYear = false): string {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en-US', withYear ? { month: 'long', year: 'numeric' } : { month: 'long' })
}

/**
 * Which month to check in. You close a month after it ends, so by default
 * it's last month. If last month is already closed, it's this month (for
 * people who like to close on the last day).
 */
export function checkInMonth(data: TallyData, today: Date): string {
  const current = monthKey(today)
  const previous = previousMonthKey(current)
  return data.months[previous]?.closedAt ? current : previous
}

/** The most recent closed month before `key`, if any. */
export function lastClosedBefore(data: TallyData, key: string): MonthEntry | undefined {
  return Object.values(data.months)
    .filter((m) => m.closedAt && m.month < key)
    .sort((a, b) => b.month.localeCompare(a.month))[0]
}

/**
 * Start a month's entry, pre-filled so most months only need confirming:
 * bills from setup (or last month's amount for ones that vary), and income,
 * savings and investments from last month. The card total starts empty,
 * because it's different every month.
 */
export function draftMonth(data: TallyData, key: string): MonthEntry {
  const existing = data.months[key]
  if (existing) return existing
  const last = lastClosedBefore(data, key)
  const bills: Record<string, number> = {}
  data.recurring.forEach((item: RecurringItem) => {
    bills[item.id] = item.varies ? (last?.bills[item.id] ?? item.amount) : item.amount
  })
  return {
    month: key,
    income: last?.income ?? 0,
    split: { ...data.settings.split },
    plannedAt: null,
    actual: { needs: 0, future: 0, wants: 0 },
    leftoverTo: data.settings.leftoverRule,
    bills,
    creditCard: 0,
    creditCardWants: 0,
    savings: last?.savings ?? 0,
    investments: last?.investments ?? 0,
    closedAt: null,
  }
}

/**
 * Keep an open draft in step with setup: add bills created since the draft
 * started (at their usual amount) and drop bills that were removed.
 */
export function withCurrentBills(entry: MonthEntry, recurring: RecurringItem[]): MonthEntry {
  const bills: Record<string, number> = {}
  recurring.forEach((item) => {
    bills[item.id] = entry.bills[item.id] ?? item.amount
  })
  return { ...entry, bills }
}
