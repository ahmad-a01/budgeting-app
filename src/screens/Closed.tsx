import { useEffect } from 'react'
import { Card, PrimaryButton, Screen } from '../components/ui'
import { summarize, type LeftoverRule, type MonthEntry, type Split } from '../lib/budget'
import { closingNote } from '../lib/closing'
import { monthName } from '../lib/month'

interface Props {
  entry: MonthEntry
  plan: Split
  leftoverRule: LeftoverRule
  onDone: () => void
}

const buckets = [
  { key: 'needs', name: 'Needs', color: 'bg-needs' },
  { key: 'future', name: 'Future', color: 'bg-future' },
  { key: 'wants', name: 'Wants', color: 'bg-wants' },
] as const

export function Closed({ entry, plan, leftoverRule, onDone }: Props) {
  const s = summarize(entry, leftoverRule)
  const month = monthName(entry.month)
  const short = new Date(Number(entry.month.slice(0, 4)), Number(entry.month.slice(5)) - 1).toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
  })
  const note = closingNote(s, plan, leftoverRule, month)

  useEffect(() => {
    // A tiny tap as the stamp lands, on phones that support it (most Android browsers).
    const t = window.setTimeout(() => navigator.vibrate?.(12), 350)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <Screen>
      <div className="h-11" />
      <section className="flex flex-1 flex-col items-center justify-center gap-7 text-center">
        <div
          aria-hidden="true"
          className="stamp flex size-[190px] flex-col items-center justify-center gap-1 rounded-full border-4 border-link text-[17px] font-semibold tracking-[0.16em] text-link shadow-[inset_0_0_0_7px_var(--color-paper),inset_0_0_0_9px_var(--color-link)]"
        >
          CLOSED
          <span className="font-serif text-[30px] font-semibold tracking-normal">{short}</span>
        </div>
        <div className="flex flex-col gap-2.5" aria-live="polite">
          <h1 className="font-serif text-[32px] leading-[1.15] font-medium">{month} is closed.</h1>
          <p className="text-[17px] text-ink">{note.headline}</p>
        </div>
        <Card className="flex w-full gap-4 p-[18px] text-left">
          {buckets.map((b) => (
            <div key={b.key} className="flex flex-1 flex-col gap-1">
              <div className={`h-1.5 rounded-full ${b.color}`} />
              <b className="font-serif text-[22px] font-medium">{s.percent[b.key]}%</b>
              <span className="text-[13px] text-ink-soft">
                {b.name} · plan {plan[b.key]}%
              </span>
            </div>
          ))}
        </Card>
        <p className="text-sm leading-normal text-ink-soft">{note.detail}</p>
      </section>
      <PrimaryButton onClick={onDone}>Done</PrimaryButton>
    </Screen>
  )
}
