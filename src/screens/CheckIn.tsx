import { useEffect, useRef, useState } from 'react'
import { AmountInput } from '../components/AmountInput'
import { SplitBar } from '../components/SplitBar'
import { Card, PrimaryButton, Screen, StepHeader, TextButton } from '../components/ui'
import { summarize, type MonthEntry, type RecurringItem } from '../lib/budget'
import { formatCents, percentOf } from '../lib/money'
import { monthName } from '../lib/month'

import type { CheckInStep } from './Review'

const STEPS: CheckInStep[] = ['income', 'bills', 'card', 'savings']

interface Props {
  entry: MonthEntry
  recurring: RecurringItem[]
  /** Last closed month, for "same as last month" hints. */
  last?: MonthEntry
  onChange: (entry: MonthEntry) => void
  onExit: () => void
  /** Called after the last step, or straight away when editing from the review screen. */
  onFinish: () => void
  /** Open on this step (used by the review screen's edit buttons). */
  startAt?: CheckInStep
  /** True when opened from the review screen: the main button goes back there. */
  fromReview?: boolean
}

/** The split bar across the top: what's been placed so far, and what's left to place. */
function Meter({ entry }: { entry: MonthEntry }) {
  const s = summarize(entry, 'wants')
  const placedWants = s.wants - Math.max(s.leftover, 0)
  const split = {
    needs: percentOf(s.needs, entry.income),
    future: percentOf(s.future, entry.income),
    wants: percentOf(placedWants, entry.income),
  }
  return (
    <div className="flex flex-col gap-2">
      <SplitBar split={split} height={8} label={`Placed so far: needs ${split.needs}%, future you ${split.future}%, wants ${split.wants}%`} />
      <div className="flex justify-between text-[13px] text-ink-soft">
        <span>
          Needs {split.needs}% · Future {split.future}% · Wants {split.wants}%
        </span>
        <span className="tabular">
          {s.leftover < 0 ? (
            <>
              <b className="text-ink">{formatCents(-s.leftover)}</b> over
            </>
          ) : (
            <>
              <b className="text-ink">{formatCents(s.leftover)}</b> to place
            </>
          )}
        </span>
      </div>
    </div>
  )
}

