import type { LeftoverRule, MonthSummary, Split } from './budget'
import { formatCents } from './money'

export interface ClosingNote {
  headline: string
  detail: string
}

/**
 * The words on the "month closed" screen. Plain, calm and specific:
 * no red flags, no scolding, and always one honest number.
 */
export function closingNote(s: MonthSummary, plan: Split, rule: LeftoverRule, month: string): ClosingNote {
  const headline =
    s.leftover < 0
      ? `${month} ran ${formatCents(-s.leftover)} short.`
      : s.leftover === 0
        ? `${month} came out even.`
        : rule === 'wants'
          ? `${formatCents(s.leftover)} is yours to spend.`
          : `${formatCents(s.leftover)} extra went to savings.`

  const future = formatCents(s.future)
  const detail =
    s.leftover < 0
      ? `That happens. It's recorded honestly, and next month starts fresh. You still put ${future} toward future you.`
      : s.percent.future >= plan.future
        ? `You paid future you ${future}, ${s.percent.future}% of income. That's on plan.`
        : `You paid future you ${future}, ${s.percent.future}% of income. Your plan is ${plan.future}%.`

  return { headline, detail }
}
