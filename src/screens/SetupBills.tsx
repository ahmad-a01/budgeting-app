import { useState } from 'react'
import { Card, Eyebrow, PrimaryButton, Screen, StepHeader, TextButton } from '../components/ui'
import type { RecurringItem } from '../lib/budget'
import { newId } from '../lib/id'
import { centsToInput, formatCents, parseCents } from '../lib/money'

interface Props {
  items: RecurringItem[]
  onChange: (items: RecurringItem[]) => void
  onBack: () => void
  onDone: () => void
  /** Opened from Settings: no setup progress, and the button says Save. */
  fromSettings?: boolean
  /** The rough "other needs" total typed in "Help me choose", if any, as a reminder of what to list. */
  otherGuess?: number
}

/** The starter bills, which the "other needs" guess doesn't cover. */
const STARTERS = ['rent', 'electricity', 'internet']

function BillRow({
  item,
  onChange,
  onRemove,
}: {
  item: RecurringItem
  onChange: (item: RecurringItem) => void
  onRemove: () => void
}) {
  const [text, setText] = useState(() => centsToInput(item.amount))
  const invalid = parseCents(text) === null

  return (
    <div className="flex flex-col gap-1 border-b border-line py-2 last:border-b-0">
      <div className="flex items-center gap-2">
        <input
          aria-label="Name"
          value={item.name}
          placeholder={item.kind === 'bill' ? 'Bill name' : 'Subscription name'}
          onChange={(e) => onChange({ ...item, name: e.target.value })}
          className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft"
        />
        <span className="font-serif text-lg text-ink-soft">$</span>
        <input
          aria-label={`${item.name || 'Item'} amount`}
          aria-invalid={invalid}
          inputMode="decimal"
          value={text}
          placeholder="0"
          onChange={(e) => {
            setText(e.target.value)
            const cents = parseCents(e.target.value)
            if (cents !== null) onChange({ ...item, amount: cents })
          }}
          className="tabular min-h-11 w-24 bg-transparent text-right font-serif text-lg outline-none placeholder:text-ink-soft"
        />
        <button
          type="button"
          aria-label={`Remove ${item.name || 'item'}`}
          onClick={onRemove}
          className="-mr-2 flex size-11 items-center justify-center text-ink-soft"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-soft">
        <input
          type="checkbox"
          checked={item.varies}
          onChange={(e) => onChange({ ...item, varies: e.target.checked })}
          className="size-4 accent-ink"
        />
        Amount changes each month
      </label>
      {invalid && <span className="text-sm text-ink">Use numbers only, like 45 or 11.99.</span>}
    </div>
  )
}

function Group({
  title,
  kind,
  items,
  all,
  onChange,
}: {
  title: string
  kind: RecurringItem['kind']
  items: RecurringItem[]
  all: RecurringItem[]
  onChange: (items: RecurringItem[]) => void
}) {
  const total = items.reduce((sum, i) => sum + i.amount, 0)
  return (
    <Card className="flex flex-col px-[18px] pt-3 pb-2">
      <div className="flex justify-between">
        <Eyebrow>{title}</Eyebrow>
        <span className="tabular text-sm text-ink-soft">{formatCents(total)}</span>
      </div>
      {items.map((item) => (
        <BillRow
          key={item.id}
          item={item}
          onChange={(next) => onChange(all.map((i) => (i.id === next.id ? next : i)))}
          onRemove={() => onChange(all.filter((i) => i.id !== item.id))}
        />
      ))}
      <TextButton
        className="flex items-center gap-2 text-left"
        onClick={() => onChange([...all, { id: newId(), name: '', kind, amount: 0, varies: false }])}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        {kind === 'bill' ? 'Add a bill' : 'Add a subscription'}
      </TextButton>
    </Card>
  )
}

export function SetupBills({ items, onChange, onBack, onDone, fromSettings = false, otherGuess = 0 }: Props) {
  const named = items.filter((i) => i.name.trim() !== '')
  const others = items.filter((i) => i.kind === 'bill' && !STARTERS.includes(i.name.trim().toLowerCase()))
  const othersTotal = others.reduce((sum, i) => sum + i.amount, 0)
  return (
    <Screen>
      <StepHeader title={fromSettings ? 'Settings' : 'Setup'} step={fromSettings ? 1 : 3} total={fromSettings ? 1 : 3} onBack={onBack} />
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-[30px] leading-[1.15] font-medium">Your monthly bills</h1>
        <p className="leading-normal text-ink-soft">
          Add them once and they're set aside for you each month. Bills come out of Needs, subscriptions out of Wants. A subscription you really need, like a medical plan, goes under Bills.
        </p>
      </div>
      {otherGuess > 0 && (
        <p className="tabular rounded-[var(--radius-card)] bg-paper-deep px-4 py-3 text-[15px] leading-normal" aria-live="polite">
          {othersTotal === 0
            ? `You guessed about ${formatCents(otherGuess)} for other needs. List them under Bills, like your phone or insurance, so each one gets set aside.`
            : `${formatCents(othersTotal)} listed of the ${formatCents(otherGuess)} you guessed for other needs.`}
        </p>
      )}
      <Group title="Bills · Needs" kind="bill" items={items.filter((i) => i.kind === 'bill')} all={items} onChange={onChange} />
      <Group
        title="Subscriptions · Wants"
        kind="subscription"
        items={items.filter((i) => i.kind === 'subscription')}
        all={items}
        onChange={onChange}
      />
      <div className="flex-1" />
      <PrimaryButton
        onClick={() => {
          onChange(named)
          onDone()
        }}
      >
        {fromSettings ? 'Save' : 'Finish setup'}
      </PrimaryButton>
    </Screen>
  )
}
