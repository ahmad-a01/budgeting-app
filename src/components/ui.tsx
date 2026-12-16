import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'

export function PrimaryButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`h-14 w-full rounded-[var(--radius-button)] bg-ink text-[17px] font-semibold text-card shadow-[var(--shadow-button)] transition-transform active:translate-y-0.5 disabled:opacity-40 ${className}`}
      {...props}
    />
  )
}

/**
 * A text-only button. `inline` sits inside a sentence at its size; `quiet`
 * uses the soft grey for actions that shouldn't draw the eye.
 */
export function TextButton({
  className = '',
  inline = false,
  quiet = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { inline?: boolean; quiet?: boolean }) {
  return (
    <button
      type="button"
      className={`font-semibold ${inline ? 'inline text-[length:inherit]' : 'min-h-11 text-[15px]'} ${quiet ? 'text-ink-soft' : 'text-link'} ${className}`}
      {...props}
    />
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[var(--radius-card)] border border-line bg-card shadow-[var(--shadow-card)] ${className}`}>
      {children}
    </div>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="text-[13px] tracking-[0.12em] text-ink-soft uppercase">{children}</span>
}

/** Back button, a title and progress dots across the top of a step. */
export function StepHeader({
  title,
  step,
  total,
  onBack,
}: {
  title: string
  step: number
  total: number
  onBack?: () => void
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        {onBack ? (
          <button type="button" aria-label="Back" onClick={onBack} className="-ml-2.5 flex size-11 items-center justify-center">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        ) : (
          <span className="size-11" />
        )}
        <span className="text-sm text-ink-soft">{title}</span>
        <span className="w-8" />
      </div>
      <div className="flex gap-1.5" role="img" aria-label={`Step ${step} of ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i < step ? 'bg-ink' : 'bg-line'}`} />
        ))}
      </div>
    </div>
  )
}

/**
 * The page frame for every screen. When a screen opens, it eases in and moves
 * focus to its heading, so a screen reader announces where you are.
 */
export function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const heading = ref.current?.querySelector('h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }, [])
  return (
    <main
      ref={ref}
      className={`screen-in mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-6 pb-[max(28px,env(safe-area-inset-bottom))] ${className}`}
    >
      {children}
    </main>
  )
}
