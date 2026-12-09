import { AmountInput } from '../components/AmountInput'
import { Card, PrimaryButton, Screen, StepHeader, TextButton } from '../components/ui'
import type { MonthEntry } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'
import { targetsFor } from '../lib/plan'

interface Props {
  entry: MonthEntry
  /** Last month's income, as a hint. */
  lastIncome?: number
  onChange: (entry: MonthEntry) => void
  onChangeSplit: () => void
  onBack: () => void
  onDone: () => void
  /** Part of first-time setup: shows setup progress. */
  onboarding?: boolean
}

/**
 * Start of the month: one question, how much you'll take home. The three
 * targets fill in underneath as you type, so the plan appears in real time.
 */
export function PlanMonth({ entry, lastIncome, onChange, onChangeSplit, onBack, onDone, onboarding = false }: Props) {
  const month = monthName(entry.month)
  const targets = targetsFor(entry.income, entry.split)
  const { needs, future, wants } = entry.split

  return (
    <Screen>
      <StepHeader title={onboarding ? 'Setup' : `Plan ${month}`} step={1} total={onboarding ? 3 : 1} onBack={onBack} />
      <h1 className="font-serif text-[28px] leading-[1.15] font-medium">How much will you take home in {month}?</h1>

      <AmountInput
        key="income"
        label="Take-home pay"
        value={entry.income}
        onChange={(income) => onChange({ ...entry, income })}
        hint={lastIncome ? `After tax. Last month was ${formatCents(lastIncome)}.` : 'After tax, including any side income. A close guess is fine.'}
      />

      {!onboarding && (
        <Card className="flex flex-col gap-3 p-[18px]" aria-live="polite">
          <span className="text-sm text-ink-soft">That means, for {month}:</span>
          {BUCKET_INFO.map((b) => (
            <div key={b.key} className="flex items-center gap-3">
              <span className={`size-3 shrink-0 rounded ${b.color}`} />
              <span className="flex-1">
                <b>{b.name}</b> <span className="text-ink-soft">{entry.split[b.key]}%</span>
              </span>
              <b className="tabular font-serif text-[22px] font-medium">{formatCents(targets[b.key])}</b>
            </div>
          ))}
          <div className="-mb-2 flex justify-center border-t border-line pt-1">
            <TextButton onClick={onChangeSplit}>
              Using {needs}/{future}/{wants}. Change for {month}
            </TextButton>
          </div>
        </Card>
      )}

      <div className="flex-1" />
      <PrimaryButton disabled={entry.income <= 0} onClick={onDone}>
        {onboarding ? 'Next: your split' : `Set my ${month} plan`}
      </PrimaryButton>
    </Screen>
  )
}
