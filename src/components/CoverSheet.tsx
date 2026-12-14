import { useState } from 'react'
import type { Bucket, MonthEntry } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { coverOptions, leftFor } from '../lib/spends'
import { Sheet } from './Sheet'
import { PrimaryButton } from './ui'

interface Props {
  entry: MonthEntry
  /** The bucket that went over. */
  bucket: Bucket
  onCover: (from: Bucket, amount: number) => void
  onClose: () => void
}

const nameOf = (b: Bucket) => BUCKET_INFO.find((i) => i.key === b)!.name

/**
 * A bucket went over. No alarm: say how much, and offer to cover it from a
 * bucket with room to spare, so the month still adds up.
 */
export function CoverSheet({ entry, bucket, onCover, onClose }: Props) {
  const over = Math.max(-leftFor(entry)[bucket].left, 0)
  const options = coverOptions(entry, bucket).filter((o) => o.spare > 0)
  const [from, setFrom] = useState<Bucket | undefined>(options[0]?.bucket)
  const chosen = options.find((o) => o.bucket === from)
  const amount = chosen ? Math.min(over, chosen.spare) : 0

  return (
    <Sheet title={`${nameOf(bucket)} is ${formatCents(over)} over`} onClose={onClose}>
      <p className="-mt-2 leading-normal text-ink-soft">
        That happens. You can cover it from another bucket, so the month still adds up.
      </p>
      {options.length === 0 ? (
        <p className="rounded-[var(--radius-card)] bg-paper-deep px-[18px] py-4">
          The other buckets have nothing spare right now. It's recorded honestly, and you can cover it later.
        </p>
      ) : (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[13px] tracking-[0.12em] text-ink-soft uppercase">Cover it from</legend>
          {options.map((o) => {
            const on = o.bucket === from
            const covers = Math.min(over, o.spare)
            const detail =
              o.bucket === 'future'
                ? `Put away ${formatCents(covers)} less this month`
                : `${formatCents(o.spare)} left, would go to ${formatCents(o.spare - covers)}`
            return (
              <label
                key={o.bucket}
                className={`flex cursor-pointer items-center gap-3 rounded-[var(--radius-card)] bg-card px-4 py-3.5 ${on ? 'border-2 border-ink' : 'border border-line'}`}
              >
                <input type="radio" name="cover-from" checked={on} onChange={() => setFrom(o.bucket)} className="size-5 accent-ink" />
                <span className="flex flex-1 flex-col leading-snug">
                  <b>{nameOf(o.bucket)}</b>
                  <span className="tabular text-[13px] text-ink-soft">
                    {detail}
                    {!o.enough && `. Covers ${formatCents(covers)} of it`}
                  </span>
                </span>
              </label>
            )
          })}
        </fieldset>
      )}
      <div className="flex flex-col items-center gap-1">
        {chosen && (
          <PrimaryButton onClick={() => onCover(chosen.bucket, amount)}>
            Cover {formatCents(amount)} from {nameOf(chosen.bucket)}
          </PrimaryButton>
        )}
        <button type="button" onClick={onClose} className="min-h-11 text-[15px] font-semibold text-ink-soft">
          Leave it in the red for now
        </button>
      </div>
    </Sheet>
  )
}
