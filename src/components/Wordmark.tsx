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
 * The "o" of the wordmark, measured from Fraunces SemiBold at text sizes, in
 * em so it scales with the font size:
 * - the letter "o" is 0.49em tall and dips 0.008em below the baseline, as
 *   round letters do so they don't look like they float;
 * - with its spacing it takes 0.56em of width, so the letters either side
 *   keep their usual distance;
 * - its strokes run from 0.05em (top and bottom) to 0.14em (sides). The ring's
 *   one even stroke sits a little above the middle, because colour reads
 *   lighter than ink.
 */
const O = { width: 0.56, height: 0.49, drop: 0.008, stroke: 0.115 }

/** The same "o" in SVG units: the box is 100 units tall. */
const UNIT = 100 / O.height
const BOX = { w: O.width * UNIT, h: 100 }
const STROKE = O.stroke * UNIT
const O_ARCS = ringArcs(9, { cx: BOX.w / 2 + 0.01 * UNIT, cy: 50, r: 50 - STROKE / 2 })

/** The ring drawn as a letter: sized in em and sitting on the baseline like an "o". */
function RingO() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${BOX.w.toFixed(2)} ${BOX.h}`}
      style={{ display: 'inline-block', width: `${O.width}em`, height: `${O.height}em`, verticalAlign: `-${O.drop}em` }}
    >
      {O_ARCS.map((arc) => (
        <path key={arc.color} d={arc.d} fill="none" stroke={arc.color} strokeWidth={STROKE.toFixed(2)} />
      ))}
    </svg>
  )
}

/**
 * "sortwell" in Fraunces with the ring as its "o". The size is the font size in px.
 * It's plain inline text, so the ring lines up on the same baseline as the letters.
 */
export function Wordmark({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label="Sortwell"
      className={`inline-block font-serif font-semibold tracking-[-0.03em] whitespace-nowrap text-ink ${className}`}
      style={{ fontSize: size, lineHeight: 1 }}
    >
      <span aria-hidden="true">s</span>
      <RingO />
      <span aria-hidden="true">rtwell</span>
    </span>
  )
}
