import { summarize, type LeftoverRule, type MonthEntry, type RecurringItem, type Split } from './budget'
import { formatCents, type Cents } from './money'
import { monthName } from './month'

export interface Insight {
  text: string
  /** An optional one-tap action, like moving leftover into savings. */
  action?: { label: string; moveToSavings: Cents }
}

/** Round down to whole $10, so suggestions are easy round numbers. */
const roundDown10 = (c: Cents) => Math.floor(c / 1000) * 1000

/**
 * One short, useful sentence about a closed month. Rules are checked in order
 * and the first that applies wins, so the dashboard never shows a wall of tips.
 */
export function insightFor(
  entry: MonthEntry,
  previous: MonthEntry | undefined,
  recurring: RecurringItem[],
  plan: Split,
  rule: LeftoverRule,
): Insight {
  const s = summarize(entry, rule)
  const needsPlan = Math.round((entry.income * plan.needs) / 100)
  const futurePlan = Math.round((entry.income * plan.future) / 100)

  // 1. A short month: name the biggest line, plainly.
  if (s.leftover < 0) {
    const lines: [string, Cents][] = [
      ...recurring.map((r): [string, Cents] => [r.name, entry.bills[r.id] ?? 0]),
      ['Credit card', entry.creditCard],
    ]
    const [name, amount] = lines.sort((a, b) => b[1] - a[1])[0]
    return { text: `${monthName(entry.month)} ran ${formatCents(-s.leftover)} short. The biggest line was ${name} at ${formatCents(amount)}.` }
  }

  // 2. Needs came in under plan and leftover is going to wants: offer to save some.
  const under = needsPlan - s.needs
  const offer = roundDown10(Math.min(under, s.leftover))
  if (rule === 'wants' && under > 0 && offer >= 1000) {
    return {
      text: `Needs came in ${formatCents(under)} under plan. Want to put some of your leftover toward savings?`,
      action: { label: `Move ${formatCents(offer)} to savings`, moveToSavings: offer },
    }
  }

  // 3. Future you got less than planned: suggest a concrete amount.
  const gap = futurePlan - s.future
  if (gap >= 1000) {
    return {
      text: `Future you got ${s.percent.future}% this month, and your plan is ${plan.future}%. About ${formatCents(roundDown10(gap) || 1000)} more would close the gap.`,
    }
  }

  // 4. Compare needs with the month before.
  if (previous) {
    const before = summarize(previous, rule).needs
    const diff = s.needs - before
    if (Math.abs(diff) >= 1000) {
      return {
        text: `Needs were ${formatCents(Math.abs(diff))} ${diff < 0 ? 'lower' : 'higher'} than ${monthName(previous.month)}.`,
      }
    }
  }

  return { text: 'Everything landed close to plan. Nice and steady.' }
}
