import type { Cents } from './money'

export type Bucket = 'needs' | 'future' | 'wants'

/** Target split as whole percentages; always adds up to 100. */
export interface Split {
  needs: number
  future: number
  wants: number
}

export const PRESETS: Record<string, Split> = {
  '50/30/20': { needs: 50, future: 30, wants: 20 },
  '60/30/10': { needs: 60, future: 30, wants: 10 },
  '70/20/10': { needs: 70, future: 20, wants: 10 },
}

export const DEFAULT_SPLIT: Split = PRESETS['60/30/10']

/** Where money left over at the end of the month goes. */
export type LeftoverRule = 'wants' | 'savings'

/** A recurring line item set up once and pre-filled each month (rent, a subscription). Bills are needs; subscriptions are wants. */
export interface RecurringItem {
  id: string
  name: string
  kind: 'bill' | 'subscription'
  amount: Cents
  /** If true the amount changes month to month and is asked about each check-in. */
  varies: boolean
}

/** One spend logged during the month: "$50, Gas, from Needs". */
export interface Spend {
  id: string
  amount: Cents
  label: string
  bucket: Bucket
  /** The day it happened, "2026-12-13". */
  day: string
  /** Set when this spend is a bill being paid: the set-aside bill it came from. */
  billId?: string
}

/** Money moved from one bucket's target to another's, to cover going over. */
export interface Cover {
  id: string
  from: Bucket
  to: Bucket
  amount: Cents
}

/**
 * How a month's spending is recorded. "logs": spends are logged as they happen
 * (since checkpoint 16). "items": the older way, typed in as line items at
 * the end of the month. Months closed before logs keep their line items.
 */
export type Tracking = 'logs' | 'items'

/** One amount per bucket: needs, savings (saving and investing), wants. */
export type Amounts = Record<Bucket, Cents>

/**
 * Everything for one month. The loop: at the start, income and split make the
 * plan (a dollar target per bucket); at the end, the line items say what really
 * happened; closing picks where any leftover goes.
 */
export interface MonthEntry {
  /** "2026-11" */
  month: string
  income: Cents
  /** This month's split. Starts as the default from settings, and can be changed for one month. */
  split: Split
  /** When the start-of-month plan was made. Null until then. */
  plannedAt: string | null
  /** Where money left over goes when the month closes. */
  leftoverTo: LeftoverRule
  /* The line items, entered at the end of the month. They add up into the
     actual bucket totals (see actualFromItems). Bills are needs; subscriptions are wants (see wantBills). */
  /** Amount per recurring item id for this month. */
  bills: Record<string, Cents>
  /** The full credit card payoff (groceries, gas, takeout...). */
  creditCard: Cents
  /** The part of the card bill that was wants. Moves from needs to wants. */
  creditCardWants: Cents
  /** Wants paid some other way than the card, like cash or debit. */
  otherWants: Cents
  savings: Cents
  investments: Cents
  closedAt: string | null
  /** Spends logged during the month. */
  spends: Spend[]
  /** Moves between bucket targets, made when a bucket went over. */
  covers: Cover[]
  tracking: Tracking
  /** Bills whose real amount was entered this month, so they're no longer an estimate. */
  confirmedBills?: string[]
  /**
   * Recurring items that count as Wants this month: the subscriptions (since
   * checkpoint 25). Everything else in `bills` is Needs. Kept per month, so
   * months closed when subscriptions were needs still add up the same way.
   */
  wantBills?: string[]
  /** One optional line written when closing the month: "What felt good this month?" */
  reflection?: string
  /**
   * A rough check-in, for a month closed without logging: a best guess per
   * bucket instead of real numbers. The month then counts as being on its targets.
   */
  rough?: RoughCheckIn
}

/** A best guess about one bucket: under its target, about right, or over. (For savings, "under" reads "Less".) */
export type RoughAnswer = 'under' | 'about' | 'over'
export type RoughCheckIn = Record<Bucket, RoughAnswer>

/** Which bucket one of this month's bills counts in. */
export function billBucket(entry: Pick<MonthEntry, 'wantBills'>, id: string): Bucket {
  return entry.wantBills?.includes(id) ? 'wants' : 'needs'
}

/** The ids of the recurring items that count as Wants: the subscriptions. */
export function wantIds(recurring: RecurringItem[]): string[] {
  return recurring.filter((r) => r.kind === 'subscription').map((r) => r.id)
}

/**
 * What actually happened, per bucket, added up from the line items: bills and
 * the card are needs (minus the card's wants), savings and investments are
 * savings, and the card's wants plus other wants are wants. Logged spends add
 * to their own bucket. (A month uses one way or the other, so nothing counts twice.)
 */
export function actualFromItems(
  entry: Pick<MonthEntry, 'bills' | 'creditCard' | 'creditCardWants' | 'otherWants' | 'savings' | 'investments'> &
    Partial<Pick<MonthEntry, 'spends' | 'wantBills'>>,
): Amounts {
  // A bill that was logged as paid counts once, as its logged spend.
  const paid = new Set((entry.spends ?? []).map((s) => s.billId))
  const bills: Amounts = { needs: 0, future: 0, wants: 0 }
  for (const [id, c] of Object.entries(entry.bills)) if (!paid.has(id)) bills[billBucket(entry, id)] += c
  const cardWants = Math.min(entry.creditCardWants, entry.creditCard)
  const logged = spentByBucket(entry.spends ?? [])
  return {
    needs: bills.needs + entry.creditCard - cardWants + logged.needs,
    future: entry.savings + entry.investments + logged.future,
    wants: bills.wants + cardWants + entry.otherWants + logged.wants,
  }
}

/** Logged spends added up per bucket. */
export function spentByBucket(spends: Spend[]): Amounts {
  const total: Amounts = { needs: 0, future: 0, wants: 0 }
  for (const s of spends) total[s.bucket] += s.amount
  return total
}

export function isValidSplit(split: Split): boolean {
  const parts = [split.needs, split.future, split.wants]
  return parts.every((p) => Number.isInteger(p) && p >= 0) && parts.reduce((a, b) => a + b, 0) === 100
}
