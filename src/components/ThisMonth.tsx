import type { MonthEntry } from '../lib/budget'
import { isPlanned, monthName } from '../lib/month'
import { TargetsCard } from './TargetsCard'
import { Card, PrimaryButton } from './ui'

interface Props {
  /** "2026-12" */
  monthKey: string
  entry?: MonthEntry
  onPlan: () => void
}

/** This month at a glance: the targets once planned, or an invitation to plan. */
export function ThisMonth({ monthKey, entry, onPlan }: Props) {
  if (isPlanned(entry)) return <TargetsCard entry={entry} onEdit={onPlan} />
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
