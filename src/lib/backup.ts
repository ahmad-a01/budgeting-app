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
export const REMINDER_DAYS = { monthly: 30, quarterly: 90 } as const

/**
 * Whether Home should ask you to save a copy. Only once a month has been
 * closed (there's something worth keeping), then whenever the last copy is
 * older than your reminder setting: a month by default, or three. Never when
 * reminders are off, and not for a week after you tap "Later".
 */
export function needsBackupReminder(data: TallyData, today: Date): boolean {
  const every = data.settings.backupReminder
  if (every === 'off') return false
  if (closedMonths(data.months).length === 0) return false
  if (data.backupLaterAt && today.getTime() - Date.parse(data.backupLaterAt) < 7 * DAY) return false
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
