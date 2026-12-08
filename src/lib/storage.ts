import { actualFromItems, DEFAULT_SPLIT, type LeftoverRule, type MonthEntry, type RecurringItem, type Split } from './budget'

/**
 * Everything Tally knows lives in one object in the browser's localStorage.
 * It carries a version number: when the shape changes, bump CURRENT_VERSION
 * and add a step to MIGRATIONS so people's saved months upgrade instead of breaking.
 */
export const CURRENT_VERSION = 2
const STORAGE_KEY = 'tally'

export interface TallyData {
  version: number
  settings: {
    /** The default split for a new month. */
    split: Split
    /** The default choice for leftover money when closing a month. */
    leftoverRule: LeftoverRule
    setupDone: boolean
  }
  recurring: RecurringItem[]
  /** Keyed by month, "2026-11". */
  months: Record<string, MonthEntry>
  lastBackupAt: string | null
}

export function emptyData(): TallyData {
  return {
    version: CURRENT_VERSION,
    settings: { split: DEFAULT_SPLIT, leftoverRule: 'wants', setupDone: false },
    recurring: [],
    months: {},
    lastBackupAt: null,
  }
}

type Migration = (old: Record<string, unknown>) => Record<string, unknown>

/** MIGRATIONS[n] upgrades data from version n to n + 1. */
const MIGRATIONS: Record<number, Migration> = {
  // Version 2 (checkpoint 9): each month keeps its own plan and actual totals.
  // Saved months get the split and leftover choice from settings, and their
  // actual totals are worked out from the line items they already have.
  1: (old) => {
    const settings = old.settings as TallyData['settings']
    const months = old.months as Record<string, MonthEntry>
    const upgraded: Record<string, MonthEntry> = {}
    for (const [key, m] of Object.entries(months)) {
      upgraded[key] = {
        ...m,
        split: { ...settings.split },
        plannedAt: m.closedAt,
        actual: actualFromItems(m),
        leftoverTo: settings.leftoverRule,
      }
    }
    return { ...old, version: 2, months: upgraded }
  },
}

export function migrate(raw: unknown): TallyData {
  if (!raw || typeof raw !== 'object' || typeof (raw as { version?: unknown }).version !== 'number') {
    throw new Error('This is not Tally data.')
  }
  let data = raw as Record<string, unknown>
  let version = data.version as number
  if (version > CURRENT_VERSION) {
    throw new Error('This backup is from a newer version of Tally. Reload the app and try again.')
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
 * Ask the browser not to clear Tally's data when space runs low.
 * Safari also keeps data safe once the app is added to the home screen.
 */
export async function requestPersistence(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false
  return navigator.storage.persist()
}
