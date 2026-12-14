import { spentByBucket, type Bucket, type Cover, type MonthEntry, type RecurringItem, type Spend } from './budget'
import { newId } from './id'
import type { Cents } from './money'
import { BUCKETS, monthTargets } from './plan'
import type { TallyData } from './storage'

/** Where one bucket stands right now, during the month. */
export interface BucketLeft {
  bucket: Bucket
  /** The bucket's target this month, after any covers. */
  target: Cents
  /** Set aside up front for bills. Only Needs has these. */
  reserved: Cents
  /** Logged so far. For Savings, this is what's been put away. */
  spent: Cents
  /** target − reserved − spent. Negative means the bucket went over. */
  left: Cents
}

/** The bills set aside in Needs this month. */
export function reservedBills(entry: Pick<MonthEntry, 'bills'>): Cents {
  return Object.values(entry.bills).reduce((sum, c) => sum + c, 0)
}

/**
 * The live "what's left" for each bucket. Needs starts with its bills taken
 * out (rent and internet are as good as spent the day the month starts), then
 * every logged spend comes off its bucket.
 */
export function leftFor(entry: MonthEntry): Record<Bucket, BucketLeft> {
  const targets = monthTargets(entry)
  const spent = spentByBucket(entry.spends)
  const reserved = reservedBills(entry)
  const result = {} as Record<Bucket, BucketLeft>
  for (const bucket of BUCKETS) {
    const r = bucket === 'needs' ? reserved : 0
    result[bucket] = { bucket, target: targets[bucket], reserved: r, spent: spent[bucket], left: targets[bucket] - r - spent[bucket] }
  }
  return result
}

/** "2026-12-13" for a date, in the person's own time zone. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Log a new spend. Newest first, so the list reads like a diary. */
export function addSpend(entry: MonthEntry, spend: Omit<Spend, 'id'>): MonthEntry {
  return { ...entry, spends: [{ ...spend, id: newId() }, ...entry.spends] }
}

export function updateSpend(entry: MonthEntry, spend: Spend): MonthEntry {
  return { ...entry, spends: entry.spends.map((s) => (s.id === spend.id ? spend : s)) }
}

export function removeSpend(entry: MonthEntry, id: string): MonthEntry {
  return { ...entry, spends: entry.spends.filter((s) => s.id !== id) }
}

/** Change this month's amount for one bill, such as when an estimated bill arrives. */
export function setBill(entry: MonthEntry, id: string, amount: Cents): MonthEntry {
  return { ...entry, bills: { ...entry.bills, [id]: amount } }
}

/** True when a bill's amount is a guess until it arrives (set up as "changes each month"). */
export function isEstimate(item: RecurringItem): boolean {
  return item.varies
}

/** Move `amount` of one bucket's target to another, to cover going over. */
export function addCover(entry: MonthEntry, from: Bucket, to: Bucket, amount: Cents): MonthEntry {
  const cover: Cover = { id: newId(), from, to, amount }
  return { ...entry, covers: [...entry.covers, cover] }
}

/**
 * Buckets that could cover `bucket` going over by `amount`: the other two,
 * most spare first. Each says whether it has enough spare to cover it all.
 */
export function coverOptions(entry: MonthEntry, bucket: Bucket): { bucket: Bucket; spare: Cents; enough: boolean }[] {
  const left = leftFor(entry)
  const over = Math.max(-left[bucket].left, 0)
  return BUCKETS.filter((b) => b !== bucket)
    .map((b) => ({ bucket: b, spare: Math.max(left[b].left, 0), enough: left[b].left >= over }))
    .sort((a, b) => b.spare - a.spare)
}

const STARTER_LABELS: { label: string; bucket: Bucket }[] = [
  { label: 'Groceries', bucket: 'needs' },
  { label: 'Gas', bucket: 'needs' },
  { label: 'Takeout', bucket: 'wants' },
  { label: 'Coffee', bucket: 'wants' },
]

function allSpends(data: TallyData): Spend[] {
  return Object.values(data.months)
    .sort((a, b) => b.month.localeCompare(a.month))
    .flatMap((m) => m.spends ?? [])
}

/**
 * Which bucket a label usually goes in: the bucket of the latest spend with
 * the same label (ignoring capitals), or a starter guess for common ones.
 */
export function bucketForLabel(data: TallyData, label: string): Bucket | undefined {
  const name = label.trim().toLowerCase()
  if (!name) return undefined
  const match = allSpends(data).find((s) => s.label.trim().toLowerCase() === name)
  return match?.bucket ?? STARTER_LABELS.find((s) => s.label.toLowerCase() === name)?.bucket
}

/** Quick-pick labels: the ones you use most, topped up with common starters, four in all. */
export function quickLabels(data: TallyData, count = 4): string[] {
  const counts = new Map<string, { label: string; n: number }>()
  for (const s of allSpends(data)) {
    const key = s.label.trim().toLowerCase()
    if (!key) continue
    const current = counts.get(key)
    if (current) current.n += 1
    else counts.set(key, { label: s.label.trim(), n: 1 })
  }
  const used = [...counts.values()].sort((a, b) => b.n - a.n).map((c) => c.label)
  for (const s of STARTER_LABELS) {
    if (!used.some((u) => u.toLowerCase() === s.label.toLowerCase())) used.push(s.label)
  }
  return used.slice(0, count)
}
