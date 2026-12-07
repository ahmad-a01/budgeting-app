import { SplitBar } from '../components/SplitBar'
import { Card, Eyebrow, PrimaryButton, Screen, TextButton } from '../components/ui'
import { summarize, type LeftoverRule, type MonthEntry, type Split } from '../lib/budget'
import { formatCents } from '../lib/money'
import { monthName } from '../lib/month'

interface Props {
  split: Split
  leftoverRule: LeftoverRule
  checkInKey: string
  draft?: MonthEntry
  onCheckIn: () => void
  onEditSetup: () => void
}

/** Home before the first month is closed. After that, the dashboard takes over. */
export function Home({ split, leftoverRule, checkInKey, draft, onCheckIn, onEditSetup }: Props) {
  const month = monthName(checkInKey)
  const started = draft && draft.income > 0
  const s = draft ? summarize(draft, leftoverRule) : undefined

  return (
    <Screen>
      <header className="flex items-center gap-2.5 pt-2">
        <SplitBar split={split} height={14} className="w-11" label="Tally" />
        <span className="font-serif text-2xl font-semibold">Tally</span>
      </header>
      <section className="flex flex-1 flex-col justify-center gap-6">
        <h1 className="font-serif text-[34px] leading-[1.15] font-medium">
          {started ? `${month} is in progress.` : `Ready to close ${month}?`}
        </h1>
        <p className="leading-normal text-ink-soft">
          {started
            ? 'Your numbers are saved. Pick up where you left off any time.'
            : 'It takes about 3 minutes. Most numbers are already filled in.'}
        </p>
        {started && s && (
          <Card className="flex flex-col gap-4 p-5">
            <Eyebrow>{month} so far</Eyebrow>
            <SplitBar split={s.percent} height={14} />
            <div className="flex justify-between text-sm">
              <span>
                <b>{s.percent.needs}%</b> needs
              </span>
              <span>
                <b>{s.percent.future}%</b> future
              </span>
              <span>
                <b>{s.percent.wants}%</b> wants
              </span>
            </div>
            <div className="h-px bg-line" />
            <div className="flex justify-between">
              <span>{s.leftover < 0 ? 'Short this month' : leftoverRule === 'wants' ? 'Yours to spend' : 'Extra to savings'}</span>
              <b className="tabular font-serif text-xl">{formatCents(Math.abs(s.leftover))}</b>
            </div>
          </Card>
        )}
      </section>
      <div className="flex flex-col items-center gap-1">
        <PrimaryButton onClick={onCheckIn}>{started ? `Continue ${month} check-in` : `Start ${month} check-in`}</PrimaryButton>
        <TextButton onClick={onEditSetup}>Change my split or bills</TextButton>
      </div>
    </Screen>
  )
}
