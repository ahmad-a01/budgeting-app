import { describe, expect, it } from 'vitest'
import { editDistance, guessBucket, normalize } from './guess'

describe('guessBucket', () => {
  it('knows common spends', () => {
    expect(guessBucket('Groceries')).toBe('needs')
    expect(guessBucket('Shell gas station')).toBe('needs')
    expect(guessBucket('Electric bill')).toBe('needs')
    expect(guessBucket('Pharmacy')).toBe('needs')
    expect(guessBucket('Netflix')).toBe('wants')
    expect(guessBucket('Concert tickets')).toBe('wants')
    expect(guessBucket('Roth IRA')).toBe('future')
    expect(guessBucket('Emergency fund')).toBe('future')
  })

  it('forgives typos and short forms', () => {
    expect(guessBucket('grocerys')).toBe('needs')
    expect(guessBucket('groc')).toBe('needs')
    expect(guessBucket('coffe')).toBe('wants')
    expect(guessBucket('resturant')).toBe('wants')
    expect(guessBucket('investmnet')).toBe('future')
  })

  it('ignores capitals and punctuation', () => {
    expect(guessBucket("TRADER JOE'S")).toBe('needs')
    expect(guessBucket('McDonald’s!!')).toBe('wants')
  })

  it('lets a longer phrase win over a shorter word', () => {
    expect(guessBucket('Uber Eats')).toBe('wants')
    expect(guessBucket('groceries for dinner')).toBe('needs')
    expect(guessBucket('car insurance')).toBe('needs')
  })

  it("returns nothing when it can't tell", () => {
    expect(guessBucket('')).toBeUndefined()
    expect(guessBucket('x')).toBeUndefined()
    expect(guessBucket('zxqv')).toBeUndefined()
  })

  it('does not stretch short words into other words', () => {
    // "gas" and "tea" are too short to allow a typo.
    expect(guessBucket('gap')).toBeUndefined()
  })
})

describe('helpers', () => {
  it('normalizes text', () => {
    expect(normalize("  Trader Joe's  #12 ")).toBe('trader joes 12')
  })
  it('counts edits, with a swap as one', () => {
    expect(editDistance('coffee', 'coffe')).toBe(1)
    expect(editDistance('form', 'from')).toBe(1)
    expect(editDistance('gas', 'gas')).toBe(0)
  })
})
