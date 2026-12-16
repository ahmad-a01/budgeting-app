import { actualFromItems, type Amounts, type Bucket, type LeftoverRule, type MonthEntry, type Split } from './budget'
import type { Cents } from './money'
import { roughHit } from './rough'

export type { Amounts }

export const BUCKETS: Bucket[] = ['needs', 'future', 'wants']

export const NO_AMOUNTS: Amounts = { needs: 0, future: 0, wants: 0 }

/**
 * The start-of-month plan: income split into a dollar target per bucket.
 *
 * Each share is rounded down to whole cents, and any cents left over by the
 * rounding go to the buckets that lost the most, so the three targets always
 * add up to exactly the income. ($1,000.01 at 60/30/10 can't split evenly.)
 */
export function targetsFor(income: Cents, split: Split): Amounts {
  const exact = BUCKETS.map((b) => (income * split[b]) / 100)
  const floors = exact.map(Math.floor)
  let spare = income - floors.reduce((a, b) => a + b, 0)
  const byRemainder = BUCKETS.map((_, i) => i).sort((a, b) => exact[b] - floors[b] - (exact[a] - floors[a]))
  for (const i of byRemainder) {
    if (spare <= 0) break
    floors[i] += 1
    spare -= 1
  }
  return { needs: floors[0], future: floors[1], wants: floors[2] }
}

/**
 * A month's targets after any covers: covering $20 of Wants from Needs moves
 * $20 of Needs' target to Wants. The total stays the same.
 */
export function monthTargets(entry: Pick<MonthEntry, 'income' | 'split'> & Partial<Pick<MonthEntry, 'covers'>>): Amounts {
  const targets = targetsFor(entry.income, entry.split)
  for (const c of entry.covers ?? []) {
    targets[c.from] -= c.amount
    targets[c.to] += c.amount
  }
  return targets
}

/**
 * Hit or missed. Needs and wants are spending limits, so coming in at or under
 * the target is a hit. Savings is a goal to reach, so at or over is a hit.
 */
export function isHit(bucket: Bucket, target: Cents, actual: Cents): boolean {
  return bucket === 'future' ? actual >= target : actual <= target
}

export interface BucketCheck {
  bucket: Bucket
  target: Cents
  actual: Cents
  /** actual minus target: positive means more than planned. */
  difference: Cents
  hit: boolean
}

export interface MonthCheck {
  buckets: BucketCheck[]
  hits: number
  /** Income not spent or saved. Negative means more went out than came in. */
  leftover: Cents
  /** Where each dollar ended up once the leftover goes where the person chose. */
  final: Amounts
}

/** End of month: compare what actually happened with the plan. */
export function checkMonth(entry: MonthEntry): MonthCheck {
  const targets = monthTargets(entry)
  // A rough check-in has no real numbers: the month counts as on its targets,
  // and each bucket's hit comes from the best guess.
  if (entry.rough) {
    const rough = entry.rough
    const buckets = BUCKETS.map((bucket): BucketCheck => {
      const target = targets[bucket]
      return { bucket, target, actual: target, difference: 0, hit: roughHit(bucket, rough[bucket]) }
    })
    return { buckets, hits: buckets.filter((b) => b.hit).length, leftover: 0, final: targets }
  }
  const actuals = actualFromItems(entry)
  const buckets = BUCKETS.map((bucket): BucketCheck => {
    const target = targets[bucket]
    const actual = actuals[bucket]
    return { bucket, target, actual, difference: actual - target, hit: isHit(bucket, target, actual) }
  })
  const spent = BUCKETS.reduce((sum, b) => sum + actuals[b], 0)
  const leftover = entry.income - spent
  return {
    buckets,
    hits: buckets.filter((b) => b.hit).length,
    leftover,
    final: withLeftover(actuals, leftover, entry.leftoverTo),
  }
}

/** Add any money left over to savings or wants. A shortfall isn't added anywhere. */
export function withLeftover(actual: Amounts, leftover: Cents, to: LeftoverRule): Amounts {
  const spare = Math.max(leftover, 0)
  return {
    ...actual,
    future: actual.future + (to === 'savings' ? spare : 0),
    wants: actual.wants + (to === 'wants' ? spare : 0),
  }
}
