import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import type { MonthEntry } from './budget'
import { backupAge, backupFileName, needsBackupReminder } from './backup'
import { emptyData } from './storage'

const closedOn = (month: string, closedAt: string): MonthEntry => ({
  month,
  ...planFields,
  income: 1,
  bills: {},
  creditCard: 0,
  creditCardWants: 0,
  savings: 0,
  investments: 0,
  closedAt,
})

const today = new Date(2026, 11, 6)

describe('backup', () => {
  it('names files by date', () => {
    expect(backupFileName(today)).toBe('sortwell-backup-2026-12-06.json')
  })

  it('waits until there are two closed months before nudging', () => {
    const one = { ...emptyData(), months: { '2026-11': closedOn('2026-11', '2026-12-01T00:00:00Z') } }
    expect(needsBackupReminder(one, today)).toBe(false)
    const two = { ...one, months: { ...one.months, '2026-10': closedOn('2026-10', '2026-11-01T00:00:00Z') } }
    expect(needsBackupReminder(two, today)).toBe(true)
  })

  it('nudges again only after 90 days and a new close', () => {
    const months = {
      '2026-10': closedOn('2026-10', '2026-11-01T00:00:00Z'),
      '2026-11': closedOn('2026-11', '2026-12-01T00:00:00Z'),
    }
    expect(needsBackupReminder({ ...emptyData(), months, lastBackupAt: '2026-11-15T00:00:00Z' }, today)).toBe(false)
    expect(needsBackupReminder({ ...emptyData(), months, lastBackupAt: '2026-08-01T00:00:00Z' }, today)).toBe(true)
  })

  it('describes how old the last copy is', () => {
    expect(backupAge(null, today)).toBe('never')
    expect(backupAge('2026-12-03T00:00:00', today)).toBe('3 days ago')
    expect(backupAge('2026-10-01T00:00:00', today)).toBe('2 months ago')
  })
})
