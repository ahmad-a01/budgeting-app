import { SplitBar } from '../components/SplitBar'
import { TargetsCard } from '../components/TargetsCard'
import { LiveMonth } from '../components/ThisMonth'
import { Card, PrimaryButton, Screen, TextButton } from '../components/ui'
import type { Bucket, MonthEntry, Split } from '../lib/budget'
import { daysLeft, isPlanned, monthName } from '../lib/month'

interface Props {
  split: Split
  /** This calendar month. */
  currentKey: string
  current?: MonthEntry
  /** The month to close next, and whether it has ended. */
  closeKey: string
  closeDue: boolean
  onPlan: () => void
  onCheckIn: () => void
  onEditSetup: () => void
  onLog: () => void
  onOpenBucket?: (bucket: Bucket) => void
  today: Date
}

/**
 * Home before the first month is closed. Its main job is this month's plan:
 * the three targets to glance at while the month runs. After the first close,
 * the dashboard takes over.
 */
export function Home({ split, currentKey, current, closeKey, closeDue, onPlan, onCheckIn, onEditSetup, onLog, onOpenBucket, today }: Props) {
  const month = monthName(currentKey)
  const planned = isPlanned(current)

  return (
    <Screen>
      <header className="flex items-center gap-2.5 pt-2">
        <SplitBar split={split} height={14} className="w-11" label="Tally" />
        <span className="font-serif text-2xl font-semibold">Tally</span>
      </header>

      {closeDue && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <span className="leading-snug">
            <b>{monthName(closeKey)} is over. Time to check how it went.</b>
            <br />
            <span className="text-sm text-ink-soft">A few minutes. Most numbers are already filled in.</span>
          </span>
          <PrimaryButton className="h-12" onClick={onCheckIn}>
            Close {monthName(closeKey)}
          </PrimaryButton>
        </Card>
      )}

      {planned && current.tracking === 'logs' ? (
        <>
          <div className="flex items-baseline justify-between gap-3 pt-2">
            <h1 className="font-serif text-[30px] leading-[1.15] font-medium">Here's what's left in {month}.</h1>
          </div>
          <p className="-mt-3 text-sm text-ink-soft">
            {daysLeft(today) === 1 ? 'Last day of the month' : `${daysLeft(today)} days left`}
          </p>
          <LiveMonth entry={current} onPlan={onPlan} onLog={onLog} onOpenBucket={onOpenBucket} />
        </>
      ) : planned ? (
        <>
          <h1 className="pt-2 font-serif text-[32px] leading-[1.15] font-medium">Here's {month}.</h1>
          <p className="-mt-2 leading-normal text-ink-soft">Spend and save to these targets. Check back any time.</p>
          <TargetsCard entry={current} onEdit={onPlan} />
        </>
      ) : (
        <section className="flex flex-1 flex-col justify-center gap-6">
          <h1 className="font-serif text-[34px] leading-[1.15] font-medium">Let's plan {month}.</h1>
          <p className="leading-normal text-ink-soft">Tell Tally what you'll take home, and it splits it into what to spend and save.</p>
        </section>
      )}

      <div className="flex-1" />
      <div className="flex flex-col items-center gap-1">
        {!planned && <PrimaryButton onClick={onPlan}>Plan {month}</PrimaryButton>}
        {planned && !closeDue && (
          <p className="text-center text-sm text-ink-soft">
            When {month} ends, you'll check how it went.{' '}
            <TextButton inline onClick={onCheckIn}>
              Close it early
            </TextButton>
          </p>
        )}
        <TextButton onClick={onEditSetup}>Change my usual split or bills</TextButton>
      </div>
    </Screen>
  )
}
