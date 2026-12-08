import { useState } from 'react'
import { SplitBar } from '../components/SplitBar'
import { Tabs, type Tab } from '../components/Tabs'
import { ThisMonth } from '../components/ThisMonth'
import { Card, Eyebrow, PrimaryButton, Screen, TextButton } from '../components/ui'
import { summarize, type LeftoverRule, type MonthEntry, type RecurringItem, type Split } from '../lib/budget'
import { insightFor } from '../lib/insights'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'

interface Props {
  /** Closed months, newest first. Never empty. */
  closed: MonthEntry[]
  recurring: RecurringItem[]
  plan: Split
  leftoverRule: LeftoverRule
  /** This calendar month and its plan, if made. */
  currentKey: string
  current?: MonthEntry
  onPlan: () => void
  checkInKey: string
  /** True when the month to check in has ended, so it's time to close it. */
  checkInDue: boolean
  checkInStarted: boolean
  onCheckIn: () => void
  onMoveToSavings: (month: string, cents: number) => void
  backupDue: boolean
  onTab: (tab: Tab) => void
}

const bars = [
  { key: 'needs', name: 'Needs', color: 'bg-needs' },
  { key: 'future', name: 'Future you', color: 'bg-future' },
  { key: 'wants', name: 'Wants', color: 'bg-wants' },
] as const

export function Dashboard(props: Props) {
  const { closed, recurring, plan, leftoverRule, checkInKey, checkInDue, checkInStarted } = props
  const [selected, setSelected] = useState(closed[0].month)
  const [dismissed, setDismissed] = useState<string[]>([])

  const index = Math.max(0, closed.findIndex((m) => m.month === selected))
  const entry = closed[index]
  const previous = closed[index + 1]
  const s = summarize(entry, leftoverRule)
  const insight = insightFor(entry, previous, recurring, plan, leftoverRule)
  const showInsight = !dismissed.includes(entry.month)

  const heroLabel = s.leftover < 0 ? 'Short this month' : leftoverRule === 'wants' ? 'Yours to spend' : 'Extra to savings'
  const notes: Record<(typeof bars)[number]['key'], string> = {
    needs: formatCents(s.needs),
    future: formatCents(s.future),
    wants: leftoverRule === 'wants' && s.leftover > 0 ? 'incl. leftover' : formatCents(s.wants),
  }

  return (
    <Screen>
      <header className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <SplitBar split={plan} height={12} className="w-9" label="Tally" />
          <h1 className="font-serif text-[22px] font-semibold">Tally</h1>
        </div>
        <label className="relative flex h-10 items-center rounded-full border border-line bg-card pr-8 pl-3.5 text-sm font-semibold">
          <span className="sr-only">Month</span>
          <select
            value={entry.month}
            onChange={(e) => setSelected(e.target.value)}
            className="appearance-none bg-transparent"
          >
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
      </header>

      {(checkInDue || checkInStarted) && (
        <Card className="flex flex-col gap-3 p-[18px]">
          <span className="leading-snug">
            <b>{checkInStarted ? `Closing ${monthName(checkInKey)} is in progress.` : `${monthName(checkInKey)} is over. Time to check how it went.`}</b>
            <br />
            <span className="text-sm text-ink-soft">A few minutes. Most numbers are already filled in.</span>
          </span>
          <PrimaryButton className="h-12" onClick={props.onCheckIn}>
            {checkInStarted ? `Continue closing ${monthName(checkInKey)}` : `Close ${monthName(checkInKey)}`}
          </PrimaryButton>
        </Card>
      )}

      <ThisMonth monthKey={props.currentKey} entry={props.current} onPlan={props.onPlan} />

      <h2 className="pt-3 font-serif text-[22px] font-medium">How {monthName(entry.month)} went</h2>

      <Card className="flex flex-col gap-1 p-5">
        <Eyebrow>{heroLabel}</Eyebrow>
        <span className="tabular font-serif text-[60px] leading-[1.05] font-medium tracking-[-0.02em]">
          {formatCents(Math.abs(s.leftover))}
        </span>
        <span className="text-sm text-ink-soft">
          {monthName(entry.month)}'s {s.leftover < 0 ? 'shortfall' : 'leftover'} · income {formatCents(entry.income)}
        </span>
      </Card>

      <Card className="flex flex-col gap-3.5 px-5 py-[18px]">
        <div className="flex justify-between text-[13px] tracking-[0.12em] text-ink-soft uppercase">
          <span>This month vs your plan</span>
          <span>of {formatCents(entry.income)}</span>
        </div>
        {bars.map((b) => (
          <div key={b.key} className="flex flex-col gap-1.5">
            <div className="flex justify-between text-sm">
              <span>
                <b>{b.name}</b> <span className="text-ink-soft">{notes[b.key]}</span>
              </span>
              <span className="tabular">
                <b>{s.percent[b.key]}%</b> <span className="text-ink-soft">/ {plan[b.key]}%</span>
              </span>
            </div>
            <div
              role="img"
              aria-label={`${b.name}: ${s.percent[b.key]}% of income, plan ${plan[b.key]}%`}
              className="relative h-2.5 rounded-full bg-line"
            >
              <div className={`h-2.5 rounded-full ${b.color}`} style={{ width: `${Math.min(s.percent[b.key], 100)}%` }} />
              <div className="absolute -top-1 h-[18px] w-0.5 bg-ink" style={{ left: `${plan[b.key]}%` }} />
            </div>
          </div>
        ))}
      </Card>

      {showInsight && (
        <div className="flex flex-col gap-3 rounded-[var(--radius-card)] bg-paper-deep px-5 py-[18px]">
          <p className="leading-normal">{insight.text}</p>
          {insight.action && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  props.onMoveToSavings(entry.month, insight.action!.moveToSavings)
                  setDismissed([...dismissed, entry.month])
                }}
                className="h-11 flex-1 rounded-xl border border-ink bg-card text-[15px] font-semibold"
              >
                {insight.action.label}
              </button>
              <button
                type="button"
                onClick={() => setDismissed([...dismissed, entry.month])}
                className="h-11 px-3.5 text-[15px] font-medium text-ink-soft"
              >
                Not now
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex-1" />
      {!checkInDue && !checkInStarted && (
        <p className="text-center text-sm text-ink-soft">
          When {monthName(checkInKey)} ends, you'll check how it went.{' '}
          <TextButton inline onClick={props.onCheckIn}>
            Close it early
          </TextButton>
        </p>
      )}
      {props.backupDue && (
        <p className="text-center text-sm text-ink-soft">
          Your budget lives only on this phone.{' '}
          <TextButton inline onClick={() => props.onTab('settings')}>
            Save a copy
          </TextButton>
        </p>
      )}
      <Tabs current="home" onChange={props.onTab} />
    </Screen>
  )
}
