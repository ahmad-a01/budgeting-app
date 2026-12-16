import { ringArcs } from '../lib/ring'

interface RingProps {
  size: number
  /** Stroke width in the ring's own 76-unit box. */
  weight?: number
  className?: string
  /** Leave out when the ring sits next to words that already say "Sortwell". */
  label?: string
}

/** The ring on its own: the app icon, and the "o" in the wordmark. */
export function Ring({ size, weight = 14, className = '', label }: RingProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="12 12 76 76"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {ringArcs().map((arc) => (
        <path key={arc.color} d={arc.d} fill="none" stroke={arc.color} strokeWidth={weight} />
      ))}
    </svg>
  )
}

/**
 * "sortwell" in Fraunces with the ring as its "o". The size is the font size
 * in px; the ring is drawn at the height of a lowercase letter.
 */
export function Wordmark({ size = 24, className = '' }: { size?: number; className?: string }) {
  const ring = Math.round(size * 0.56)
  return (
    <span
      role="img"
      aria-label="Sortwell"
      className={`inline-flex items-baseline font-serif font-semibold tracking-[-0.03em] text-ink ${className}`}
      style={{ fontSize: size, lineHeight: 1 }}
    >
      <span aria-hidden="true">s</span>
      <Ring size={ring} weight={15} className="mx-[0.02em]" />
      <span aria-hidden="true">rtwell</span>
    </span>
  )
}
