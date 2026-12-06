import { SplitBar } from '../components/SplitBar'
import { Card, Eyebrow, PrimaryButton, Screen } from '../components/ui'
import type { RecurringItem, Split } from '../lib/budget'
import { formatCents } from '../lib/money'

/** Temporary home screen until the monthly check-in ships in the next checkpoint. */
export function SetupDone({ split, items, onEdit }: { split: Split; items: RecurringItem[]; onEdit: () => void }) {
  const total = items.reduce((sum, i) => sum + i.amount, 0)
  return (
    <Screen>
      <header className="flex items-center gap-2.5 pt-2">
        <SplitBar split={split} height={14} className="w-11" label="Tally" />
        <span className="font-serif text-2xl font-semibold">Tally</span>
      </header>
      <section className="flex flex-1 flex-col justify-center gap-6">
        <h1 className="font-serif text-[34px] leading-[1.15] font-medium">You're set up.</h1>
        <p className="leading-normal text-ink-soft">
          Your first monthly check-in is coming in the next update. Here's what Tally will use.
        </p>
        <Card className="flex flex-col gap-4 p-5">
          <Eyebrow>Your split</Eyebrow>
          <SplitBar split={split} height={14} />
          <div className="flex justify-between text-sm">
            <span>
              <b>{split.needs}%</b> needs
            </span>
            <span>
              <b>{split.future}%</b> future you
            </span>
            <span>
              <b>{split.wants}%</b> wants
            </span>
          </div>
          <div className="h-px bg-line" />
          <div className="flex justify-between">
            <span>
              {items.length} monthly {items.length === 1 ? 'bill' : 'bills'}
            </span>
            <b className="tabular">{formatCents(total)}</b>
          </div>
        </Card>
      </section>
      <PrimaryButton onClick={onEdit}>Edit setup</PrimaryButton>
    </Screen>
  )
}
