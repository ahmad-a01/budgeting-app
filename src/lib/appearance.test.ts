import { describe, expect, it } from 'vitest'
import { appearanceSentence, resolveTheme } from './appearance'

describe('resolveTheme', () => {
  it('keeps an explicit choice whatever the phone says', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })
  it('follows the phone for Match phone, and when nothing was chosen yet', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme(undefined, true)).toBe('dark')
  })
})

describe('appearanceSentence', () => {
  it('says what the phone is doing right now for Match phone', () => {
    expect(appearanceSentence('system', true)).toBe("Follows your phone. It's dark right now.")
    expect(appearanceSentence('dark', false)).toMatch(/Always dark/)
  })
})
