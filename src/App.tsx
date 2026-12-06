import { useEffect } from 'react'
import { SplitBar } from './components/SplitBar'
import { DEFAULT_SPLIT } from './lib/budget'
import { requestPersistence } from './lib/storage'

const promises = [
  { title: 'Once a month, not every day', body: 'No receipts to log. Just a few totals.' },
  { title: 'Private by design', body: 'No bank login, no account. It stays on this phone.' },
  { title: 'No judgement', body: 'Plain words, no red alarms. Just what happened.' },
]

export default function App() {
  useEffect(() => {
    void requestPersistence()
  }, [])

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-7 px-5 pt-8 pb-[max(28px,env(safe-area-inset-bottom))]">
      <header className="flex items-center gap-2.5">
        <SplitBar split={DEFAULT_SPLIT} height={14} className="w-11" label="Tally" />
        <span className="font-serif text-2xl font-semibold">Tally</span>
      </header>

      <section className="flex flex-1 flex-col justify-center gap-7">
        <h1 className="font-serif text-[40px] leading-[1.15] font-medium">Close your month in 3 minutes.</h1>
        <p className="text-[17px] leading-normal text-ink-soft">
          A calm, once-a-month check-in that shows where your money went and what's left for you.
        </p>
        <ul className="flex flex-col gap-4">
          {promises.map((p) => (
            <li key={p.title} className="leading-snug">
              <b>{p.title}</b>
              <br />
              <span className="text-ink-soft">{p.body}</span>
            </li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        className="h-14 rounded-[var(--radius-button)] bg-ink text-[17px] font-semibold text-card shadow-[var(--shadow-button)] active:translate-y-0.5"
      >
        Get started
      </button>
    </main>
  )
}
