import { useState } from 'react'
import { PrimaryButton, Screen } from '../components/ui'
import type { MonthEntry, RoughCheckIn as Rough } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'
import { monthTargets } from '../lib/plan'
import { ROUGH_ANSWERS, ROUGH_DEFAULT, roughLabel } from '../lib/rough'

interface Props {
  entry: MonthEntry
  /** Saves a change straight away, for a month that's already closed. */
  onChange: (rough: Rough) => void
  onBack: () => void
  /** Closes the month with these answers. */
  onClose: (rough: Rough) => void
  /** True when looking back at a month that's already closed. */
  alreadyClosed?: boolean
}

/**
 * Closing a month that wasn't logged. No numbers to type: a best guess for
 * each bucket, already set to "About right", so one tap is enough.
 */
export function RoughCheckIn({ entry, onChange, onBack, onClose, alreadyClosed = false }: Props) {
  const month = monthName(entry.month)
  // Answers stay on this screen until the month is closed, so backing out leaves the month as it was.
  const [rough, setRough] = useState<Rough>(entry.rough ?? ROUGH_DEFAULT)
  const pick = (next: Rough) => {
    setRough(next)
    if (alreadyClosed) onChange(next)
  }
  const targets = monthTargets(entry)

  return (
    <Screen>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Back" onClick={onBack} className="-ml-2.5 flex size-11 items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span className="text-sm text-ink-soft">{alreadyClosed ? 'Rough check-in' : `Close ${month}`}</span>
        <span className="w-8" />
      </div>

      <div className="flex flex-col gap-2.5">
        <h1 className="font-serif text-[28px] leading-[1.15] font-medium">Roughly, how did {month} go?</h1>
        <p className="leading-normal text-ink-soft">
          {alreadyClosed
            ? 'Your best guess for each bucket. Change it any time.'
            : "You didn't log much this month, so a best guess is all we need."}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {BUCKET_INFO.map((info) => (
          <div key={info.key} className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold">
                <span className={`size-3 rounded ${info.color}`} />
                {info.name}
              </span>
              <span className="tabular text-[13px] text-ink-soft">target {formatCents(targets[info.key])}</span>
            </div>
            <div role="group" aria-label={info.name} className="flex gap-1 rounded-[13px] bg-paper-deep p-1">
              {ROUGH_ANSWERS.map((answer) => {
                const on = rough[info.key] === answer
                return (
                  <button
                    key={answer}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick({ ...rough, [info.key]: answer })}
                    className={`h-[42px] flex-1 rounded-[10px] text-sm font-semibold transition-colors duration-300 ${on ? 'bg-ink text-card' : 'text-ink-soft'}`}
                  >
                    {roughLabel(info.key, answer)}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1" />
      {alreadyClosed && <p className="text-center text-sm text-ink-soft">Changes save as you make them.</p>}
      <PrimaryButton onClick={() => onClose(rough)}>{alreadyClosed ? 'Done' : `Close ${month}`}</PrimaryButton>
    </Screen>
  )
}
