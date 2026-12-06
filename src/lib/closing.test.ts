import { describe, expect, it } from 'vitest'
import { DEFAULT_SPLIT, type MonthSummary } from './budget'
import { closingNote } from './closing'

const base: MonthSummary = {
  income: 425_000,
  needs: 216_400,
  future: 130_000,
  wants: 78_600,
  leftover: 64_600,
  percent: { needs: 51, future: 31, wants: 18 },
}

describe('closingNote', () => {
  it('celebrates leftover for the person when the rule is wants', () => {
    const n = closingNote(base, DEFAULT_SPLIT, 'wants', 'November')
    expect(n.headline).toBe('$646 is yours to spend.')
    expect(n.detail).toContain("That's on plan.")
  })

  it('says where leftover went when the rule is savings', () => {
    expect(closingNote(base, DEFAULT_SPLIT, 'savings', 'November').headline).toBe('$646 extra went to savings.')
  })

  it('names a short month plainly without scolding', () => {
    const n = closingNote({ ...base, leftover: -12_000 }, DEFAULT_SPLIT, 'wants', 'November')
    expect(n.headline).toBe('November ran $120 short.')
    expect(n.detail).toContain('next month starts fresh')
  })

  it('compares future you with the plan when below it', () => {
    const n = closingNote({ ...base, percent: { ...base.percent, future: 20 } }, DEFAULT_SPLIT, 'wants', 'November')
    expect(n.detail).toContain('Your plan is 30%.')
  })
})
