import type { LeftoverRule, MonthEntry } from './budget'
import { formatCents } from './money'
import { monthName } from './month'
import { checkMonth, type BucketCheck, type MonthCheck } from './plan'

export interface ClosingNote {
  headline: string
  detail: string
}

/**
 * The words on the "month closed" screen. Plain, calm and specific:
 * no red flags, no scolding, and always one honest number.
 */
export function closingNote(check: MonthCheck, leftoverTo: LeftoverRule): ClosingNote {
  const headline =
    check.hits === 3
      ? 'You hit all three targets.'
      : check.hits === 0
        ? "This month didn't go to plan, and that's okay."
        : `You hit ${check.hits} of 3 targets.`

  const { leftover } = check
  const detail =
    leftover < 0
      ? `You spent and saved ${formatCents(-leftover)} more than you took home. It's recorded honestly, and next month starts fresh.`
      : leftover === 0
        ? 'Every dollar had a job, and nothing was left over.'
        : leftoverTo === 'wants'
          ? `${formatCents(leftover)} left over is yours to enjoy.`
          : `${formatCents(leftover)} left over went to savings.${coversFuture(check) ? ' That covers what savings was short.' : ''}`

  return { headline, detail }
}

/** True when savings missed its target, but the leftover sent to savings makes up the gap. */
function coversFuture(check: MonthCheck): boolean {
  const future = check.buckets.find((b) => b.bucket === 'future')
  return !!future && !future.hit && check.leftover >= -future.difference
}

/**
 * A few words on how one bucket did against its target. Needs and wants are
 * limits (under is good); savings is a goal (over is good).
 */
export function bucketStatus(b: BucketCheck): string {
  const amount = formatCents(Math.abs(b.difference))
  if (b.difference === 0) return 'Right on target'
  if (b.bucket === 'future') return b.hit ? `${amount} above target` : `${amount} short of target`
  return b.hit ? `${amount} under target` : `${amount} over target`
}

/**
 * "You saved $60 more than November." Any saving counts, so this celebrates
 * putting away more than the month before (leftover sent to savings included).
 * Undefined when there's no month before, or it wasn't more.
 */
export function savingsWin(entry: MonthEntry, previous: MonthEntry | undefined): string | undefined {
  // Only real numbers on both sides: a rough check-in is a guess.
  if (!previous || entry.rough || previous.rough) return undefined
  const more = checkMonth(entry).final.future - checkMonth(previous).final.future
  if (more < 100) return undefined
  return `You saved ${formatCents(more)} more than ${monthName(previous.month)}.`
}

/** "3 of 3 targets hit." */
export function hitsLine(check: MonthCheck): string {
  return `${check.hits} of 3 targets hit.`
}
