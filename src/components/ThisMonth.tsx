import type { Bucket, MonthEntry } from '../lib/budget'
import { isPlanned, monthName } from '../lib/month'
import { BucketCards } from './BucketCards'
import { TargetsCard } from './TargetsCard'
import { Card, PrimaryButton, TextButton } from './ui'

interface Props {
  /** "2026-12" */
  monthKey: string
  entry?: MonthEntry
  onPlan: () => void
  /** Open "Log a spend". */
  onLog?: () => void
  onOpenBucket?: (bucket: Bucket) => void
}

/** The live month: three buckets with what's left, and a button to log a spend. */
export function LiveMonth({ entry, onPlan, onLog, onOpenBucket }: { entry: MonthEntry; onPlan: () => void; onLog?: () => void; onOpenBucket?: (bucket: Bucket) => void }) {
  return (
    <div className="flex flex-col gap-3.5">
      <BucketCards entry={entry} onOpen={onOpenBucket} />
      {onLog && (
        <PrimaryButton onClick={onLog} className="flex items-center justify-center gap-2">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Log a spend
        </PrimaryButton>
      )}
      <div className="-mt-1 flex justify-center">
        <TextButton quiet onClick={onPlan}>
          Change income or split
        </TextButton>
      </div>
    </div>
  )
}

/** This month at a glance: what's left once planned, or an invitation to plan. */
export function ThisMonth({ monthKey, entry, onPlan, onLog, onOpenBucket }: Props) {
  if (isPlanned(entry)) {
    // Months closed the older way (typed-in line items), or already closed, show their targets.
    if (entry.tracking !== 'logs' || entry.closedAt) return <TargetsCard entry={entry} onEdit={onPlan} />
    return <LiveMonth entry={entry} onPlan={onPlan} onLog={onLog} onOpenBucket={onOpenBucket} />
  }
  const month = monthName(monthKey)
  return (
    <Card className="flex flex-col gap-3 p-[18px]">
      <span className="leading-snug">
        <b>Plan {month}</b>
        <br />
        <span className="text-sm text-ink-soft">Enter what you'll take home, and Tally splits it into targets. About a minute.</span>
      </span>
      <PrimaryButton className="h-12" onClick={onPlan}>
        Plan {month}
      </PrimaryButton>
    </Card>
  )
}
