import { describe, expect, it } from 'vitest'
import { planFields } from './fixtures.test-helpers'
import type { MonthEntry } from './budget'
import { backupAge, backupFileName, needsBackupReminder, reminderSentence } from './backup'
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

  it('follows the daily and weekly settings', () => {
    const base = emptyData()
    const daily = { ...base, months, settings: { ...base.settings, backupReminder: 'daily' as const } }
    expect(needsBackupReminder({ ...daily, lastBackupAt: '2026-12-05T12:00:00' }, today)).toBe(false)
    expect(needsBackupReminder({ ...daily, lastBackupAt: '2026-12-04T23:00:00' }, today)).toBe(true)
    const weekly = { ...base, months, settings: { ...base.settings, backupReminder: 'weekly' as const } }
    expect(needsBackupReminder({ ...weekly, lastBackupAt: '2026-12-01T00:00:00' }, today)).toBe(false)
    expect(needsBackupReminder({ ...weekly, lastBackupAt: '2026-11-28T00:00:00' }, today)).toBe(true)
  })

  it('counts a logged spend as worth saving for daily and weekly, not monthly', () => {
    const base = emptyData()
    const open = { ...closedOn('2026-12', ''), closedAt: null, spends: [{ id: 's', amount: 500, label: 'Gas', bucket: 'needs' as const, day: '2026-12-02' }] }
    const logged = { ...base, months: { '2026-12': open } }
    expect(needsBackupReminder(logged, today)).toBe(false)
    expect(needsBackupReminder({ ...logged, settings: { ...base.settings, backupReminder: 'daily' } }, today)).toBe(true)
    expect(needsBackupReminder({ ...logged, settings: { ...base.settings, backupReminder: 'weekly' } }, today)).toBe(true)
  })

  it('waits only a day after "Later" when reminders are daily', () => {
    const base = emptyData()
    const daily = { ...base, months, settings: { ...base.settings, backupReminder: 'daily' as const } }
    expect(needsBackupReminder({ ...daily, backupLaterAt: '2026-12-05T12:00:00' }, today)).toBe(false)
    expect(needsBackupReminder({ ...daily, backupLaterAt: '2026-12-04T12:00:00' }, today)).toBe(true)
  })

  it('says the setting in a sentence', () => {
    expect(reminderSentence('daily')).toBe("We'll remind you to save a copy every day.")
    expect(reminderSentence('quarterly')).toBe("We'll remind you to save a copy every 3 months.")
    expect(reminderSentence('off')).toBe("Reminders off. We won't ask you to save a copy.")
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
