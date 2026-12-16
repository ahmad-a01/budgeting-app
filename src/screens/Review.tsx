import { Card, PrimaryButton, Screen, StepHeader, TextButton } from '../components/ui'
import { billBucket, type Bucket, type LeftoverRule, type MonthEntry, type RecurringItem } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { bucketStatus } from '../lib/closing'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'
import { checkMonth, type BucketCheck } from '../lib/plan'

export type CheckInStep = 'income' | 'bills' | 'card' | 'savings'

interface Props {
  entry: MonthEntry
  recurring: RecurringItem[]
  onChange: (entry: MonthEntry) => void
  onEdit: (step: CheckInStep) => void
  onBack: () => void
  onClose: () => void
  /** True when looking back at a month that's already closed. */
  alreadyClosed?: boolean
}

function Line({ name, amount }: { name: string; amount: number }) {
  return (
    <div className="tabular flex justify-between pr-1 pl-5 text-sm leading-[26px] text-ink-soft">
      <span>{name}</span>
      <span>{formatCents(amount)}</span>
    </div>
  )
}

/** A small check or dash: hit or missed, said in words for screen readers too. */
function Mark({ hit }: { hit: boolean }) {
  return (
    <span
      className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${hit ? 'bg-future text-card' : 'border border-ink-soft text-ink-soft'}`}
    >
      <span aria-hidden="true">{hit ? '✓' : '–'}</span>
      <span className="sr-only">{hit ? 'Target hit' : 'Target missed'}</span>
    </span>
  )
}

function Head({ check, onEdit }: { check: BucketCheck; onEdit: () => void }) {
  const info = BUCKET_INFO.find((b) => b.key === check.bucket)!
  return (
    <div className="flex flex-col gap-0.5 pt-3 pb-1">
      <div className="flex items-center gap-2">
        <span className={`size-2.5 rounded-sm ${info.color}`} />
        <b className="flex-1">{info.name}</b>
        <b className="tabular font-serif text-[19px]">{formatCents(check.actual)}</b>
        <button type="button" aria-label={`Edit ${info.name}`} onClick={onEdit} className="-mr-2 flex size-11 items-center justify-center text-ink-soft">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 20h4L19 9l-4-4L4 16z" />
          </svg>
        </button>
      </div>
      <div className="-mt-2 flex items-center gap-2 pl-[18px] text-[13px]">
        <Mark hit={check.hit} />
        <span>
          {bucketStatus(check)} <span className="text-ink-soft">· target {formatCents(check.target)}</span>
        </span>
      </div>
    </div>
  )
}

export function Review({ entry, recurring, onChange, onEdit, onBack, onClose, alreadyClosed = false }: Props) {
  const check = checkMonth(entry)
  const month = monthName(entry.month)
  const cardWants = Math.min(entry.creditCardWants, entry.creditCard)
  const subs = recurring.filter((r) => r.kind === 'subscription')
  const subsTotal = subs.reduce((sum, r) => sum + (entry.bills[r.id] ?? 0), 0)
  // Since checkpoint 25 subscriptions are wants; months closed before keep them in needs.
  const subsAreWants = subs.some((r) => billBucket(entry, r.id) === 'wants')
  const by = (b: Bucket) => check.buckets.find((c) => c.bucket === b)!

  return (
    <Screen>
      <StepHeader title={alreadyClosed ? 'Closed month' : `Close ${month}`} step={4} total={4} onBack={onBack} />
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-[28px] leading-[1.15] font-medium">
          {alreadyClosed ? monthName(entry.month, true) : `How ${month} went`}
        </h1>
        <p className="text-ink-soft">
          {check.hits === 3 ? 'All three targets hit.' : `${check.hits} of 3 targets hit.`} Income{' '}
          <b className="tabular text-ink">{formatCents(entry.income)}</b>
          <TextButton aria-label="Edit income" className="px-2" onClick={() => onEdit('income')}>
            Edit
          </TextButton>
        </p>
      </div>

      <Card className="flex flex-col px-[18px] pt-1 pb-3">
        <Head check={by('needs')} onEdit={() => onEdit('bills')} />
        {recurring
          .filter((r) => r.kind === 'bill')
          .map((r) => (
            <Line key={r.id} name={r.name} amount={entry.bills[r.id] ?? 0} />
          ))}
        {subs.length > 0 && !subsAreWants && <Line name={`Subscriptions (${subs.length})`} amount={subsTotal} />}
        <Line name="Credit card, needs part" amount={entry.creditCard - cardWants} />

        <div className="mt-1.5 h-px bg-line" />
        <Head check={by('future')} onEdit={() => onEdit('savings')} />
        <Line name="Savings" amount={entry.savings} />
        <Line name="Stocks and investments" amount={entry.investments} />

        <div className="mt-1.5 h-px bg-line" />
        <Head check={by('wants')} onEdit={() => onEdit('card')} />
        {subs.length > 0 && subsAreWants && <Line name={`Subscriptions (${subs.length})`} amount={subsTotal} />}
        <Line name="Credit card, fun part" amount={cardWants} />
        <Line name="Other wants" amount={entry.otherWants} />
      </Card>

      {check.leftover > 0 && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <span className="leading-snug">
            <b className="tabular">{formatCents(check.leftover)} left over.</b> Where should it go?
          </span>
          <div className="flex gap-1 rounded-[14px] bg-line p-1" role="group" aria-label="Leftover goes to">
            {(
              [
                ['savings', 'Savings'],
                ['wants', 'Me (wants)'],
              ] as [LeftoverRule, string][]
            ).map(([rule, label]) => (
              <button
                key={rule}
                type="button"
                aria-pressed={entry.leftoverTo === rule}
                onClick={() => onChange({ ...entry, leftoverTo: rule })}
                className={`h-10 flex-1 rounded-[10px] text-[15px] ${
                  entry.leftoverTo === rule ? 'bg-card font-semibold text-ink shadow-sm' : 'font-medium text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Card>
      )}

      {check.leftover < 0 && (
        <p className="leading-normal">
          These add up to <b>{formatCents(-check.leftover)} more</b> than your income. If that's right, close the month as it is. Sortwell records it honestly.
        </p>
      )}

      <div className="flex-1" />
      {alreadyClosed && <p className="text-center text-sm text-ink-soft">Changes save as you make them.</p>}
      <PrimaryButton onClick={onClose}>{alreadyClosed ? 'Done' : `Close ${month}`}</PrimaryButton>
    </Screen>
  )
}
