import { LineChart } from '../components/LineChart'
import { Tabs, type Tab } from '../components/Tabs'
import { Card, Screen } from '../components/ui'
import { summarize, type LeftoverRule, type MonthEntry, type Split } from '../lib/budget'
import { chartPoints, historyLine } from '../lib/history'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'

interface Props {
  /** Closed months, newest first. */
  closed: MonthEntry[]
  plan: Split
  leftoverRule: LeftoverRule
  onOpenMonth: (month: string) => void
  onTab: (tab: Tab) => void
}

export function History({ closed, plan, leftoverRule, onOpenMonth, onTab }: Props) {
  const points = chartPoints(closed, leftoverRule)

  return (
    <Screen>
      <div className="flex flex-col gap-1.5 pt-1.5">
        <h1 className="font-serif text-[28px] leading-[1.15] font-medium">Your months</h1>
        <p className="text-sm text-ink-soft">{historyLine(closed, plan, leftoverRule)}</p>
      </div>

      <Card className="px-5 py-[18px]">
        {points.length >= 2 ? (
          <LineChart points={points} />
        ) : (
          <p className="text-sm leading-normal text-ink-soft">Your chart appears after you close your second month.</p>
        )}
      </Card>

      <Card className="flex flex-col px-[18px]">
        {closed.map((m) => {
          const s = summarize(m, leftoverRule)
          return (
            <button
              key={m.month}
              type="button"
              onClick={() => onOpenMonth(m.month)}
              className="flex min-h-[52px] items-center gap-3 border-b border-line text-left last:border-b-0"
            >
              <span className="flex-1 font-semibold">{monthName(m.month, true)}</span>
              <span className="text-[13px] text-ink-soft">saved {formatCents(m.savings + m.investments)}</span>
              <span className="tabular min-w-14 text-right font-serif text-[17px]">
                {s.leftover < 0 ? `−${formatCents(-s.leftover)}` : formatCents(s.leftover)}
              </span>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="text-ink-soft">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )
        })}
      </Card>
      <p className="text-center text-[13px] text-ink-soft">Tap a month to see it or fix a number.</p>

      <div className="flex-1" />
      <Tabs current="history" onChange={onTab} />
    </Screen>
  )
}
