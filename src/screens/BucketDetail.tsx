import { useState } from 'react'
import { EditBillSheet } from '../components/EditBillSheet'
import { EditSpendSheet } from '../components/EditSpendSheet'
import { PayBillSheet } from '../components/PayBillSheet'
import { Card, PrimaryButton, Screen } from '../components/ui'
import { billBucket, type Bucket, type MonthEntry, type RecurringItem, type Spend } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'
import { dayLabel, isEstimate, isPaid, leftFor, spendsIn } from '../lib/spends'

const nameOf = (b: Bucket) => BUCKET_INFO.find((i) => i.key === b)!.name

interface Props {
  entry: MonthEntry
  bucket: Bucket
  recurring: RecurringItem[]
  onLog: (bucket: Bucket) => void
  onBack: () => void
  /** Saving or deleting a spend, from the edit panel. */
  onSaveSpend: (spend: Spend) => void
  onDeleteSpend: (id: string) => void
  onSetBill: (id: string, amount: number) => void
  /** Log a set-aside bill as paid, for this amount. */
  onPayBill: (item: RecurringItem, amount: number) => void
  /** Offer to cover a bucket that went over. */
  onCover: (bucket: Bucket) => void
}

/**
 * One bucket, opened up: what's left at the top, then where it went. For
 * Needs, the bills set aside come first, then everything logged.
 */
