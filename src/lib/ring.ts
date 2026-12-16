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

function point(angle: number, r = 26) {
  const a = (angle * Math.PI) / 180
  return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`
}

/** One path per arc, so animations can draw them one at a time. */
export function ringArcs(gap = 8) {
  let start = -90
  return ARCS.map(({ share, color }) => {
    const span = share * 360
    const from = start + gap / 2
    const to = start + span - gap / 2
    start += span
    return { d: `M${point(from)} A26 26 0 ${to - from > 180 ? 1 : 0} 1 ${point(to)}`, color }
  })
}
