import { SplitBar } from '../components/SplitBar'
import { Card, PrimaryButton, Screen, StepHeader, TextButton } from '../components/ui'
import { summarize, type LeftoverRule, type MonthEntry, type RecurringItem, type Split } from '../lib/budget'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'

export type CheckInStep = 'income' | 'bills' | 'card' | 'savings'

interface Props {
  entry: MonthEntry
  recurring: RecurringItem[]
  plan: Split
  leftoverRule: LeftoverRule
  onEdit: (step: CheckInStep) => void
  onBack: () => void
  onClose: () => void
  /** True when looking back at a month that's already closed. */
  alreadyClosed?: boolean
}

function Line({ name, amount }: { name: string; amount: number }) {
  return (
    <div className="tabular flex justify-between pr-8 pl-5 text-sm leading-[26px] text-ink-soft">
      <span>{name}</span>
      <span>{formatCents(amount)}</span>
    </div>
  )
}

function Head({
  color,
  name,
  total,
  pct,
  plan,
  onEdit,
}: {
  color: string
  name: string
  total: number
  pct: number
  plan: number
  onEdit: () => void
}) {
  return (
    <div className="flex items-center gap-2 pt-3 pb-1">
      <span className={`size-2.5 rounded-sm ${color}`} />
      <b className="flex-1">{name}</b>
      <span className="text-[13px] text-ink-soft">
        {pct}% · plan {plan}%
      </span>
      <b className="tabular min-w-14 text-right font-serif text-[17px]">{formatCents(total)}</b>
      <button type="button" aria-label={`Edit ${name}`} onClick={onEdit} className="-mr-2 flex size-11 items-center justify-center text-ink-soft">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20h4L19 9l-4-4L4 16z" />
        </svg>
      </button>
    </div>
  )
}

export function Review({ entry, recurring, plan, leftoverRule, onEdit, onBack, onClose, alreadyClosed = false }: Props) {
  const s = summarize(entry, leftoverRule)
  const month = monthName(entry.month)
  const cardWants = Math.min(entry.creditCardWants, entry.creditCard)
  const subs = recurring.filter((r) => r.kind === 'subscription')
  const subsTotal = subs.reduce((sum, r) => sum + (entry.bills[r.id] ?? 0), 0)
  const leftoverLabel = leftoverRule === 'wants' ? 'Left over, yours to spend' : 'Left over, to savings'

  return (
    <Screen>
      <StepHeader title={alreadyClosed ? 'Closed month' : `${month} check-in`} step={4} total={4} onBack={onBack} />
      <h1 className="font-serif text-[28px] leading-[1.15] font-medium">{alreadyClosed ? monthName(entry.month, true) : `${month} at a glance`}</h1>
      <div className="flex flex-col gap-2">
        <SplitBar split={s.percent} height={14} />
        <div className="flex justify-between text-sm">
          <span>Income</span>
          <span className="flex items-center gap-1">
            <b className="tabular">{formatCents(entry.income)}</b>
            <TextButton aria-label="Edit income" className="px-2" onClick={() => onEdit('income')}>
              Edit
            </TextButton>
          </span>
        </div>
      </div>

      <Card className="flex flex-col px-[18px] pt-1 pb-3">
        <Head color="bg-needs" name="Needs" total={s.needs} pct={s.percent.needs} plan={plan.needs} onEdit={() => onEdit('bills')} />
        {recurring
          .filter((r) => r.kind === 'bill')
          .map((r) => (
            <Line key={r.id} name={r.name} amount={entry.bills[r.id] ?? 0} />
          ))}
        {subs.length > 0 && <Line name={`Subscriptions (${subs.length})`} amount={subsTotal} />}
        <Line name="Credit card, needs part" amount={entry.creditCard - cardWants} />

        <div className="mt-1.5 h-px bg-line" />
        <Head color="bg-future" name="Future you" total={s.future} pct={s.percent.future} plan={plan.future} onEdit={() => onEdit('savings')} />
        <Line name="Savings" amount={entry.savings} />
        <Line name="Stocks and investments" amount={entry.investments} />
        {leftoverRule === 'savings' && s.leftover > 0 && <Line name={leftoverLabel} amount={s.leftover} />}

        <div className="mt-1.5 h-px bg-line" />
        <Head color="bg-wants" name="Wants" total={s.wants} pct={s.percent.wants} plan={plan.wants} onEdit={() => onEdit('card')} />
        <Line name="Credit card, fun part" amount={cardWants} />
        {leftoverRule === 'wants' && s.leftover > 0 && <Line name={leftoverLabel} amount={s.leftover} />}
      </Card>

      {s.leftover < 0 && (
        <p className="leading-normal">
          These add up to <b>{formatCents(-s.leftover)} more</b> than your income. If that's right, close the month as it is. Tally records it honestly.
        </p>
      )}

      <div className="flex-1" />
      {alreadyClosed && <p className="text-center text-sm text-ink-soft">Changes save as you make them.</p>}
      <PrimaryButton onClick={onClose}>{alreadyClosed ? 'Done' : `Close ${month}`}</PrimaryButton>
    </Screen>
  )
}