export function BucketDetail({ entry, bucket, recurring, onLog, onBack, onSaveSpend, onDeleteSpend, onSetBill, onPayBill, onCover }: Props) {
  const info = BUCKET_INFO.find((b) => b.key === bucket)!
  const b = leftFor(entry)[bucket]
  const spends = spendsIn(entry, bucket)
  const allBills = recurring.filter((r) => entry.bills[r.id] !== undefined && billBucket(entry, r.id) === bucket)
  const setAsideTitle = bucket === 'wants' ? 'Set aside for subscriptions' : 'Set aside for bills'
  const heldClass = bucket === 'wants' ? 'held-wants' : 'held'
  const bills = allBills.filter((r) => !isPaid(entry, r.id))
  const [editing, setEditing] = useState<Spend | null>(null)
  const [bill, setBill] = useState<RecurringItem | null>(null)
  /** An estimated bill being logged, to check the real amount first. */
  const [paying, setPaying] = useState<RecurringItem | null>(null)
  /** The bill just logged, so a stray tap can be undone. */
  const [justPaid, setJustPaid] = useState<RecurringItem | null>(null)
  const pay = (item: RecurringItem, amount: number) => {
    onPayBill(item, amount)
    setJustPaid(item)
  }
  const undo = () => {
    const spend = justPaid && entry.spends.find((s) => s.billId === justPaid.id)
    if (spend) onDeleteSpend(spend.id)
    setJustPaid(null)
  }
  const savings = bucket === 'future'
  const over = b.left < 0 && !savings
  const pct = (c: number) => (b.target > 0 ? Math.min((c / b.target) * 100, 100) : 0)
  const month = monthName(entry.month)
  // Covers in and out of this bucket, in words: "$20 covered from Needs", "$20 moved to Wants".
  const coverNotes = entry.covers.flatMap((c) =>
    c.to === bucket ? [`${formatCents(c.amount)} covered from ${nameOf(c.from)}`] : c.from === bucket ? [`${formatCents(c.amount)} moved to ${nameOf(c.to)}`] : [],
  )

  return (
    <Screen>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Back" onClick={onBack} className="-ml-2.5 flex size-11 items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span className="text-sm text-ink-soft">{month}</span>
        <span className="w-8" />
      </div>

      <section className="flex flex-col gap-2">
        <span className="flex items-center gap-2 font-semibold">
          <span className={`size-3 rounded ${info.color}`} />
          {info.name}
        </span>
        <h1 className="tabular font-serif text-[44px] leading-none font-medium">
          <span className={over ? 'text-over' : ''}>{over ? `−${formatCents(-b.left)}` : formatCents(savings ? Math.max(b.left, 0) : b.left)}</span>{' '}
          <span className={`font-sans text-[17px] font-normal ${over ? 'font-semibold text-over' : 'text-ink-soft'}`}>
            {over ? 'over' : savings ? 'still to put away' : 'left to spend'}
          </span>
        </h1>
        <div className="flex h-3 overflow-hidden rounded-full bg-line shadow-[inset_0_1px_2px_rgba(42,36,32,0.15)]">
          {b.reserved > 0 && <div className={heldClass} style={{ width: `${pct(b.reserved)}%` }} />}
          <div className={over ? 'flex-1 bg-over' : info.color} style={over ? undefined : { width: `${pct(b.spent)}%` }} />
        </div>
        <div className="tabular flex flex-wrap gap-x-3.5 gap-y-1 text-[13px] text-ink-soft">
          {b.reserved > 0 && (
            <span className="flex items-center gap-1.5">
              <span className={`${heldClass} size-2.5 rounded-[3px]`} />
              {bucket === 'wants' ? 'Subscriptions' : 'Bills'} {formatCents(b.reserved)}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className={`size-2.5 rounded-[3px] ${info.color}`} />
            {savings ? 'Put away' : 'Spent'} {formatCents(b.spent)}
          </span>
          <span>Target {formatCents(b.target)}</span>
          {coverNotes.map((n, i) => (
            <span key={i}>{n}</span>
          ))}
        </div>
        {over && (
          <button type="button" onClick={() => onCover(bucket)} className="min-h-11 self-start text-[15px] font-semibold text-link">
            Cover it from another bucket
          </button>
        )}
      </section>

      {allBills.length > 0 && (
        <section className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-[19px] font-medium">{setAsideTitle}</h2>
            {bills.length > 0 && <span className="text-[13px] text-ink-soft">Paid one? Log it</span>}
          </div>
          {justPaid && (
            <p className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] bg-ink px-4 py-2 text-[15px] text-card" role="status">
              <span>{justPaid.name} logged as paid.</span>
              <button type="button" onClick={undo} className="min-h-10 font-semibold underline underline-offset-2">
                Undo
              </button>
            </p>
          )}
          {bills.length === 0 ? (
            <p className="rounded-[var(--radius-card)] bg-paper-deep px-[18px] py-4 text-[15px] text-ink-soft">{bucket === 'wants' ? 'All your subscriptions are paid' : 'All your bills are paid'} for {month}.</p>
          ) : (
            <Card className="tabular px-[18px] py-1">
              <ul>
                {bills.map((item) => {
                  const estimate = isEstimate(entry, item)
                  const amount = entry.bills[item.id]
                  return (
                    <li key={item.id} className="flex items-center gap-2 border-b border-line last:border-b-0">
                      <button
                        type="button"
                        aria-label={`${item.name}, ${formatCents(amount)} set aside${estimate ? ', an estimate' : ''}. Change the amount`}
                        onClick={() => setBill(item)}
                        className="flex min-h-14 flex-1 items-center justify-between gap-3 py-1.5 text-left"
                      >
                        <span className="flex flex-col leading-tight">
                          <span>
                            {item.name}{' '}
                            {estimate && <span className="rounded-full bg-paper-deep px-2 py-0.5 text-xs text-ink-soft">estimate</span>}
                          </span>
                          {estimate && <span className="text-[13px] font-semibold text-link">Update when the bill comes</span>}
                        </span>
                        <b>{formatCents(amount)}</b>
                      </button>
                      <button
                        type="button"
                        aria-label={`Log ${item.name} as paid`}
                        onClick={() => (estimate ? setPaying(item) : pay(item, amount))}
                        className="-mr-1 h-9 shrink-0 rounded-full border border-ink px-3.5 text-sm font-semibold"
                      >
                        Log it
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Card>
          )}
        </section>
      )}

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-[19px] font-medium">{savings ? 'Put away so far' : 'Spent so far'}</h2>
          {spends.length > 0 && <span className="text-[13px] text-ink-soft">Tap one to change it</span>}
        </div>
        {spends.length === 0 ? (
          <p className="rounded-[var(--radius-card)] bg-paper-deep px-[18px] py-4 text-[15px] text-ink-soft">
            {savings ? 'Nothing logged yet. Log each time you move money to savings or investments.' : 'Nothing logged yet.'}
          </p>
        ) : (
          <Card className="tabular px-[18px] py-1">
            <ul>
              {spends.map((s) => (
                <li key={s.id} className="border-b border-line last:border-b-0">
                  <button type="button" onClick={() => setEditing(s)} className="flex min-h-14 w-full items-center justify-between gap-3 py-1.5 text-left">
                    <span className="flex flex-col leading-tight">
                      <span>{s.label}</span>
                      <span className="text-[13px] text-ink-soft">
                        {dayLabel(s.day)}
                        {s.billId && (bucket === 'wants' ? ' · Subscription paid' : ' · Bill paid')}
                      </span>
                    </span>
                    <b>{formatCents(s.amount)}</b>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <div className="flex-1" />
      <PrimaryButton onClick={() => onLog(bucket)} className="sticky bottom-[max(16px,env(safe-area-inset-bottom))] flex items-center justify-center gap-2">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        {savings ? 'Log money put away' : `Log a ${info.name} spend`}
      </PrimaryButton>

      {editing && (
        <EditSpendSheet
          entry={entry}
          spend={editing}
          onClose={() => setEditing(null)}
          onSave={(s) => {
            onSaveSpend(s)
            setEditing(null)
          }}
          onDelete={(id) => {
            onDeleteSpend(id)
            setEditing(null)
          }}
        />
      )}
      {paying && (
        <PayBillSheet
          item={paying}
          bucketName={info.name}
          amount={entry.bills[paying.id]}
          onClose={() => setPaying(null)}
          onPay={(amount) => {
            pay(paying, amount)
            setPaying(null)
          }}
        />
      )}
      {bill && (
        <EditBillSheet
          item={bill}
          bucketName={info.name}
          amount={entry.bills[bill.id]}
          month={month}
          onClose={() => setBill(null)}
          onSave={(amount) => {
            onSetBill(bill.id, amount)
            setBill(null)
          }}
        />
      )}
    </Screen>
  )
}
