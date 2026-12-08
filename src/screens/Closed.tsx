import { useEffect } from 'react'
import { Card, PrimaryButton, Screen } from '../components/ui'
import type { MonthEntry } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { bucketStatus, closingNote } from '../lib/closing'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'
import { checkMonth } from '../lib/plan'

interface Props {
  entry: MonthEntry
  onDone: () => void
}

export function Closed({ entry, onDone }: Props) {
  const check = checkMonth(entry)
  const month = monthName(entry.month)
  const short = new Date(Number(entry.month.slice(0, 4)), Number(entry.month.slice(5)) - 1).toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
  })
  const note = closingNote(check, entry.leftoverTo)

  useEffect(() => {
    // A tiny tap as the stamp lands, on phones that support it (most Android browsers).
    const t = window.setTimeout(() => navigator.vibrate?.(12), 350)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <Screen>
      <div className="h-6" />
      <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div
          aria-hidden="true"
          className="stamp flex size-[170px] flex-col items-center justify-center gap-1 rounded-full border-4 border-link text-[16px] font-semibold tracking-[0.16em] text-link shadow-[inset_0_0_0_7px_var(--color-paper),inset_0_0_0_9px_var(--color-link)]"
        >
          CLOSED
          <span className="font-serif text-[28px] font-semibold tracking-normal">{short}</span>
        </div>
        <div className="flex flex-col gap-2.5" aria-live="polite">
          <h1 className="font-serif text-[32px] leading-[1.15] font-medium">{month} is closed.</h1>
          <p className="text-[17px] text-ink">{note.headline}</p>
        </div>
        <Card className="flex w-full flex-col gap-3 p-[18px] text-left">
          {check.buckets.map((b) => {
            const info = BUCKET_INFO.find((i) => i.key === b.bucket)!
            return (
              <div key={b.bucket} className="flex items-center gap-3">
                <span className={`size-3 shrink-0 rounded ${info.color}`} />
                <span className="flex flex-1 flex-col leading-tight">
                  <b>{info.name}</b>
                  <span className="text-[13px] text-ink-soft">{bucketStatus(b)}</span>
                </span>
                <span className="tabular text-right text-sm">
                  <b className="font-serif text-[18px]">{formatCents(b.actual)}</b>
                  <br />
                  <span className="text-ink-soft">of {formatCents(b.target)}</span>
                </span>
                <span aria-label={b.hit ? 'Hit' : 'Missed'} className={`w-5 text-center font-bold ${b.hit ? 'text-future' : 'text-ink-soft'}`}>
                  {b.hit ? '✓' : '–'}
                </span>
              </div>
            )
          })}
        </Card>
        <p className="text-sm leading-normal text-ink-soft">{note.detail}</p>
      </section>
      <PrimaryButton onClick={onDone}>Done</PrimaryButton>
    </Screen>
  )
}
