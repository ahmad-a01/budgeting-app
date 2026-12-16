import { describe, expect, it } from 'vitest'
import { ringArcs } from './ring'

describe('ringArcs', () => {
  it('draws needs, savings and wants in that order, as the split bar does', () => {
    const arcs = ringArcs()
    expect(arcs.map((a) => a.color)).toEqual(['var(--color-needs)', 'var(--color-future)', 'var(--color-wants)'])
    // Even needs, half the ring, stays just under 180 degrees once the gaps are cut, so no arc is a "large" one.
    expect(arcs.map((a) => a.d.split(' ')[5])).toEqual(['0', '0', '0'])
  })
})
