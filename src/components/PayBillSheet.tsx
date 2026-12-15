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
  /** What's set aside for it this month: the estimate. */
  amount: Cents
  onPay: (amount: Cents) => void
  onClose: () => void
}

/**
 * Log an estimated bill as paid. It starts at the estimate, so if the bill
 * matched it's one tap; if not, type the real amount first.
 */
export function PayBillSheet({ item, bucketName, amount, onPay, onClose }: Props) {
  const [value, setValue] = useState(amount)
  const diff = value - amount
  return (
    <Sheet title={`Log ${item.name}`} onClose={onClose}>
      <form
        className="flex flex-col gap-[18px]"
        onSubmit={(e) => {
          e.preventDefault()
          if (value > 0) onPay(value)
        }}
      >
        <AmountInput label="What did it come to?" value={value} onChange={setValue} hint={`You set aside ${formatCents(amount)}. If that was right, just log it.`} />
        <p className="tabular min-h-6 text-center text-[15px]" aria-live="polite">
          {diff === 0 ? '' : diff < 0 ? `${bucketName} gets ${formatCents(-diff)} back.` : `${bucketName} has ${formatCents(diff)} less to spend.`}
        </p>
        <PrimaryButton type="submit" disabled={value <= 0}>
          {value > 0 ? `Log ${formatCents(value)}` : 'Log it'}
        </PrimaryButton>
      </form>
    </Sheet>
  )
}
