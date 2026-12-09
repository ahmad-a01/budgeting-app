import { SplitBar } from '../components/SplitBar'
import { Card, Eyebrow, PrimaryButton, Screen, StepHeader } from '../components/ui'
import { PRESETS, type LeftoverRule, type Split } from '../lib/budget'
import { formatCents } from '../lib/money'
import { targetsFor } from '../lib/plan'

interface Props {
  split: Split
  leftoverRule: LeftoverRule
  onChange: (split: Split, leftoverRule: LeftoverRule) => void
  onBack: () => void
  onNext: () => void
  /** Opened from Settings: no setup progress, and the button says Save. */
  fromSettings?: boolean
  /** Set to a month name ("December") to change the split for that month only. */
  forMonth?: string
  /** When known, each bucket also shows its dollar amount. */
  income?: number
  /** Opens "Help me choose". Only offered when income is known. */
  onSuggest?: () => void
}

const buckets = [
  { key: 'needs', name: 'Needs', hint: 'rent, bills, card', color: 'bg-needs' },
  { key: 'future', name: 'Future you', hint: 'savings, investing', color: 'bg-future' },
  { key: 'wants', name: 'Wants', hint: 'fun, treats', color: 'bg-wants' },
] as const

export function SetupSplit({ split, leftoverRule, onChange, onBack, onNext, fromSettings = false, forMonth, income, onSuggest }: Props) {
  const amounts = income ? targetsFor(income, split) : undefined
  // The two handles sit at the end of needs and at the end of needs + future.
  const first = split.needs
  const second = split.needs + split.future

  const setHandles = (a: number, b: number) => {
    const lo = Math.min(a, b)
    const hi = Math.max(a, b)
    onChange({ needs: lo, future: hi - lo, wants: 100 - hi }, leftoverRule)
  }

  const isPreset = (p: Split) => p.needs === split.needs && p.future === split.future && p.wants === split.wants

  return (
    <Screen>
      <StepHeader
        title={forMonth ? `Plan ${forMonth}` : fromSettings ? 'Settings' : 'Setup'}
        step={forMonth || fromSettings ? 1 : 2}
        total={forMonth || fromSettings ? 1 : 3}
        onBack={onBack}
      />
      <h1 className="font-serif text-[30px] leading-[1.15] font-medium">
        {forMonth ? `How should ${forMonth} split?` : 'How should your money split?'}
      </h1>
      {forMonth && <p className="-mt-2 leading-normal text-ink-soft">Just for {forMonth}. Your usual split stays the same.</p>}

      <Card className="flex flex-col gap-1.5 px-[18px] py-4">
        <Eyebrow>The idea in one line</Eyebrow>
        <p className="leading-normal">
          Out of every dollar you bring home, <b className="text-link">{split.needs}¢</b> covers what you need,{' '}
          <b className="text-future">{split.future}¢</b> builds your future and <b>{split.wants}¢</b> is yours to enjoy.
        </p>
      </Card>

      <div className="relative py-1.5">
        <SplitBar split={split} height={36} className="rounded-xl" />
        <input
          type="range"
          min={0}
          max={100}
          value={first}
          aria-label="Needs share"
          aria-valuetext={`Needs ${split.needs}%`}
          className="split-range"
          onChange={(e) => setHandles(Number(e.target.value), second)}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={second}
          aria-label="Needs plus future you share"
          aria-valuetext={`Wants ${split.wants}%`}
          className="split-range"
          onChange={(e) => setHandles(first, Number(e.target.value))}
        />
      </div>

      <div className="flex flex-col gap-3.5">
        {buckets.map((b) => (
          <div key={b.key} className="flex items-center gap-3">
            <span className={`size-3 rounded ${b.color}`} />
            <span className="flex-1">
              <b>{b.name}</b> <span className="text-ink-soft">{b.hint}</span>
            </span>
            <span className="tabular text-right leading-tight">
              <b className="font-serif text-xl font-medium">{split[b.key]}%</b>
              {amounts && (
                <>
                  <br />
                  <span className="text-sm text-ink-soft">{formatCents(amounts[b.key])}</span>
                </>
              )}
            </span>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {Object.entries(PRESETS).map(([name, preset]) => (
          <button
            key={name}
            type="button"
            aria-pressed={isPreset(preset)}
            onClick={() => onChange(preset, leftoverRule)}
            className={`h-11 flex-1 rounded-xl border text-[15px] font-semibold ${
              isPreset(preset) ? 'border-ink bg-ink text-card' : 'border-line bg-card text-ink'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {onSuggest && (
        <button
          type="button"
          onClick={onSuggest}
          className="flex items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-ink-soft px-[18px] py-3.5 text-left"
        >
          <span className="flex-1 leading-snug">
            <b>Not sure? Help me choose</b>
            <br />
            <span className="text-sm text-ink-soft">Add up rent, bills and your card, and Tally suggests a split.</span>
          </span>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="text-ink-soft">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {!forMonth && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2">
            <b>Money left over</b> <span className="text-ink-soft">at month's end usually goes to</span>
          </legend>
          <div className="flex gap-1 rounded-[14px] bg-line p-1">
            {(
              [
                ['wants', 'Me (wants)'],
                ['savings', 'Savings'],
              ] as const
            ).map(([rule, label]) => (
              <button
                key={rule}
                type="button"
                aria-pressed={leftoverRule === rule}
                onClick={() => onChange(split, rule)}
                className={`h-10 flex-1 rounded-[10px] text-[15px] ${
                  leftoverRule === rule ? 'bg-card font-semibold text-ink shadow-sm' : 'font-medium text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-sm text-ink-soft">You can still choose each month when you close it.</span>
        </fieldset>
      )}

      <div className="flex-1" />
      <PrimaryButton onClick={onNext}>{forMonth ? `Use this for ${forMonth}` : fromSettings ? 'Save' : 'Next'}</PrimaryButton>
    </Screen>
  )
}
