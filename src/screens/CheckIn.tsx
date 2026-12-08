import { useEffect, useRef, useState } from 'react'
import { AmountInput } from '../components/AmountInput'
import { SplitBar } from '../components/SplitBar'
import { Card, PrimaryButton, Screen, StepHeader, TextButton } from '../components/ui'
import { actualFromItems, type MonthEntry, type RecurringItem } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents, percentOf } from '../lib/money'
import { monthName } from '../lib/month'
import { targetsFor } from '../lib/plan'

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

/**
 * Across the top: each bucket so far against its target, so you can see the
 * plan being checked as you type.
 */
function Meter({ entry }: { entry: MonthEntry }) {
  const targets = targetsFor(entry.income, entry.split)
  const actual = actualFromItems(entry)
  return (
    <div className="flex gap-3">
      {BUCKET_INFO.map((b) => {
        const target = targets[b.key]
        const done = target > 0 ? Math.min(actual[b.key] / target, 1) : 0
        return (
          <div key={b.key} className="flex flex-1 flex-col gap-1">
            <div
              role="img"
              aria-label={`${b.name}: ${formatCents(actual[b.key])} of ${formatCents(target)}`}
              className="h-1.5 overflow-hidden rounded-full bg-line"
            >
              <div className={`h-full rounded-full ${b.color} transition-[width] duration-300`} style={{ width: `${done * 100}%` }} />
            </div>
            <span className="tabular text-[12px] leading-tight text-ink-soft">
              {b.name}
              <br />
              <b className="text-ink">{formatCents(actual[b.key])}</b> / {formatCents(target)}
            </span>
          </div>
        )
      })}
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
      <StepHeader title={`Close ${month}`} step={index + 1} total={STEPS.length} onBack={back} />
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
              hint={
                entry.plannedAt
                  ? `After tax. If it's different from your plan, your targets update to match.`
                  : last
                    ? `After tax. Last month was ${formatCents(last.income)}.`
                    : 'After tax, including any side income.'
              }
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
            <Card className="flex flex-col gap-3 p-[18px]">
              <span className="leading-snug">
                <b>Any fun paid another way?</b>
                <br />
                <span className="text-sm text-ink-soft">Cash, debit or payment apps: concerts, shopping, a night out. These count as wants.</span>
              </span>
              <AmountInput
                key="other-wants"
                size="small"
                label="Other wants"
                value={entry.otherWants}
                onChange={(otherWants) => set({ otherWants })}
              />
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
