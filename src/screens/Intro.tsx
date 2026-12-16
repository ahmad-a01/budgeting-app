import { PrimaryButton, Screen, StepHeader } from '../components/ui'

const points = [
  { title: 'Tell Sortwell what you’ll take home', body: 'It splits your income into needs, savings and wants, with a dollar target for each.' },
  { title: 'Log as you go', body: 'Log what you spend in a few taps, and always see what’s left in each bucket.' },
  { title: 'Private by design', body: 'No bank login, no account. Everything stays on this phone.' },
  { title: 'No judgement', body: 'Plain words. If a bucket goes over, Sortwell helps you cover it, and every month starts fresh.' },
]

/** What Sortwell is for, in four lines, before any questions. */
export function Intro({ onBegin, onBack }: { onBegin: () => void; onBack: () => void }) {
  return (
    <Screen>
      <StepHeader title="Welcome" step={0} total={3} onBack={onBack} />
      <h1 className="pt-2 font-serif text-[32px] leading-[1.15] font-medium">Here's how Sortwell works.</h1>
      <ol className="flex flex-col gap-5">
        {points.map((p, i) => (
          <li key={p.title} className="flex gap-3.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink font-serif text-[15px] text-card">{i + 1}</span>
            <span className="leading-snug">
              <b>{p.title}</b>
              <br />
              <span className="text-ink-soft">{p.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="flex-1" />
      <PrimaryButton onClick={onBegin}>Let's begin</PrimaryButton>
    </Screen>
  )
}
