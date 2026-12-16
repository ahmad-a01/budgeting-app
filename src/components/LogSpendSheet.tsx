import { useId, useState } from 'react'
import type { Bucket, MonthEntry, Spend } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { leftFor } from '../lib/spends'
import { AmountInput } from './AmountInput'
import { Sheet } from './Sheet'
import { PrimaryButton } from './ui'

interface Props {
  entry: MonthEntry
  /** Quick-pick labels, most used first. */
  labels: string[]
  /** Which bucket a label usually goes in. */
  bucketFor: (label: string) => Bucket | undefined
  /** Start with this bucket picked, such as when logging from inside a bucket. */
  bucket?: Bucket
  /** Today, "2026-12-13". */
  today: string
  onLog: (spend: Omit<Spend, 'id'>) => void
  onClose: () => void
}

/** The one-line preview: what this spend does to its bucket. */
function preview(entry: MonthEntry, bucket: Bucket, amount: number): string {
  const before = leftFor(entry)[bucket].left
  const after = before - amount
  const name = BUCKET_INFO.find((b) => b.key === bucket)!.name
  const show = (c: number) => (c < 0 ? `${formatCents(-c)} over` : `${formatCents(c)} ${bucket === 'future' ? 'to go' : 'left'}`)
  return `${name} goes from ${show(before)} to ${show(after)}.`
}

/**
 * Log a spend in three taps: how much, what for, which bucket. Labels
 * remember their bucket, so after the first time it's usually two.
 */
export function LogSpendSheet({ entry, labels, bucketFor, bucket: startBucket, today, onLog, onClose }: Props) {
  const labelId = useId()
  const [amount, setAmount] = useState(0)
  const [label, setLabel] = useState('')
  const [bucket, setBucket] = useState<Bucket | undefined>(startBucket)
  /** Once you pick a bucket yourself, the label stops choosing it for you. */
  const [picked, setPicked] = useState(!!startBucket)
  const [remembered, setRemembered] = useState(false)

  const chooseLabel = (text: string) => {
    setLabel(text)
    if (picked) return
    const guess = bucketFor(text)
    setBucket(guess)
    setRemembered(!!guess)
  }
  const ready = amount > 0 && !!bucket

  return (
    <Sheet title="Log a spend" onClose={onClose}>
      <form
        className="flex flex-col gap-[18px]"
        onSubmit={(e) => {
          e.preventDefault()
          if (!ready) return
          onLog({ amount, label: label.trim() || 'Spend', bucket: bucket!, day: today })
        }}
      >
        <AmountInput label="How much?" value={amount} onChange={setAmount} />

        <div className="flex flex-col gap-2">
          <label htmlFor={labelId} className="text-[13px] tracking-[0.12em] text-ink-soft uppercase">
            What was it?
          </label>
          <input
            id={labelId}
            value={label}
            autoComplete="off"
            placeholder="Gas, groceries, takeout…"
            onChange={(e) => chooseLabel(e.target.value)}
            className="h-[52px] rounded-[14px] border border-line bg-card px-4 text-[17px] outline-none focus:border-ink"
          />
          <div className="flex flex-wrap gap-2">
            {labels.map((l) => {
              const on = l.toLowerCase() === label.trim().toLowerCase()
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseLabel(l)}
                  className={`h-9 rounded-full border px-3.5 text-sm ${on ? 'border-ink bg-ink text-card' : 'border-line bg-card'}`}
                >
                  {l}
                </button>
              )
            })}
          </div>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[13px] tracking-[0.12em] text-ink-soft uppercase">From which bucket?</legend>
          <div className="grid grid-cols-3 gap-2">
            {BUCKET_INFO.map((b) => {
              const on = bucket === b.key
              return (
                <button
                  key={b.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setBucket(b.key)
                    setPicked(true)
                    setRemembered(false)
                  }}
                  className={`flex h-[52px] items-center justify-center gap-1.5 rounded-[14px] bg-card text-[15px] ${on ? 'border-2 font-semibold' : 'border border-line'}`}
                  style={on ? { borderColor: `var(--color-${b.key})` } : undefined}
                >
                  <span className={`size-2.5 rounded-[3px] ${b.color}`} />
                  {b.name}
                </button>
              )
            })}
          </div>
          {remembered && bucket && (
            <span className="text-[13px] text-ink-soft">
              Sortwell remembers: {label.trim()} goes in {BUCKET_INFO.find((b) => b.key === bucket)!.name}.
            </span>
          )}
        </fieldset>

        <p className="tabular min-h-6 text-center text-[15px]" aria-live="polite">
          {ready ? preview(entry, bucket!, amount) : bucket ? 'Enter how much.' : 'Pick a bucket.'}
        </p>
        <PrimaryButton type="submit" disabled={!ready}>
          {amount > 0 ? `Log ${formatCents(amount)}` : 'Log it'}
        </PrimaryButton>
      </form>
    </Sheet>
  )
}
