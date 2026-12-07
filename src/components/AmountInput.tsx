import { useId, useState } from 'react'
import { centsToInput, parseCents, type Cents } from '../lib/money'

interface Props {
  label: string
  value: Cents
  onChange: (cents: Cents) => void
  size?: 'large' | 'small'
  hint?: string
}

/**
 * A dollar amount field. It keeps exactly what you typed, and only reports
 * a new value once the text reads as money, so "12." mid-typing is fine.
 * inputMode="decimal" brings up the phone's number pad.
 */
export function AmountInput({ label, value, onChange, size = 'large', hint }: Props) {
  const id = useId()
  const [text, setText] = useState(() => centsToInput(value))
  const invalid = parseCents(text) === null
  const large = size === 'large'

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] tracking-[0.12em] text-ink-soft uppercase">
        {label}
      </label>
      <div className={`flex items-baseline gap-0.5 ${large ? 'border-b-2 border-ink pb-1.5' : 'rounded-xl border border-line bg-paper px-3.5 py-2 focus-within:border-ink'}`}>
        <span className={`font-serif text-ink-soft ${large ? 'text-[40px]' : 'text-[22px]'}`}>$</span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={text}
          placeholder="0"
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : hint ? `${id}-hint` : undefined}
          onChange={(e) => {
            setText(e.target.value)
            const cents = parseCents(e.target.value)
            if (cents !== null) onChange(cents)
          }}
          onFocus={(e) => e.target.select()}
          className={`tabular w-full min-w-0 bg-transparent font-serif font-medium text-ink outline-none placeholder:text-ink-soft/50 ${large ? 'text-[52px] leading-tight' : 'text-[22px]'}`}
        />
      </div>
      {invalid ? (
        <span id={`${id}-error`} className="text-sm text-ink">Use numbers only, like 45 or 11.99.</span>
      ) : (
        hint && (
          <span id={`${id}-hint`} className="text-sm text-ink-soft">
            {hint}
          </span>
        )
      )}
    </div>
  )
}
