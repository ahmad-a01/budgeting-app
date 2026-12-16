import type { CSSProperties } from 'react'

const COLORS = ['var(--color-needs)', 'var(--color-future)', 'var(--color-wants)', 'var(--color-ink)']
const SHAPES = [
  { w: 8, h: 8, r: '50%' },
  { w: 9, h: 5, r: '2px' },
  { w: 7, h: 12, r: '2px' },
]

/** A small, repeatable random sequence, so the confetti falls the same way every time. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const PIECES = (() => {
  const rand = seeded(7)
  return Array.from({ length: 44 }, (_, i) => {
    const shape = SHAPES[i % SHAPES.length]
    return {
      left: `${Math.round(rand() * 100)}%`,
      top: -12 - Math.round(rand() * 50),
      color: COLORS[i % COLORS.length],
      ...shape,
      dx: Math.round(rand() * 120 - 60),
      turn: Math.round(rand() * 1000 - 500),
      ms: 2400 + Math.round(rand() * 1000),
      delay: Math.round(rand() * 700),
    }
  })
})()

/**
 * Confetti in the bucket colours, falling once over the whole screen. It's
 * decoration only: hidden from screen readers, never in the way of a tap, and
 * left out entirely when the phone asks for reduced motion.
 */
export function Confetti() {
  return (
    <div aria-hidden="true" className="confetti pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {PIECES.map((p, i) => (
        <span
          key={i}
          className="confetti-piece absolute"
          style={
            {
              left: p.left,
              top: p.top,
              width: p.w,
              height: p.h,
              borderRadius: p.r,
              background: p.color,
              '--dx': `${p.dx}px`,
              '--turn': `${p.turn}deg`,
              animationDuration: `${p.ms}ms`,
              animationDelay: `${p.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
