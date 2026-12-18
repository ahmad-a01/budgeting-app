import type { Appearance } from './appearance'
import { DEFAULT_SPLIT, wantIds, type LeftoverRule, type MonthEntry, type RecurringItem, type Split } from './budget'

/**
 * Everything Sortwell knows lives in one object in the browser's localStorage.
 * It carries a version number: when the shape changes, bump CURRENT_VERSION
 * and add a step to MIGRATIONS so people's saved months upgrade instead of breaking.
 */
export const CURRENT_VERSION = 6
// Still 'tally', the app's first name, so data saved before the rename keeps loading.
const STORAGE_KEY = 'tally'

/** How often Home asks you to save a copy of your budget. */
export type BackupReminder = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'off'

export interface TallyData {
  version: number
  settings: {
    /** The default split for a new month. */
    split: Split
    /** The default choice for leftover money when closing a month. */
    leftoverRule: LeftoverRule
    setupDone: boolean
    /** How often to be reminded to save a copy. Monthly unless changed. */
    backupReminder: BackupReminder
    /** Light, dark, or follow the phone. Missing in data from before checkpoint 37, which means follow the phone. */
    appearance?: Appearance
  }
  recurring: RecurringItem[]
  /** Keyed by month, "2026-11". */
  months: Record<string, MonthEntry>
  lastBackupAt: string | null
  /** When "Later" was tapped on the save-a-copy reminder, to wait a week before asking again. */
  backupLaterAt: string | null
}

export function emptyData(): TallyData {
  return {
    version: CURRENT_VERSION,
    settings: { split: DEFAULT_SPLIT, leftoverRule: 'wants', setupDone: false, backupReminder: 'monthly' },
    recurring: [],
    months: {},
    lastBackupAt: null,
    backupLaterAt: null,
  }
}

type Migration = (old: Record<string, unknown>) => Record<string, unknown>

/** MIGRATIONS[n] upgrades data from version n to n + 1. */
const MIGRATIONS: Record<number, Migration> = {
  // Version 2 (checkpoint 9): each month keeps its own plan. Saved months get
  // the split and leftover choice from settings, and an empty "other wants" line.
  1: (old) => {
    const settings = old.settings as TallyData['settings']
    const months = old.months as Record<string, MonthEntry>
    const upgraded: Record<string, MonthEntry> = {}
    for (const [key, m] of Object.entries(months)) {
      upgraded[key] = {
        ...m,
        split: { ...settings.split },
        plannedAt: m.closedAt,
        otherWants: 0,
        leftoverTo: settings.leftoverRule,
      }
    }
    return { ...old, version: 2, months: upgraded }
  },
  // Version 3 (checkpoint 16): spends are logged during the month. Closed
  // months, and open ones with card or other-wants numbers typed in, keep
  // their line items. Other open months switch to logs; their savings and
  // investments were only last month's numbers copied in, so they start at 0.
  2: (old) => {
    const months = old.months as Record<string, MonthEntry>
    const upgraded: Record<string, MonthEntry> = {}
    for (const [key, m] of Object.entries(months)) {
      const items = !!m.closedAt || m.creditCard > 0 || m.creditCardWants > 0 || m.otherWants > 0
      upgraded[key] = {
        ...m,
        spends: [],
        covers: [],
        tracking: items ? 'items' : 'logs',
        ...(items ? {} : { savings: 0, investments: 0 }),
      }
    }
    return { ...old, version: 3, months: upgraded }
  },
  // Version 4 (checkpoint 22): bills entered during setup weren't reaching the
  // month that was already started, so they showed $0 set aside. Open months
  // being logged take the setup amount for any bill still at $0 that you
  // haven't entered a real amount for.
  3: (old) => {
    const recurring = (old.recurring ?? []) as RecurringItem[]
    const months = old.months as Record<string, MonthEntry>
    const upgraded: Record<string, MonthEntry> = {}
    for (const [key, m] of Object.entries(months)) {
      const fix = !m.closedAt && m.tracking === 'logs'
      const confirmed = new Set(m.confirmedBills ?? [])
      const bills = { ...m.bills }
      if (fix) for (const r of recurring) if (bills[r.id] === 0 && r.amount > 0 && !confirmed.has(r.id)) bills[r.id] = r.amount
      upgraded[key] = { ...m, bills }
    }
    return { ...old, version: 4, months: upgraded }
  },
  // Version 5 (checkpoint 25): subscriptions count as Wants, not Needs. Open
  // months move their subscriptions (and any already logged as paid) to
  // Wants. Closed months keep them in Needs, so their results don't change.
  4: (old) => {
    const wants = wantIds((old.recurring ?? []) as RecurringItem[])
    const months = old.months as Record<string, MonthEntry>
    const upgraded: Record<string, MonthEntry> = {}
    for (const [key, m] of Object.entries(months)) {
      upgraded[key] = m.closedAt
        ? m
        : {
            ...m,
            wantBills: wants,
            spends: (m.spends ?? []).map((s) => (s.billId && wants.includes(s.billId) ? { ...s, bucket: 'wants' as const } : s)),
          }
    }
    return { ...old, version: 5, months: upgraded }
  },
  // Version 6 (checkpoint 30): a reminder to save a copy, monthly by default.
  5: (old) => ({
    ...old,
    version: 6,
    settings: { ...(old.settings as object), backupReminder: 'monthly' },
    backupLaterAt: null,
  }),
}

export function migrate(raw: unknown): TallyData {
  if (!raw || typeof raw !== 'object' || typeof (raw as { version?: unknown }).version !== 'number') {
    throw new Error('This is not a Sortwell backup.')
  }
  let data = raw as Record<string, unknown>
  let version = data.version as number
  if (version > CURRENT_VERSION) {
    throw new Error('This backup is from a newer version of Sortwell. Reload the app and try again.')
  }
  while (version < CURRENT_VERSION) {
    const step = MIGRATIONS[version]
    if (!step) throw new Error(`No upgrade path from version ${version}.`)
    data = step(data)
    version = data.version as number
  }
  return data as unknown as TallyData
}

export function load(store: Storage = localStorage): TallyData {
  const text = store.getItem(STORAGE_KEY)
  if (!text) return emptyData()
  try {
    return migrate(JSON.parse(text))
  } catch {
    // Keep the unreadable copy so nothing is lost, then start fresh.
    store.setItem(`${STORAGE_KEY}-unreadable-${Date.now()}`, text)
    return emptyData()
  }
}

export function save(data: TallyData, store: Storage = localStorage): void {
  store.setItem(STORAGE_KEY, JSON.stringify(data))
}

/** The backup file's contents. */
export function exportBackup(data: TallyData): string {
  return JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2)
}

export function importBackup(text: string): TallyData {
  const parsed: unknown = JSON.parse(text)
  const data = migrate(parsed)
  delete (data as Partial<{ exportedAt: string }> & TallyData).exportedAt
  return data
}

/**
 * Ask the browser not to clear Sortwell's data when space runs low.
 * Safari also keeps data safe once the app is added to the home screen.
 */
export async function requestPersistence(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false
  return navigator.storage.persist()
}
