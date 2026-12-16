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
  /** The bucket to recommend for what was typed. */
  recommend: (label: string) => Bucket | undefined
  /** Logging from inside a bucket: it goes there, so there's no bucket to pick. */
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

const PLACEHOLDER: Record<Bucket | 'any', string> = {
  any: 'Gas, groceries, takeout…',
  needs: 'Groceries, gas, the pharmacy…',
  future: 'Emergency fund, investing…',
  wants: 'Takeout, a movie, new shoes…',
}

/**
 * Log a spend: how much, what for, and, from home, which bucket. As you type
 * what it was, Sortwell recommends a bucket and picks it for you; one tap
 * changes it. From inside a bucket there's nothing to pick.
 */
export function LogSpendSheet({ entry, labels, recommend, bucket: fixedBucket, today, onLog, onClose }: Props) {
  const labelId = useId()
  const [amount, setAmount] = useState(0)
  const [label, setLabel] = useState('')
  const [picked, setPicked] = useState<Bucket | undefined>()
  const recommended = fixedBucket ? undefined : recommend(label)
  /** Your own pick wins; until then, the recommendation is picked for you. */
  const bucket = fixedBucket ?? picked ?? recommended
  const ready = amount > 0 && !!bucket
  const title = fixedBucket === 'future' ? 'Log money put away' : fixedBucket ? `Log a ${BUCKET_INFO.find((b) => b.key === fixedBucket)!.name} spend` : 'Log a spend'

  return (
    <Sheet title={title} onClose={onClose}>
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
            placeholder={PLACEHOLDER[fixedBucket ?? 'any']}
            onChange={(e) => setLabel(e.target.value)}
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
                  onClick={() => setLabel(l)}
                  className={`h-9 rounded-full border px-3.5 text-sm ${on ? 'border-ink bg-ink text-card' : 'border-line bg-card'}`}
                >
                  {l}
                </button>
              )
            })}
          </div>
        </div>

        {!fixedBucket && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[13px] tracking-[0.12em] text-ink-soft uppercase">From which bucket?</legend>
            <div className="grid grid-cols-3 gap-2 pt-2">
              {BUCKET_INFO.map((b) => {
                const on = bucket === b.key
                const isRecommended = recommended === b.key
                return (
                  <button
                    key={b.key}
                    type="button"
                    aria-pressed={on}
                    aria-describedby={isRecommended ? `${labelId}-rec` : undefined}
                    onClick={() => setPicked(b.key)}
                    className={`relative flex h-[52px] items-center justify-center gap-1.5 rounded-[14px] bg-card text-[15px] transition-colors ${on ? 'border-2 font-semibold' : 'border border-line'}`}
                    style={on ? { borderColor: `var(--color-${b.key})` } : undefined}
                  >
                    {isRecommended && (
                      <span
                        id={`${labelId}-rec`}
                        className="pop-in absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-ink px-2 py-[3px] text-[10px] leading-none font-semibold tracking-[0.06em] whitespace-nowrap text-card uppercase"
                      >
                        Recommended
                      </span>
                    )}
                    <span className={`size-2.5 rounded-[3px] ${b.color}`} />
                    {b.name}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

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
