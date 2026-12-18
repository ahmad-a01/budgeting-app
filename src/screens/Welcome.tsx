import { useRef, useState } from 'react'
import { PrimaryButton, Screen, TextButton } from '../components/ui'
import { Ring, Wordmark } from '../components/Wordmark'
import { after } from '../lib/motion'
import { importBackup, type TallyData } from '../lib/storage'
import { InstallSheet } from '../components/InstallSheet'
import { shouldOffer, useInstall } from '../lib/install'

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
  const [installing, setInstalling] = useState(false)
  const { platform, installed, canPrompt } = useInstall()
  const offerInstall = shouldOffer(platform, installed, canPrompt)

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
          Take control of your money, without feeling overwhelmed. Tell us what comes in this month, and we'll quietly sort the rest.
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
        {offerInstall && (
          <button
            type="button"
            onClick={() => setInstalling(true)}
            className="rise mt-2 flex min-h-11 w-full items-center justify-center gap-2 border-t border-line pt-3 text-[13px]"
            style={after(1500)}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2" />
            </svg>
            <span>
              <span className="text-ink-soft">Keep it one tap away.</span> <b className="text-link">Add to home screen</b>
            </span>
          </button>
        )}
        {installing && <InstallSheet hasData={false} onClose={() => setInstalling(false)} />}
        {error && (
          <p role="alert" className="text-center text-sm text-ink">
            {error}
          </p>
        )}
      </div>
    </Screen>
  )
}
