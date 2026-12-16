import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import type { MonthEntry } from './budget'
import { backupAge, backupFileName, needsBackupReminder } from './backup'
import { emptyData, migrate } from './storage'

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

  const months = { '2026-11': closedOn('2026-11', '2026-12-01T00:00:00Z') }

  it('waits until a month has been closed', () => {
    expect(needsBackupReminder(emptyData(), today)).toBe(false)
    expect(needsBackupReminder({ ...emptyData(), months }, today)).toBe(true)
  })

  it('reminds monthly by default', () => {
    const data = { ...emptyData(), months }
    expect(needsBackupReminder({ ...data, lastBackupAt: '2026-11-10T00:00:00' }, today)).toBe(false)
    expect(needsBackupReminder({ ...data, lastBackupAt: '2026-11-05T00:00:00' }, today)).toBe(true)
  })

  it('follows the quarterly and off settings', () => {
    const base = emptyData()
    const quarterly = { ...base, months, settings: { ...base.settings, backupReminder: 'quarterly' as const } }
    expect(needsBackupReminder({ ...quarterly, lastBackupAt: '2026-10-01T00:00:00' }, today)).toBe(false)
    expect(needsBackupReminder({ ...quarterly, lastBackupAt: '2026-09-01T00:00:00' }, today)).toBe(true)
    const off = { ...base, months, settings: { ...base.settings, backupReminder: 'off' as const } }
    expect(needsBackupReminder(off, today)).toBe(false)
  })

  it('waits a week after "Later"', () => {
    const data = { ...emptyData(), months }
    expect(needsBackupReminder({ ...data, backupLaterAt: '2026-12-02T00:00:00' }, today)).toBe(false)
    expect(needsBackupReminder({ ...data, backupLaterAt: '2026-11-20T00:00:00' }, today)).toBe(true)
  })

  it('upgrades saved data with monthly reminders', () => {
    const old = { ...emptyData(), version: 5, settings: { split: emptyData().settings.split, leftoverRule: 'wants', setupDone: true } }
    delete (old as Partial<typeof old>).backupLaterAt
    const data = migrate(old)
    expect(data.settings.backupReminder).toBe('monthly')
    expect(data.backupLaterAt).toBeNull()
  })

  it('describes how old the last copy is', () => {
    expect(backupAge(null, today)).toBe('never')
    expect(backupAge('2026-12-03T00:00:00', today)).toBe('3 days ago')
    expect(backupAge('2026-10-01T00:00:00', today)).toBe('2 months ago')
  })
})