export function CheckIn({ entry, recurring, last, onChange, onExit, onFinish, startAt = 'income', fromReview = false }: Props) {
  const [step, setStep] = useState<CheckInStep>(startAt)
  const stepRef = useRef<HTMLDivElement>(null)
  // Each step is like a small new screen: start at the top and let a screen reader hear its question.
  useEffect(() => {
    window.scrollTo(0, 0)
    const heading = stepRef.current?.querySelector('h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }, [step])
  const index = STEPS.indexOf(step)
  const month = monthName(entry.month)
  const set = (patch: Partial<MonthEntry>) => onChange({ ...entry, ...patch })

  const back = () => (fromReview ? onFinish() : index === 0 ? onExit() : setStep(STEPS[index - 1]))
  const next = () => (fromReview || index === STEPS.length - 1 ? onFinish() : setStep(STEPS[index + 1]))
  const nextLabel = fromReview
    ? 'Back to review'
    : { income: 'Next: bills', bills: 'Next: credit card', card: 'Next: savings', savings: `Review ${month}` }[step]

  return (
    <Screen>
      <StepHeader title={`${month} check-in`} step={index + 1} total={STEPS.length} onBack={back} />
      <Meter entry={entry} />

      <div key={step} ref={stepRef} className="screen-in flex flex-col gap-5">
        {step === 'income' && (
          <>
            <h1 className="font-serif text-[26px] leading-[1.15] font-medium">How much did you take home in {month}?</h1>
            <AmountInput
              key="income"
              label="Take-home pay"
              value={entry.income}
              onChange={(income) => set({ income })}
              hint={last ? `After tax. Last month was ${formatCents(last.income)}.` : 'After tax, including any side income.'}
            />
          </>
        )}

        {step === 'bills' && (
          <>
            <div className="flex flex-col gap-2">
              <h1 className="font-serif text-[26px] leading-[1.15] font-medium">Your bills</h1>
              <p className="leading-normal text-ink-soft">Filled in from your setup. Fix anything that changed.</p>
            </div>
            <Card className="flex flex-col gap-4 p-[18px]">
              {recurring.length === 0 && <p className="text-ink-soft">No bills set up yet. You can add them in Settings.</p>}
              {recurring.map((item) => (
                <AmountInput
                  key={item.id}
                  size="small"
                  label={item.varies ? `${item.name} · check this one` : item.name}
                  value={entry.bills[item.id] ?? 0}
                  onChange={(cents) => set({ bills: { ...entry.bills, [item.id]: cents } })}
                />
              ))}
            </Card>
          </>
        )}

        {step === 'card' && (
          <>
            <div className="flex flex-col gap-2">
              <h1 className="font-serif text-[26px] leading-[1.15] font-medium">Your credit card bill</h1>
              <p className="leading-normal text-ink-soft">Groceries, gas, takeout: the total you'll pay off for {month}.</p>
            </div>
            <AmountInput
              key="card"
              label="Card total"
              value={entry.creditCard}
              onChange={(creditCard) => set({ creditCard })}
              hint={last ? `Last month was ${formatCents(last.creditCard)}.` : undefined}
            />
            <Card className="flex flex-col gap-3 p-[18px]">
              <span className="leading-snug">
                <b>Was any of it just for fun?</b>
                <br />
                <span className="text-sm text-ink-soft">Takeout, shopping, treats. That part counts as a want, not a need. A guess is fine.</span>
              </span>
              <AmountInput
                key="card-wants"
                size="small"
                label="Fun part of the card"
                value={entry.creditCardWants}
                onChange={(creditCardWants) => set({ creditCardWants })}
              />
              {entry.creditCardWants > entry.creditCard && (
                <span className="text-sm">That's more than the card total, so Tally counts the whole card as wants.</span>
              )}
              {entry.creditCard > 0 && (
                <div className="flex flex-col gap-1.5">
                  <SplitBar
                    split={{
                      needs: 100 - percentOf(Math.min(entry.creditCardWants, entry.creditCard), entry.creditCard),
                      future: 0,
                      wants: percentOf(Math.min(entry.creditCardWants, entry.creditCard), entry.creditCard),
                    }}
                    height={8}
                  />
                  <div className="tabular flex justify-between text-sm">
                    <span>
                      <b>{formatCents(entry.creditCard - Math.min(entry.creditCardWants, entry.creditCard))}</b> needs
                    </span>
                    <span>
                      <b>{formatCents(Math.min(entry.creditCardWants, entry.creditCard))}</b> wants
                    </span>
                  </div>
                </div>
              )}
            </Card>
          </>
        )}

        {step === 'savings' && (
          <>
            <div className="flex flex-col gap-2">
              <h1 className="font-serif text-[26px] leading-[1.15] font-medium">Paying future you</h1>
              <p className="leading-normal text-ink-soft">What went into savings and investments in {month}.</p>
            </div>
            <Card className="flex flex-col gap-4 p-[18px]">
              <AmountInput key="savings" size="small" label="Savings" value={entry.savings} onChange={(savings) => set({ savings })} />
              <AmountInput
                key="investments"
                size="small"
                label="Stocks and investments"
                value={entry.investments}
                onChange={(investments) => set({ investments })}
              />
            </Card>
          </>
        )}
      </div>

      <div className="flex-1" />
      <div className="flex flex-col items-center gap-1">
        <PrimaryButton onClick={next}>{nextLabel}</PrimaryButton>
        <TextButton onClick={onExit}>Save and finish later</TextButton>
      </div>
    </Screen>
  )
}
