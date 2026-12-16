import { useEffect } from 'react'
import { createPortal } from 'react-dom'

/**
 * A short, calm confirmation that floats above the tabs and leaves on its own.
 * Give each new message a new `id` so the same words can show again.
 * It's drawn straight into <body>, because screens ease in with a transform,
 * and a transform would pin a fixed element to the screen instead of the window.
 */
export function Toast({ message, id, onDone, ms = 2800 }: { message: string | null; id: number; onDone: () => void; ms?: number }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDone, ms)
    return () => clearTimeout(timer)
  }, [message, id, ms, onDone])

  return createPortal(
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-20 flex justify-center px-5">
      {message && (
        <p key={id} className="toast-in flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-card shadow-[0_8px_20px_rgba(42,36,32,0.22)]">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {message}
        </p>
      )}
    </div>,
    document.body,
  )
}
