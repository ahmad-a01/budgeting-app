import { useId, useState } from 'react'
import type { Bucket, MonthEntry, Spend } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { leftFor, updateSpend } from '../lib/spends'
import { AmountInput } from './AmountInput'
import { Sheet } from './Sheet'
import { PrimaryButton } from './ui'

interface Props {
  entry: MonthEntry
  spend: Spend
  onSave: (spend: Spend) => void
  onDelete: (id: string) => void
  onClose: () => void
}

/** Change any part of a logged spend, or delete it. A paid bill can be moved back to set aside instead. */
export function EditSpendSheet({ entry, spend, onSave, onDelete, onClose }: Props) {
  const labelId = useId()
  const dayId = useId()
  const [draft, setDraft] = useState(spend)
  /** Deleting takes two taps, so a stray tap can't lose a spend. */
  const [confirming, setConfirming] = useState(false)
  const set = (patch: Partial<Spend>) => setDraft((d) => ({ ...d, ...patch }))

  const [y, m] = entry.month.split('-').map(Number)
  const lastDay = new Date(y, m, 0).getDate()
  const after = leftFor(updateSpend(entry, draft))[draft.bucket].left
  const name = BUCKET_INFO.find((b) => b.key === draft.bucket)!.name
  const result =
    after < 0
      ? `${name} will be ${formatCents(-after)} over.`
      : `${name} will have ${formatCents(after)} ${draft.bucket === 'future' ? 'still to put away' : 'left'}.`

  return (
    <Sheet title={spend.label} onClose={onClose}>
      <form
        className="flex flex-col gap-[18px]"
        onSubmit={(e) => {
          e.preventDefault()
          if (draft.amount > 0) onSave({ ...draft, label: draft.label.trim() || spend.label })
        }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <AmountInput label="Amount" size="small" value={draft.amount} onChange={(amount) => set({ amount })} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor={dayId} className="text-[13px] tracking-[0.12em] text-ink-soft uppercase">
              Day
            </label>
            <input
              id={dayId}
              type="date"
              value={draft.day}
              min={`${entry.month}-01`}
              max={`${entry.month}-${String(lastDay).padStart(2, '0')}`}
              onChange={(e) => e.target.value && set({ day: e.target.value })}
              className="h-[50px] rounded-xl border border-line bg-paper px-3 text-[16px] outline-none focus:border-ink"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={labelId} className="text-[13px] tracking-[0.12em] text-ink-soft uppercase">
            What was it?
          </label>
          <input
            id={labelId}
            value={draft.label}
            autoComplete="off"
            onChange={(e) => set({ label: e.target.value })}
            className="h-[52px] rounded-[14px] border border-line bg-card px-4 text-[17px] outline-none focus:border-ink"
          />
        </div>
        {!spend.billId && (
          <fieldset className="flex flex-col">
            <legend className="mb-2 text-[13px] tracking-[0.12em] text-ink-soft uppercase">Bucket</legend>
            <div className="grid grid-cols-3 gap-2">
              {BUCKET_INFO.map((b) => {
                const on = draft.bucket === b.key
                return (
                  <button
                    key={b.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ bucket: b.key as Bucket })}
                    className={`h-12 rounded-[14px] bg-card text-[15px] ${on ? 'border-2 font-semibold' : 'border border-line'}`}
                    style={on ? { borderColor: `var(--color-${b.key})` } : undefined}
                  >
                    {b.name}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
        <p className="tabular text-center text-sm text-ink-soft" aria-live="polite">
          {result}
        </p>
        <PrimaryButton type="submit" disabled={draft.amount <= 0}>
          Save changes
        </PrimaryButton>
        <button
          type="button"
          onClick={() => (confirming ? onDelete(spend.id) : setConfirming(true))}
          className="-mt-2 min-h-11 self-center text-[15px] font-semibold text-over"
        >
          {spend.billId
            ? confirming
              ? `Yes, set ${spend.label} aside again`
              : 'Not paid yet? Move back to set aside'
            : confirming
              ? `Yes, delete ${formatCents(spend.amount)} ${spend.label}`
              : 'Delete this spend'}
        </button>
      </form>
    </Sheet>
  )
}
