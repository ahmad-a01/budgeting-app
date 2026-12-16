import { useState } from 'react'
import { AmountInput } from '../components/AmountInput'
import { SplitBar } from '../components/SplitBar'
import { Card, Eyebrow, PrimaryButton, Screen, StepHeader } from '../components/ui'
import type { Split } from '../lib/budget'
import { formatCents, type Cents } from '../lib/money'
import { suggestSplit } from '../lib/suggest'

/** The needs asked about, in order. The first three match the starter bills. */
const FIELDS = [
  { key: 'rent', label: 'Rent', hint: undefined },
  { key: 'electricity', label: 'Electricity', hint: undefined },
  { key: 'internet', label: 'Internet', hint: undefined },
  { key: 'other', label: 'Other needs', hint: 'Phone, insurance, car payment. Subscriptions are wants.' },
  { key: 'card', label: 'Expected credit card bill', hint: 'Groceries, gas and other everyday needs you put on the card.' },
] as const

export type NeedsKey = (typeof FIELDS)[number]['key']
export type NeedsAmounts = Record<NeedsKey, Cents>

interface Props {
  income: Cents
  /** Starting amounts, e.g. from bills already set up. */
  initial: NeedsAmounts
  title: string
  onBack: () => void
  onUse: (split: Split, needs: NeedsAmounts) => void
}

/**
 * "Help me choose": add up what your needs cost, and Sortwell suggests a split
 * that covers them, explaining why in a sentence.
 */
export function SuggestSplit({ income, initial, title, onBack, onUse }: Props) {
  const [needs, setNeeds] = useState<NeedsAmounts>(initial)
  const total = Object.values(needs).reduce((a, b) => a + b, 0)
  const suggestion = total > 0 ? suggestSplit(income, total) : null

  return (
    <Screen>
      <StepHeader title={title} step={1} total={1} onBack={onBack} />
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-[28px] leading-[1.15] font-medium">What do your needs cost a month?</h1>
        <p className="leading-normal text-ink-soft">
          Rough numbers are fine. Sortwell will suggest a split that covers them, based on your {formatCents(income)} take-home.
        </p>
      </div>

      <Card className="flex flex-col gap-4 p-[18px]">
        {FIELDS.map((f) => (
          <AmountInput
            key={f.key}
            size="small"
            label={f.label}
            hint={f.hint}
            value={needs[f.key]}
            onChange={(cents) => setNeeds({ ...needs, [f.key]: cents })}
          />
        ))}
        <div className="flex justify-between border-t border-line pt-3">
          <b>Needs total</b>
          <b className="tabular font-serif text-xl">{formatCents(total)}</b>
        </div>
      </Card>

      <div aria-live="polite">
        {suggestion ? (
          <Card className="flex flex-col gap-3 p-[18px]">
            <Eyebrow>Suggested split</Eyebrow>
            <span className="font-serif text-[34px] leading-none font-medium">
              {suggestion.split.needs}/{suggestion.split.future}/{suggestion.split.wants}
            </span>
            <SplitBar split={suggestion.split} height={12} />
            <p className="leading-normal">{suggestion.reason}</p>
          </Card>
        ) : (
          <p className="text-center text-sm text-ink-soft">Your suggestion appears here as you type.</p>
        )}
      </div>

      <div className="flex-1" />
      <PrimaryButton disabled={!suggestion} onClick={() => suggestion && onUse(suggestion.split, needs)}>
        {suggestion ? `Use ${suggestion.split.needs}/${suggestion.split.future}/${suggestion.split.wants}` : 'Use this split'}
      </PrimaryButton>
    </Screen>
  )
}
