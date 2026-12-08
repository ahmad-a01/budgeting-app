import type { MonthEntry } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'
import { targetsFor } from '../lib/plan'
import { SplitBar } from './SplitBar'
import { Card, Eyebrow, TextButton } from './ui'

interface Props {
  entry: MonthEntry
  onEdit?: () => void
}

/**
 * The month's plan: income split into three dollar targets. This is what you
 * glance at during the month to know how much goes where.
 */
export function TargetsCard({ entry, onEdit }: Props) {
  const targets = targetsFor(entry.income, entry.split)
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-baseline justify-between">
        <Eyebrow>{monthName(entry.month)}'s plan</Eyebrow>
        <span className="tabular text-sm text-ink-soft">of {formatCents(entry.income)}</span>
      </div>
      <SplitBar split={entry.split} height={14} />
      <ul className="flex flex-col gap-3.5">
        {BUCKET_INFO.map((b) => (
          <li key={b.key} className="flex items-center gap-3">
            <span className={`size-3 shrink-0 rounded ${b.color}`} />
            <span className="flex flex-1 flex-col leading-tight">
              <b>{b.name}</b>
              <span className="text-[13px] text-ink-soft">
                {entry.split[b.key]}% · {b.hint}
              </span>
            </span>
            <b className="tabular font-serif text-[26px] font-medium">{formatCents(targets[b.key])}</b>
          </li>
        ))}
      </ul>
      {onEdit && (
        <div className="-mb-2 flex justify-center border-t border-line pt-1">
          <TextButton onClick={onEdit}>Change income or split</TextButton>
        </div>
      )}
    </Card>
  )
}
