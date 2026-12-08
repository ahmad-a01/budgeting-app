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

/** A recurring line item set up once and pre-filled each month (rent, a subscription). */
export interface RecurringItem {
  id: string
  name: string
  kind: 'bill' | 'subscription'
  amount: Cents
  /** If true the amount changes month to month and is asked about each check-in. */
  varies: boolean
}

/** One amount per bucket: needs, future you (savings and investing), wants. */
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
     actual bucket totals (see actualFromItems). Subscriptions and bills are always needs. */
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
}

export interface MonthSummary {
  income: Cents
  needs: Cents
  future: Cents
  wants: Cents
  /** Income not accounted for by any entry. Negative means the month ran short. */
  leftover: Cents
  /** Actual share of income per bucket, after the leftover rule is applied. */
  percent: Split
}

export function summarize(entry: MonthEntry, rule: LeftoverRule): MonthSummary {
  const billsTotal = Object.values(entry.bills).reduce((sum, c) => sum + c, 0)
  const cardWants = Math.min(entry.creditCardWants, entry.creditCard)
  const needs = billsTotal + entry.creditCard - cardWants
  const savedAndInvested = entry.savings + entry.investments
  const placedWants = cardWants + entry.otherWants
  const leftover = entry.income - needs - savedAndInvested - placedWants

  const spare = Math.max(leftover, 0)
  const future = savedAndInvested + (rule === 'savings' ? spare : 0)
  const wants = placedWants + (rule === 'wants' ? spare : 0)

  const pct = (c: Cents) => (entry.income > 0 ? Math.round((c / entry.income) * 100) : 0)
  return {
    income: entry.income,
    needs,
    future,
    wants,
    leftover,
    percent: { needs: pct(needs), future: pct(future), wants: pct(wants) },
  }
}

/**
 * What actually happened, per bucket, added up from the line items: bills and
 * the card are needs (minus the card's wants), savings and investments are
 * future you, and the card's wants plus other wants are wants.
 */
export function actualFromItems(
  entry: Pick<MonthEntry, 'bills' | 'creditCard' | 'creditCardWants' | 'otherWants' | 'savings' | 'investments'>,
): Amounts {
  const billsTotal = Object.values(entry.bills).reduce((sum, c) => sum + c, 0)
  const cardWants = Math.min(entry.creditCardWants, entry.creditCard)
  return {
    needs: billsTotal + entry.creditCard - cardWants,
    future: entry.savings + entry.investments,
    wants: cardWants + entry.otherWants,
  }
}

export function isValidSplit(split: Split): boolean {
  const parts = [split.needs, split.future, split.wants]
  return parts.every((p) => Number.isInteger(p) && p >= 0) && parts.reduce((a, b) => a + b, 0) === 100
}
