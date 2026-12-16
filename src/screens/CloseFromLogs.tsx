import { useState } from 'react'
import { AmountInput } from '../components/AmountInput'
import { Card, PrimaryButton, Screen, TextButton } from '../components/ui'
import type { LeftoverRule, MonthEntry, RecurringItem } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { bucketStatus } from '../lib/closing'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'
import { checkMonth } from '../lib/plan'
import { isEstimate, isPaid, setBill } from '../lib/spends'

interface Props {
  entry: MonthEntry
  recurring: RecurringItem[]
  onChange: (entry: MonthEntry) => void
  onBack: () => void
  onClose: () => void
  /** True when looking back at a month that's already closed. */
  alreadyClosed?: boolean
}

/**
 * Closing a month you logged as you went. The logs already add up each
 * bucket, so the only questions are the real amounts of any estimated bills,
 * and where the leftover goes.
 */
export function CloseFromLogs({ entry, recurring, onChange, onBack, onClose, alreadyClosed = false }: Props) {
  const month = monthName(entry.month)
  const check = checkMonth(entry)
  // Which bills to ask about is fixed when the screen opens, so a question doesn't vanish mid-typing.
  const [estimates] = useState(() =>
    recurring.filter((r) => entry.bills[r.id] !== undefined && isEstimate(entry, r) && !isPaid(entry, r.id)).map((item) => ({ item, guess: entry.bills[item.id] })),
  )
  const [editIncome, setEditIncome] = useState(false)

  return (
    <Screen>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Back" onClick={onBack} className="-ml-2.5 flex size-11 items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span className="text-sm text-ink-soft">{alreadyClosed ? 'Closed month' : `Close ${month}`}</span>
        <span className="w-8" />
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-[28px] leading-[1.15] font-medium">
          {alreadyClosed ? monthName(entry.month, true) : `${month}, from your logs.`}
        </h1>
        {editIncome ? (
          <AmountInput label="Take-home pay" size="small" value={entry.income} onChange={(income) => onChange({ ...entry, income })} hint="If it changed, your targets update to match." />
        ) : (
          <p className="text-ink-soft">
            Income <b className="tabular text-ink">{formatCents(entry.income)}</b>
            <TextButton aria-label="Edit income" className="px-2" onClick={() => setEditIncome(true)}>
              Edit
            </TextButton>
          </p>
        )}
      </div>

      {estimates.length > 0 && (
        <div className="flex flex-col gap-3.5 rounded-[var(--radius-card)] bg-paper-deep p-4">
          <b>{estimates.length === 1 ? 'One thing to check.' : `${estimates.length} things to check.`}</b>
          {estimates.map(({ item, guess }) => (
            <AmountInput
              key={item.id}
              size="small"
              label={`${item.name}, the real bill`}
              value={entry.bills[item.id]}
              onChange={(amount) => onChange(setBill(entry, item.id, amount))}
              hint={`You estimated ${formatCents(guess)}. If that was right, leave it.`}
            />
          ))}
        </div>
      )}

      <Card className="tabular px-4 py-1.5">
        <ul>
          {check.buckets.map((b) => {
            const info = BUCKET_INFO.find((i) => i.key === b.bucket)!
            return (
              <li key={b.bucket} className="flex min-h-14 items-center gap-3 border-b border-line last:border-b-0">
                <span className={`size-3 shrink-0 rounded ${info.color}`} />
                <span className="flex flex-1 flex-col leading-tight">
                  <b>{info.name}</b>
                  <span className="text-[13px] text-ink-soft">{bucketStatus(b)}</span>
                </span>
                <span className="text-right text-sm leading-tight">
                  <b className="font-serif text-[18px]">{formatCents(b.actual)}</b>
                  <br />
                  <span className="text-ink-soft">of {formatCents(b.target)}</span>
                </span>
                <span className={`w-5 text-center font-bold ${b.hit ? 'text-future' : 'text-ink-soft'}`}>
                  <span aria-hidden="true">{b.hit ? '✓' : '–'}</span>
                  <span className="sr-only">{b.hit ? 'Target hit' : 'Target missed'}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </Card>
      <p className="-mt-2 text-[13px] text-ink-soft">
        Bills plus {entry.spends.length === 1 ? '1 logged spend' : `${entry.spends.length} logged spends`}.
      </p>

      {check.leftover > 0 && (
        <div className="flex flex-col gap-2">
          <span className="leading-snug">
            <b className="tabular">{formatCents(check.leftover)} left over.</b> Where should it go?
          </span>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Leftover goes to">
            {(
              [
                ['savings', 'To savings'],
                ['wants', 'Treat myself'],
              ] as [LeftoverRule, string][]
            ).map(([rule, label]) => {
              const on = entry.leftoverTo === rule
              return (
                <button
                  key={rule}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange({ ...entry, leftoverTo: rule })}
                  className={`h-[50px] rounded-[14px] bg-card text-[15px] ${on ? 'border-2 font-semibold' : 'border border-line'}`}
                  style={on ? { borderColor: rule === 'savings' ? 'var(--color-future)' : 'var(--color-wants)' } : undefined}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {check.leftover < 0 && (
        <p className="leading-normal">
          Your logs add up to <b>{formatCents(-check.leftover)} more</b> than your income. If that's right, close the month as it is. Sortwell records it honestly.
        </p>
      )}

      <div className="flex-1" />
      {alreadyClosed && <p className="text-center text-sm text-ink-soft">Changes save as you make them.</p>}
      <PrimaryButton onClick={onClose}>{alreadyClosed ? 'Done' : `Close ${month}`}</PrimaryButton>
    </Screen>
  )
}
