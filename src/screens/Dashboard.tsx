import { useState } from 'react'
import { Tabs, type Tab } from '../components/Tabs'
import { ThisMonth } from '../components/ThisMonth'
import { Card, Eyebrow, PrimaryButton, Screen, TextButton } from '../components/ui'
import { Wordmark } from '../components/Wordmark'
import type { Bucket, MonthEntry, RecurringItem } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { bucketStatus } from '../lib/closing'
import { insightFor } from '../lib/insights'
import { formatCents } from '../lib/money'
import { isPlanned, monthName } from '../lib/month'
import { checkMonth } from '../lib/plan'
import { roughLabel } from '../lib/rough'

interface Props {
  /** Closed months, newest first. Never empty. */
  closed: MonthEntry[]
  recurring: RecurringItem[]
  /** This calendar month and its plan, if made. */
  currentKey: string
  current?: MonthEntry
  onPlan: () => void
  checkInKey: string
  /** True when the month to close has ended, so it's time to close it. */
  checkInDue: boolean
  onCheckIn: () => void
  /** True when a copy is due under the reminder setting. */
  backupDue: boolean
  /** "never", "34 days ago": how old the last copy is. */
  backupAge: string
  onSaveCopy: () => void
  onBackupLater: () => void
  onTab: (tab: Tab) => void
  onLog: () => void
  onOpenBucket?: (bucket: Bucket) => void
  today: Date
}

/**
 * Home once a month has been closed. Top to bottom: anything due, this
 * month's targets, then how a closed month went against its plan.
 */
export function Dashboard(props: Props) {
  const { closed, recurring, checkInKey, checkInDue } = props
  const [selected, setSelected] = useState(closed[0].month)

  const index = Math.max(0, closed.findIndex((m) => m.month === selected))
  const entry = closed[index]
  const check = checkMonth(entry)
  const insight = insightFor(entry, closed[index + 1], recurring)
  const leftoverLine =
    check.leftover < 0
      ? `${formatCents(-check.leftover)} short`
      : check.leftover === 0
        ? 'Nothing left over'
        : `${formatCents(check.leftover)} left over, ${entry.leftoverTo === 'wants' ? 'yours to enjoy' : 'to savings'}`

  return (
    <Screen>
      <header className="flex items-center gap-2.5 pt-1">
        <h1>
          <Wordmark size={24} />
        </h1>
      </header>

      {checkInDue && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <span className="leading-snug">
            <b>{monthName(checkInKey)} is over. Time to check how it went.</b>
            <br />
            <span className="text-sm text-ink-soft">A few minutes. Most numbers are already filled in.</span>
          </span>
          <PrimaryButton className="h-12" onClick={props.onCheckIn}>
            Close {monthName(checkInKey)}
          </PrimaryButton>
        </Card>
      )}

      {props.backupDue && !checkInDue && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <span className="leading-snug">
            <b>Keep a copy of your budget</b>
            <br />
            <span className="text-sm text-ink-soft">
              {props.backupAge === 'never'
                ? "It lives only on this phone. A copy keeps it safe if you switch phones or clear your browser."
                : `Your last copy was ${props.backupAge}. It only takes a second.`}
            </span>
          </span>
          <div className="flex gap-2">
            <button type="button" onClick={props.onSaveCopy} className="h-11 flex-1 rounded-xl border border-ink bg-card text-[15px] font-semibold">
              Save a copy
            </button>
            <button type="button" onClick={props.onBackupLater} className="h-11 px-4 text-[15px] font-medium text-ink-soft">
              Later
            </button>
          </div>
        </Card>
      )}

      {isPlanned(props.current) && props.current.tracking === 'logs' && !props.current.closedAt && (
        <h2 className="-mb-1 font-serif text-[22px] font-medium">What's left in {monthName(props.currentKey)}</h2>
      )}
      <ThisMonth
        monthKey={props.currentKey}
        entry={props.current}
        onPlan={props.onPlan}
        onLog={props.onLog}
        onOpenBucket={props.onOpenBucket}
        today={props.today}
      />

      <div className="flex items-center justify-between pt-3">
        <h2 className="font-serif text-[22px] font-medium">How it went</h2>
        <label className="relative flex h-10 items-center rounded-full border border-line bg-card pr-8 pl-3.5 text-sm font-semibold">
          <span className="sr-only">Month</span>
          <select value={entry.month} onChange={(e) => setSelected(e.target.value)} className="appearance-none bg-transparent">
            {closed.map((m) => (
              <option key={m.month} value={m.month}>
                {monthName(m.month, true)}
              </option>
            ))}
          </select>
          <svg aria-hidden="true" className="pointer-events-none absolute right-3" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </label>
      </div>

      <Card className="flex flex-col gap-4 px-5 py-[18px]">
        <div className="flex flex-col gap-1">
          <Eyebrow>{monthName(entry.month)} vs its plan</Eyebrow>
          <span className="font-serif text-[30px] leading-tight font-medium">
            {entry.rough ? 'Rough check-in' : check.hits === 3 ? 'All 3 targets hit' : `${check.hits} of 3 targets hit`}
          </span>
          <span className="text-sm text-ink-soft">
            {entry.rough ? 'A best guess, not logged' : leftoverLine} · income {formatCents(entry.income)}
          </span>
        </div>
        {entry.rough &&
          BUCKET_INFO.map((info) => (
            <div key={info.key} className="flex items-center gap-3 text-sm">
              <span className={`size-3 shrink-0 rounded ${info.color}`} />
              <b className="flex-1">{info.name}</b>
              <span>{roughLabel(info.key, entry.rough![info.key])}</span>
              <span className="tabular text-ink-soft">of {formatCents(check.buckets.find((b) => b.bucket === info.key)!.target)}</span>
            </div>
          ))}
        {!entry.rough && check.buckets.map((b) => {
          const info = BUCKET_INFO.find((i) => i.key === b.bucket)!
          // The bar's full width is whichever is bigger, actual or target, so going over is visible.
          const scale = Math.max(b.actual, b.target, 1)
          return (
            <div key={b.bucket} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span>
                  <b>{info.name}</b> <span className="text-ink-soft">{bucketStatus(b)}</span>
                </span>
                <span className="tabular">
                  <b>{formatCents(b.actual)}</b> <span className="text-ink-soft">/ {formatCents(b.target)}</span>
                </span>
              </div>
              <div
                role="img"
                aria-label={`${info.name}: ${formatCents(b.actual)} of ${formatCents(b.target)} target. ${bucketStatus(b)}.`}
                className="relative h-2.5 rounded-full bg-line"
              >
                <div className={`h-2.5 rounded-full ${info.color}`} style={{ width: `${(b.actual / scale) * 100}%` }} />
                <div className="absolute -top-1 h-[18px] w-0.5 bg-ink" style={{ left: `calc(${(b.target / scale) * 100}% - 1px)` }} />
              </div>
            </div>
          )
        })}
        {!entry.rough && <p className="text-[13px] text-ink-soft">The dark line is the target.</p>}
      </Card>

      <div className="rounded-[var(--radius-card)] bg-paper-deep px-5 py-[18px]">
        <p className="leading-normal">{insight}</p>
      </div>

      <div className="flex-1" />
      {!checkInDue && !props.current?.closedAt && (
        <p className="text-center text-sm text-ink-soft">
          When {monthName(checkInKey)} ends, you'll check how it went.{' '}
          <TextButton inline onClick={props.onCheckIn}>
            Close it early
          </TextButton>
        </p>
      )}
      <Tabs current="home" onChange={props.onTab} />
    </Screen>
  )
}
