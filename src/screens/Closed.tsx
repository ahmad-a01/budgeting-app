import { useEffect, useState, type CSSProperties } from 'react'
import { Confetti } from '../components/Confetti'
import { Card, PrimaryButton, Screen } from '../components/ui'
import type { MonthEntry } from '../lib/budget'
import { closingNote, hitsLine, savingsWin } from '../lib/closing'
import { after } from '../lib/motion'
import { monthName } from '../lib/month'
import { checkMonth } from '../lib/plan'
import { roughSummary } from '../lib/rough'
import type { BackupReminder } from '../lib/storage'

interface Props {
  entry: MonthEntry
  /** The closed month before this one, for the savings win. */
  previous?: MonthEntry
  reminder: BackupReminder
  onReflect: (reflection: string) => void
  onSaveCopy: () => void
  onDone: () => void
}

const NEXT_ASK: Record<BackupReminder, string> = {
  daily: "We'll ask again tomorrow. Change it in Settings.",
  weekly: "We'll ask again next week. Change it in Settings.",
  monthly: "We'll ask again next month. Change it in Settings.",
  quarterly: "We'll ask again in 3 months. Change it in Settings.",
  off: 'Reminders are off. Change it in Settings.',
}

/**
 * The month is closed, on one screen: a little celebration, the one number
 * worth celebrating, an optional line about what felt good, and a copy.
 */
export function Closed({ entry, previous, reminder, onReflect, onSaveCopy, onDone }: Props) {
  const check = checkMonth(entry)
  const month = monthName(entry.month)
  const note = closingNote(check, entry.leftoverTo)
  const win = savingsWin(entry, previous)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    // A tiny tap as the stamp lands, on phones that support it (most Android browsers).
    const t = window.setTimeout(() => navigator.vibrate?.(12), 350)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <Screen>
      <Confetti />
      <section className="flex flex-col items-center gap-3 pt-6 text-center" aria-live="polite">
        <span
          className="stamp rounded-xl border-[3px] border-needs px-4 py-2 font-serif text-[20px] font-semibold text-needs"
          style={{ '--tilt': '-5deg' } as CSSProperties}
        >
          {month}, closed
        </span>
        <h1 className="rise mt-2 font-serif text-[28px] leading-[1.15] font-medium" style={after(450)}>
          {entry.rough ? 'A rough check-in counts too.' : (win ?? note.headline)}
        </h1>
        <p className="rise text-[15px] leading-normal text-ink-soft" style={after(650)}>
          {entry.rough ? roughSummary(entry.rough) : win ? `${hitsLine(check)} ${note.detail}` : note.detail}
        </p>
      </section>

      <label className="rise flex flex-col gap-2" style={after(850)}>
        <span className="text-sm font-semibold">
          What felt good this month? <span className="font-normal text-ink-soft">Optional</span>
        </span>
        <textarea
          rows={2}
          maxLength={140}
          value={entry.reflection ?? ''}
          onChange={(e) => onReflect(e.target.value)}
          placeholder="Dinner with friends every Friday, and still saved more."
          className="resize-none rounded-[14px] border border-line bg-card px-3.5 py-3 text-[15px] leading-snug placeholder:text-ink-soft/70"
        />
      </label>

      <div className="rise" style={after(1050)}>
        <Card className="flex flex-col gap-2.5 p-4">
          <span className="leading-snug">
            <b>Keep a copy, just in case</b>
            <br />
            <span className="text-sm text-ink-soft">Your budget lives only on this phone. A copy brings it all back if you ever lose it.</span>
          </span>
          {saved ? (
            <p role="status" className="py-2 text-center text-[15px] font-semibold text-future">
              Copy saved. Keep it somewhere safe.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                onSaveCopy()
                setSaved(true)
              }}
              className="h-[46px] rounded-xl border-[1.5px] border-ink text-[15px] font-semibold"
            >
              Save a copy
            </button>
          )}
          <span className="text-center text-xs text-ink-soft">{NEXT_ASK[reminder]}</span>
        </Card>
      </div>

      <div className="flex-1" />
      <PrimaryButton onClick={onDone}>Done</PrimaryButton>
    </Screen>
  )
}
