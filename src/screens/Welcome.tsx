import { useRef, useState, type CSSProperties } from 'react'
import { PrimaryButton, Screen, TextButton } from '../components/ui'
import { Ring, Wordmark } from '../components/Wordmark'
import { importBackup, type TallyData } from '../lib/storage'

/** Stagger an entrance: each piece rises a moment after the one before. */
const after = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

/** The split bar as a divider, filling in needs, then savings, then wants. */
function SplitDivider() {
  const parts = [
    { share: 5, color: 'bg-needs' },
    { share: 3, color: 'bg-future' },
    { share: 2, color: 'bg-wants' },
  ]
  return (
    <div aria-hidden="true" className="flex h-2 gap-[3px] overflow-hidden rounded-full">
      {parts.map((p, i) => (
        <div key={p.color} className="h-full bg-line" style={{ flex: p.share }}>
          <div className={`grow-x h-full ${p.color}`} style={after(800 + i * 150)} />
        </div>
      ))}
    </div>
  )
}

export function Welcome({ onStart, onRestore }: { onStart: () => void; onRestore: (data: TallyData) => void }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  async function restore(file: File) {
    try {
      onRestore(importBackup(await file.text()))
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "That file couldn't be read as a Sortwell backup.")
    }
  }

  return (
    <Screen className="relative overflow-hidden">
      {/* A faint ring turning in the corner, almost too slow to notice. */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-28 opacity-[0.08]">
        <Ring size={320} weight={6} className="slow-spin" />
      </div>

      <header className="rise relative pt-2">
        <Wordmark size={26} />
      </header>

      <section className="relative flex flex-1 flex-col justify-center gap-5">
        <p className="rise text-[13px] font-semibold tracking-[0.1em] text-link uppercase" style={after(150)}>
          A calmer way to do money
        </p>
        <h1 className="font-serif text-[44px] leading-[1.04] font-medium tracking-[-0.02em]">
          <span className="rise block" style={after(300)}>
            Start with
          </span>
          <span className="rise block" style={after(500)}>
            one number.
          </span>
        </h1>
        <SplitDivider />
        <p className="rise text-[17px] leading-normal text-ink-soft" style={after(1100)}>
          Feel in control of your money, without the weight of it. Tell us what comes in this month, and we'll quietly sort the rest.
        </p>
      </section>

      <div className="relative flex flex-col items-center gap-2">
        <div className="rise w-full" style={after(1300)}>
          <PrimaryButton onClick={onStart}>Get started</PrimaryButton>
        </div>
        <p className="rise flex items-center gap-2 pt-1 text-[13px] text-ink-soft" style={after(1400)}>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          Stays on this phone. No account needed.
        </p>
        <TextButton className="rise" style={after(1400)} onClick={() => fileInput.current?.click()}>
          I have a backup file
        </TextButton>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void restore(file)
            e.target.value = ''
          }}
        />
        {error && (
          <p role="alert" className="text-center text-sm text-ink">
            {error}
          </p>
        )}
      </div>
    </Screen>
  )
}
