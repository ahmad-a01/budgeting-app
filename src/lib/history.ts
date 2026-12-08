import { summarize, type LeftoverRule, type MonthEntry, type Split } from './budget'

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

/** The chart's points: up to the last `count` closed months, oldest first. */
export function chartPoints(closedNewestFirst: MonthEntry[], rule: LeftoverRule, count = 6): ChartPoint[] {
  return closedNewestFirst
    .slice(0, count)
    .reverse()
    .map((m) => ({ month: m.month, ...summarize(m, rule).percent }))
}

/** How many of the most recent closed months in a row met the plan for future you. */
export function futureStreak(closedNewestFirst: MonthEntry[], plan: Split, rule: LeftoverRule): number {
  let streak = 0
  for (const m of closedNewestFirst) {
    if (summarize(m, rule).percent.future >= plan.future) streak++
    else break
  }
  return streak
}

/** One friendly line for the top of the history screen. */
export function historyLine(closedNewestFirst: MonthEntry[], plan: Split, rule: LeftoverRule): string {
  const n = closedNewestFirst.length
  const streak = futureStreak(closedNewestFirst, plan, rule)
  if (streak >= 2) return `Future you has been on plan ${streak} months in a row.`
  if (n === 0) return 'No months closed yet. Each one shows up here once you close it.'
  if (n === 1) return 'Your first month is in the books.'
  return `${n} months closed so far.`
}
