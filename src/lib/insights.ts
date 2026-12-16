import type { MonthEntry, RecurringItem } from './budget'
import { formatCents, type Cents } from './money'
import { monthName } from './month'
import { checkMonth } from './plan'

/** The biggest needs line of a month: a bill, a subscription or the card. */
function biggestLine(entry: MonthEntry, recurring: RecurringItem[]): [string, Cents] {
  const lines: [string, Cents][] = [
    ...recurring.map((r): [string, Cents] => [r.name, entry.bills[r.id] ?? 0]),
    ['Credit card', entry.creditCard - Math.min(entry.creditCardWants, entry.creditCard)],
  ]
  return lines.sort((a, b) => b[1] - a[1])[0]
}

/**
 * One short, useful sentence about a closed month. Rules are checked in order
 * and the first that applies wins, so the dashboard never shows a wall of tips.
 */
export function insightFor(entry: MonthEntry, previous: MonthEntry | undefined, recurring: RecurringItem[]): string {
  if (entry.rough) return "A rough check-in still counts. You kept your targets in mind, and that's the point."
  const check = checkMonth(entry)
  const missed = (bucket: 'needs' | 'future' | 'wants') => check.buckets.find((b) => b.bucket === bucket && !b.hit)
  const month = monthName(entry.month)

  // 1. A short month: name the biggest line, plainly.
  if (check.leftover < 0) {
    const [name, amount] = biggestLine(entry, recurring)
    return `${month} ran ${formatCents(-check.leftover)} short. The biggest line was ${name} at ${formatCents(amount)}.`
  }

  // 2. Savings came up short: one practical idea.
  const future = missed('future')
  if (future) {
    return `Savings came in ${formatCents(-future.difference)} short of target. Moving savings right after payday makes it easier to hit.`
  }

  // 3. Needs went over: name what drove it.
  const needs = missed('needs')
  if (needs) {
    const [name, amount] = biggestLine(entry, recurring)
    return `Needs went ${formatCents(needs.difference)} over target. The biggest line was ${name} at ${formatCents(amount)}.`
  }

  // 4. Wants went over: calm, and forward-looking.
  const wants = missed('wants')
  if (wants) {
    return `Wants went ${formatCents(wants.difference)} over target. A quick look at Home mid-month helps keep track.`
  }

  // 5. Everything hit. Compare needs with the month before, if it moved.
  if (previous) {
    const diff = check.buckets[0].actual - checkMonth(previous).buckets[0].actual
    if (Math.abs(diff) >= 1000) {
      return `All three targets hit. Needs were ${formatCents(Math.abs(diff))} ${diff < 0 ? 'lower' : 'higher'} than ${monthName(previous.month)}.`
    }
  }
  return 'All three targets hit. Nice and steady.'
}
