import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PrimaryButton, Screen } from '../components/ui'
import { Ring } from '../components/Wordmark'
import { after, prefersReducedMotion } from '../lib/motion'

/** How long each slide stays before the next one, when nobody is tapping. */
const SLIDE_MS = 6000

function Tick({ delay }: { delay: number }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" className="shrink-0">
      <circle cx="10" cy="10" r="9" className="fill-future" />
      <path className="draw" style={after(delay)} pathLength={100} d="M6 10.5l2.6 2.6L14 7.5" fill="none" stroke="var(--color-card)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Slide 1: one number becomes three targets. */
function TargetsPicture() {
  const rows = [
    { name: 'Needs', amount: '$2,100', width: '100%', color: 'bg-needs' },
    { name: 'Savings', amount: '$1,260', width: '60%', color: 'bg-future' },
    { name: 'Wants', amount: '$840', width: '40%', color: 'bg-wants' },
  ]
  return (
    <div className="flex w-56 flex-col gap-3.5">
      <span className="rise text-center font-serif text-[44px] leading-none font-medium tracking-[-0.02em]">$4,200</span>
      {rows.map((r, i) => (
        <div key={r.name} className="rise flex flex-col gap-1.5" style={after(500 + i * 200)}>
          <span className="flex justify-between text-[13px]">
            <span>{r.name}</span>
            <b className="tabular">{r.amount}</b>
          </span>
          <span className="h-2 rounded-full bg-line">
            <span className={`grow-x block h-full rounded-full ${r.color}`} style={{ width: r.width, ...after(600 + i * 200) }} />
          </span>
        </div>
      ))}
    </div>
  )
}

/** Slide 2: three ways to keep up, all of them fine. */
function PacePicture() {
  const ways = [
    { title: 'Just keep your targets in mind', sub: 'Glance at the numbers now and then', icon: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z' },
    { title: 'Log as you go', sub: 'A few taps when you spend', icon: 'M12 5v14M5 12h14' },
    { title: "Log it all at month's end", sub: 'Then see how close you got', icon: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 3v4M16 3v4M4 10h16' },
  ]
  return (
    <div className="flex w-[262px] flex-col gap-2.5">
      {ways.map((w, i) => (
        <div key={w.title} className="rise flex items-center gap-3 rounded-[14px] border border-line bg-card px-3.5 py-2.5" style={after(200 + i * 300)}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <path d={w.icon} />
          </svg>
          <span className="flex flex-1 flex-col leading-tight">
            <b className="text-sm">{w.title}</b>
            <span className="text-xs text-ink-soft">{w.sub}</span>
          </span>
          <Tick delay={1200 + i * 250} />
        </div>
      ))}
    </div>
  )
}

/** Slide 3: a copy of your budget leaves the phone as one small file, and can come back. */
function CopyPicture() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative flex w-[250px] items-center justify-between">
        <div className="flex h-[124px] w-[74px] items-center justify-center rounded-2xl border-[3px] border-ink bg-paper">
          <Ring size={40} />
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <svg aria-hidden="true" width="70" height="56" viewBox="0 0 70 56">
            <path d="M3 8a4 4 0 0 1 4-4h18l6 6h32a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="var(--color-line)" stroke="var(--color-ink)" strokeWidth="2.5" />
          </svg>
          <span className="text-xs font-semibold text-ink-soft">Files or iCloud</span>
        </div>
        <div className="slide-across absolute -top-7 left-[118px] flex items-center gap-2 rounded-[10px] bg-card px-2.5 py-2 shadow-[0_6px_16px_rgba(42,36,32,0.12)]" style={after(400)}>
          <svg aria-hidden="true" width="16" height="20" viewBox="0 0 18 22">
            <path d="M2 1h9l5 5v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.5" />
            <rect x="4" y="12" width="5" height="2" rx="1" fill="var(--color-needs)" />
            <rect x="10" y="12" width="3" height="2" rx="1" fill="var(--color-future)" />
          </svg>
          <span className="text-xs font-semibold whitespace-nowrap">backup.json</span>
        </div>
      </div>
      <div className="flex gap-2">
        <span className="rise rounded-full border border-line bg-card px-3 py-1.5 text-[13px] font-semibold" style={after(1400)}>
          → Save a copy
        </span>
        <span className="rise rounded-full border border-line bg-card px-3 py-1.5 text-[13px] font-semibold" style={after(1700)}>
          ← Restore it
        </span>
      </div>
    </div>
  )
}

const slides: { picture: ReactNode; title: string; body: string }[] = [
  {
    picture: <TargetsPicture />,
    title: 'Tell us what you take home',
    body: 'We split it into needs, savings and wants, with a dollar target for each.',
  },
  {
    picture: <PacePicture />,
    title: 'Log as much or as little as you like',
    body: "Keep your targets in mind, log as you go, or add it all at the end of the month. Any way counts.",
  },
  {
    picture: <CopyPicture />,
    title: 'It stays on this phone',
    body: 'No account needed. Save a copy at the end of each month, or as often as you like. If you clear your browser or switch phones, restore it and everything comes back.',
  },
]

/**
 * What Sortwell is for, in three short slides, before any questions. They move
 * on by themselves; tapping the dots, Next or swiping takes over from there.
 */
export function Intro({ onBegin, onBack }: { onBegin: () => void; onBack: () => void }) {
  const [index, setIndex] = useState(0)
  // Once someone taps or swipes, the slides stop moving on their own.
  const [touched, setTouched] = useState(false)
  const swipeStart = useRef<number | null>(null)
  const last = index === slides.length - 1

  useEffect(() => {
    if (touched || last || prefersReducedMotion()) return
    const timer = setTimeout(() => setIndex((i) => i + 1), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [index, touched, last])

  function go(i: number) {
    setTouched(true)
    setIndex(Math.max(0, Math.min(slides.length - 1, i)))
  }

  const slide = slides[index]
  return (
    <Screen>
      <div className="-mb-2 flex items-center justify-between">
        <button type="button" aria-label="Back" onClick={onBack} className="-ml-2.5 flex size-11 items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1 className="text-sm font-semibold">How it works</h1>
        <button type="button" onClick={onBegin} className="-mr-1 h-11 px-1 text-[15px] text-ink-soft">
          Skip
        </button>
      </div>

      <section
        aria-roledescription="carousel"
        aria-label="How Sortwell works"
        className="flex flex-col gap-6"
        onPointerDown={(e) => (swipeStart.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipeStart.current === null) return
          const dx = e.clientX - swipeStart.current
          swipeStart.current = null
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1))
        }}
      >
        {/* The key makes each slide start fresh, so its picture plays again. */}
        <div key={index} aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`} aria-live={touched ? 'polite' : 'off'} className="flex flex-col gap-6">
          <div className="flex h-[290px] items-center justify-center overflow-hidden rounded-3xl bg-paper-deep">{slide.picture}</div>
          <div className="flex flex-col gap-2.5">
            <span className="rise text-[13px] font-semibold text-link">
              {index + 1} of {slides.length}
            </span>
            <h2 className="rise font-serif text-[30px] leading-[1.1] font-medium tracking-[-0.02em]" style={after(80)}>
              {slide.title}
            </h2>
            <p className="rise leading-normal text-ink-soft" style={after(200)}>
              {slide.body}
            </p>
          </div>
        </div>
      </section>

      <div className="flex-1" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Slide ${i + 1} of ${slides.length}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
              className="flex h-11 w-7 items-center justify-center"
            >
              <span className={`block h-2 rounded-full transition-all duration-300 ${i === index ? 'w-[22px] bg-ink' : 'w-2 bg-[#B9AD9F]'}`} />
            </button>
          ))}
        </div>
        <PrimaryButton className="w-auto! px-7" onClick={last ? onBegin : () => go(index + 1)}>
          {last ? "Let's begin" : 'Next'}
        </PrimaryButton>
      </div>
    </Screen>
  )
}
