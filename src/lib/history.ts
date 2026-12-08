import type { MonthEntry } from './budget'
import { percentOf } from './money'
import { checkMonth } from './plan'

/** Closed months, newest first. */
export function closedMonths(months: Record<string, MonthEntry>): MonthEntry[] {
  return Object.values(months)
    .filter((m) => m.closedAt)
    .sort((a, b) => b.month.localeCompare(a.month))
}

export interface ChartPoint {
  month: string
  needs: number
  future: number
  wants: number
}

/**
 * The chart's points: up to the last `count` closed months, oldest first.
 * Each is the share of income that ended up in each bucket, leftover included.
 */
export function chartPoints(closedNewestFirst: MonthEntry[], count = 6): ChartPoint[] {
  return closedNewestFirst
    .slice(0, count)
    .reverse()
    .map((m) => {
      const { final } = checkMonth(m)
      return {
        month: m.month,
        needs: percentOf(final.needs, m.income),
        future: percentOf(final.future, m.income),
        wants: percentOf(final.wants, m.income),
      }
    })
}

/** How many of the most recent closed months in a row hit all three targets. */
export function targetStreak(closedNewestFirst: MonthEntry[]): number {
  let streak = 0
  for (const m of closedNewestFirst) {
    if (checkMonth(m).hits === 3) streak++
    else break
  }
  return streak
}

/** One friendly line for the top of the history screen. */
export function historyLine(closedNewestFirst: MonthEntry[]): string {
  const n = closedNewestFirst.length
  const streak = targetStreak(closedNewestFirst)
  if (n === 0) return 'No months closed yet. Each one shows up here once you close it.'
  if (streak >= 2) return `You've hit all three targets ${streak} months in a row.`
  if (n === 1) return 'Your first month is in the books.'
  return `${n} months closed so far.`
}
