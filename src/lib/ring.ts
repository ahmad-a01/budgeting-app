/**
 * Sortwell's mark: a ring cut into needs, savings and wants (50/30/20),
 * the split bar bent into a circle. Each arc starts at 12 o'clock and runs
 * clockwise, with a small gap between them.
 */
const ARCS = [
  { share: 0.5, color: 'var(--color-needs)' },
  { share: 0.3, color: 'var(--color-future)' },
  { share: 0.2, color: 'var(--color-wants)' },
]

/** Where to draw the ring: its centre and radius (to the middle of the stroke). */
export interface RingShape {
  cx: number
  cy: number
  r: number
}

/** The app icon's ring, in a 100-unit box. */
const ICON: RingShape = { cx: 50, cy: 50, r: 26 }

function point(angle: number, { cx, cy, r }: RingShape) {
  const a = (angle * Math.PI) / 180
  return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`
}

/** One path per arc, so animations can draw them one at a time. `gap` is in degrees. */
export function ringArcs(gap = 8, shape: RingShape = ICON) {
  let start = -90
  return ARCS.map(({ share, color }) => {
    const span = share * 360
    const from = start + gap / 2
    const to = start + span - gap / 2
    start += span
    return { d: `M${point(from, shape)} A${shape.r} ${shape.r} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, shape)}`, color }
  })
}
