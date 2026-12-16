import { closedMonths } from './history'
import { exportBackup, type TallyData } from './storage'

const DAY = 24 * 60 * 60 * 1000

/** "sortwell-backup-2026-12-06.json". Old tally-backup files still restore: only the name changed. */
export function backupFileName(today: Date): string {
  const y = today.getFullYear()
  const m = String(today.getMonth() + 1).padStart(2, '0')
  const d = String(today.getDate()).padStart(2, '0')
  return `sortwell-backup-${y}-${m}-${d}.json`
}

/** Days between reminders for each setting. */
export const REMINDER_DAYS = { daily: 1, weekly: 7, monthly: 30, quarterly: 90 } as const

/** How the reminder setting reads in a sentence: "We'll remind you to save a copy daily." */
export function reminderSentence(every: keyof typeof REMINDER_DAYS | 'off'): string {
  if (every === 'off') return "Reminders off. We won't ask you to save a copy."
  const when = { daily: 'every day', weekly: 'every week', monthly: 'every month', quarterly: 'every 3 months' }[every]
  return `We'll remind you to save a copy ${when}.`
}

/**
 * Whether Home should ask you to save a copy: whenever the last copy is older
 * than your reminder setting (a month by default). Never when reminders are off.
 *
 * It waits for something worth keeping. Monthly and quarterly wait for a
 * closed month. Daily and weekly were chosen on purpose, so any logged spend
 * counts. "Later" waits a week, or a day when reminders are daily.
 */
export function needsBackupReminder(data: TallyData, today: Date): boolean {
  const every = data.settings.backupReminder
  if (every === 'off') return false
  const closed = closedMonths(data.months).length > 0
  const logged = Object.values(data.months).some((m) => (m.spends ?? []).length > 0)
  if (!closed && !((every === 'daily' || every === 'weekly') && logged)) return false
  const snooze = Math.min(7, REMINDER_DAYS[every])
  if (data.backupLaterAt && today.getTime() - Date.parse(data.backupLaterAt) < snooze * DAY) return false
  if (!data.lastBackupAt) return true
  return today.getTime() - Date.parse(data.lastBackupAt) >= REMINDER_DAYS[every] * DAY
}

/** Downloads a copy of everything as a file, named for today. */
export function downloadCopy(data: TallyData, today: Date): void {
  const blob = new Blob([exportBackup(data)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = backupFileName(today)
  link.click()
  // Safari needs a moment to start the download before the link is thrown away.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** "never", "today", "3 days ago", "2 months ago" */
export function backupAge(lastBackupAt: string | null, today: Date): string {
  if (!lastBackupAt) return 'never'
  const days = Math.floor((today.getTime() - Date.parse(lastBackupAt)) / DAY)
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 45) return `${days} days ago`
  const months = Math.round(days / 30)
  return `${months} months ago`
}
