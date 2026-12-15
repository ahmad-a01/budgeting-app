import { useState } from 'react'
import type { RecurringItem } from '../lib/budget'
import { formatCents, type Cents } from '../lib/money'
import { AmountInput } from './AmountInput'
import { Sheet } from './Sheet'
import { PrimaryButton } from './ui'

interface Props {
  item: RecurringItem
  /** The bucket it's set aside in, "Needs" or "Wants". */
  bucketName: string
  /** This month's amount for the bill. */
  amount: Cents
  month: string
  onSave: (amount: Cents) => void
  onClose: () => void
}

/** Correct one bill for this month, such as when an estimated bill arrives. */
export function EditBillSheet({ item, bucketName, amount, month, onSave, onClose }: Props) {
  const [value, setValue] = useState(amount)
  const diff = value - amount
  return (
    <Sheet title={item.name} onClose={onClose}>
      <form
        className="flex flex-col gap-[18px]"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(value)
        }}
      >
        <AmountInput
          label={`${month}'s bill`}
          value={value}
          onChange={setValue}
          hint={item.varies ? `Your estimate was ${formatCents(amount)}. Enter the real amount once the bill comes.` : 'Only changes this month.'}
        />
        <p className="tabular min-h-6 text-center text-[15px]" aria-live="polite">
          {diff === 0 ? '' : diff < 0 ? `${bucketName} gets ${formatCents(-diff)} back.` : `${bucketName} has ${formatCents(diff)} less to spend.`}
        </p>
        <PrimaryButton type="submit">Save</PrimaryButton>
      </form>
    </Sheet>
  )
}
