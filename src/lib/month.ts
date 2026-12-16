import { wantIds, type MonthEntry, type RecurringItem } from './budget'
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
 * Which month to close next, and whether it's due.
 *
 * The oldest month before this one that was started (planned, or with numbers
 * in it) but never closed. Months you never opened aren't chased. If there's
 * none, it's this month, which you can close early on its last day.
 */
export function monthToClose(data: TallyData, today: Date): { key: string; due: boolean } {
  const current = monthKey(today)
  const open = Object.values(data.months)
    .filter((m) => !m.closedAt && m.month < current && (m.plannedAt || m.income > 0))
    .sort((a, b) => a.month.localeCompare(b.month))[0]
  return open ? { key: open.month, due: true } : { key: current, due: false }
}

/** True once the start-of-month plan is set: income entered and confirmed. */
export function isPlanned(entry: MonthEntry | undefined): entry is MonthEntry {
  return !!entry?.plannedAt && entry.income > 0
}

/** The most recent closed month before `key`, if any. */
export function lastClosedBefore(data: TallyData, key: string): MonthEntry | undefined {
  return Object.values(data.months)
    .filter((m) => m.closedAt && m.month < key)
    .sort((a, b) => b.month.localeCompare(a.month))[0]
}

/**
 * Start a month's entry, pre-filled so most months only need confirming:
 * bills from setup (or last month's amount for ones that vary, as the
 * estimate), and income from last month. Spending is logged as it happens,
 * so everything else starts empty.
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
    leftoverTo: data.settings.leftoverRule,
    bills,
    creditCard: 0,
    creditCardWants: 0,
    otherWants: 0,
    savings: 0,
    investments: 0,
    closedAt: null,
    spends: [],
    covers: [],
    tracking: 'logs',
    wantBills: wantIds(data.recurring),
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
  return { ...entry, bills, wantBills: wantIds(recurring) }
}

/**
 * Keep an open month in step when the bills in setup change, so what's set
 * aside in Needs always matches what you entered. New bills are added,
 * removed ones dropped, and a bill whose usual amount changed follows it,
 * unless you already entered this month's real amount (then that stays).
 */
export function followBillChanges(entry: MonthEntry, before: RecurringItem[], after: RecurringItem[]): MonthEntry {
  const confirmed = new Set(entry.confirmedBills ?? [])
  const bills: Record<string, number> = {}
  after.forEach((item) => {
    const current = entry.bills[item.id]
    const old = before.find((b) => b.id === item.id)
    const changed = !old || old.amount !== item.amount
    bills[item.id] = current === undefined || (changed && !confirmed.has(item.id)) ? item.amount : current
  })
  return { ...entry, bills, wantBills: wantIds(after) }
}

/** Days left in the month, counting today. */
export function daysLeft(today: Date): number {
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  return last - today.getDate() + 1
}

/**
 * A calm daily pace: what's left, spread over the days left in the month
 * (today included), rounded down to whole dollars so it's never too generous.
 * Undefined when there's nothing to spread, the month isn't this one, or the
 * pace would be under a dollar.
 */
export function dailyPace(leftCents: number, key: string, today: Date): number | undefined {
  if (leftCents <= 0 || key !== monthKey(today)) return undefined
  const perDay = Math.floor(leftCents / daysLeft(today) / 100) * 100
  return perDay >= 100 ? perDay : undefined
}
