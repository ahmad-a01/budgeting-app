import { describe, expect, it } from 'vitest'
import { bucketStatus, closingNote } from './closing'
import type { MonthCheck } from './plan'

const check = (hits: number, leftover: number): MonthCheck => ({
  buckets: [],
  hits,
  leftover,
  final: { needs: 0, future: 0, wants: 0 },
})

describe('closingNote', () => {
  it('counts the targets that were hit', () => {
    expect(closingNote(check(3, 0), 'wants').headline).toBe('You hit all three targets.')
    expect(closingNote(check(2, 0), 'wants').headline).toBe('You hit 2 of 3 targets.')
    expect(closingNote(check(0, 0), 'wants').headline).toBe("This month didn't go to plan, and that's okay.")
  })

  it('says where the leftover went', () => {
    expect(closingNote(check(3, 64_600), 'wants').detail).toBe('$646 left over is yours to enjoy.')
    expect(closingNote(check(3, 64_600), 'savings').detail).toBe('$646 left over went to savings.')
  })

  it('notices when leftover sent to savings makes up for future you', () => {
    const short = { ...check(2, 86_800), buckets: [{ bucket: 'future' as const, target: 127_500, actual: 110_000, difference: -17_500, hit: false }] }
    expect(closingNote(short, 'savings').detail).toBe('$868 left over went to savings. That covers what future you was short.')
    expect(closingNote(short, 'wants').detail).toBe('$868 left over is yours to enjoy.')
  })

  it('names a short month plainly without scolding', () => {
    const n = closingNote(check(1, -12_000), 'wants')
    expect(n.detail).toContain('$120 more than you took home')
    expect(n.detail).toContain('next month starts fresh')
  })
})

describe('bucketStatus', () => {
  it('reads needs and wants as limits', () => {
    expect(bucketStatus({ bucket: 'needs', target: 100, actual: 80, difference: -2_000, hit: true })).toBe('$20 under target')
    expect(bucketStatus({ bucket: 'wants', target: 100, actual: 120, difference: 2_000, hit: false })).toBe('$20 over target')
  })

  it('reads future you as a goal', () => {
    expect(bucketStatus({ bucket: 'future', target: 100, actual: 80, difference: -2_000, hit: false })).toBe('$20 short of target')
    expect(bucketStatus({ bucket: 'future', target: 100, actual: 120, difference: 2_000, hit: true })).toBe('$20 above target')
    expect(bucketStatus({ bucket: 'future', target: 100, actual: 100, difference: 0, hit: true })).toBe('Right on target')
  })
})
