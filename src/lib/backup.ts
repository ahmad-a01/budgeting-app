import { closedMonths } from './history'
import type { TallyData } from './storage'

const DAY = 24 * 60 * 60 * 1000

/** "sortwell-backup-2026-12-06.json". Old tally-backup files still restore: only the name changed. */
export function backupFileName(today: Date): string {
  const y = today.getFullYear()
  const m = String(today.getMonth() + 1).padStart(2, '0')
  const d = String(today.getDate()).padStart(2, '0')
  return `sortwell-backup-${y}-${m}-${d}.json`
}

/**
 * Whether to show a gentle "save a copy" nudge. Only once there's something
 * worth losing (two closed months), and then only if there's no copy yet, or
 * the last copy is over 90 days old and a month has been closed since.
 */
export function needsBackupReminder(data: TallyData, today: Date): boolean {
  const closed = closedMonths(data.months)
  if (closed.length < 2) return false
  if (!data.lastBackupAt) return true
  const last = Date.parse(data.lastBackupAt)
  const closedSince = closed.some((m) => m.closedAt && Date.parse(m.closedAt) > last)
  return today.getTime() - last > 90 * DAY && closedSince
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
