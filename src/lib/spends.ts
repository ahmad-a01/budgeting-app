import { billBucket, spentByBucket, type Bucket, type Cover, type MonthEntry, type RecurringItem, type Spend } from './budget'
import { newId } from './id'
import { guessBucket, normalize } from './guess'
import type { Cents } from './money'
import { BUCKETS, monthTargets } from './plan'
import type { TallyData } from './storage'

/** Where one bucket stands right now, during the month. */
export interface BucketLeft {
  bucket: Bucket
  /** The bucket's target this month, after any covers. */
  target: Cents
  /** Set aside up front: bills in Needs, subscriptions in Wants. */
  reserved: Cents
  /** Logged so far. For Savings, this is what's been put away. */
  spent: Cents
  /** target − reserved − spent. Negative means the bucket went over. */
  left: Cents
}

/** True once a bill has been logged as paid this month. */
export function isPaid(entry: Pick<MonthEntry, 'spends'>, billId: string): boolean {
  return entry.spends.some((s) => s.billId === billId)
}

/** What's still set aside this month, per bucket: every bill or subscription not yet logged as paid. */
export function reservedBills(entry: Pick<MonthEntry, 'bills' | 'spends' | 'wantBills'>): Record<Bucket, Cents> {
  const reserved: Record<Bucket, Cents> = { needs: 0, future: 0, wants: 0 }
  for (const [id, c] of Object.entries(entry.bills)) if (!isPaid(entry, id)) reserved[billBucket(entry, id)] += c
  return reserved
}

/**
 * Log a set-aside bill as paid: it becomes a spend in its bucket (Needs for a
 * bill, Wants for a subscription) with its name, so its stripes turn solid. The amount paid becomes this month's
 * real amount for the bill, so an estimate stops being one.
 */
export function payBill(entry: MonthEntry, item: RecurringItem, amount: Cents, day: string): MonthEntry {
  return addSpend(setBill(entry, item.id, amount), { amount, label: item.name, bucket: billBucket(entry, item.id), day, billId: item.id })
}

/**
 * The unpaid bill a new spend is paying, if its label is the bill's name
 * ("Spotify") and it's in the bill's bucket. Then logging it the long way
 * doesn't count it twice.
 */
export function billForSpend(entry: MonthEntry, recurring: RecurringItem[], spend: Pick<Spend, 'label' | 'bucket'>): RecurringItem | undefined {
  const name = spend.label.trim().toLowerCase()
  return recurring.find(
    (r) => r.name.trim().toLowerCase() === name && entry.bills[r.id] !== undefined && billBucket(entry, r.id) === spend.bucket && !isPaid(entry, r.id),
  )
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
    const r = reserved[bucket]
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

/** Change this month's amount for one bill, such as when an estimated bill arrives. It's no longer a guess. */
export function setBill(entry: MonthEntry, id: string, amount: Cents): MonthEntry {
  const confirmed = new Set(entry.confirmedBills ?? [])
  confirmed.add(id)
  return { ...entry, bills: { ...entry.bills, [id]: amount }, confirmedBills: [...confirmed] }
}

/**
 * True when this month's amount for a bill is still a guess: it was set up
 * as "changes each month" and the real amount hasn't been entered yet.
 */
export function isEstimate(entry: MonthEntry, item: RecurringItem): boolean {
  return item.varies && !(entry.confirmedBills ?? []).includes(item.id)
}

/** Move `amount` of one bucket's target to another, to cover going over. */
export function addCover(entry: MonthEntry, from: Bucket, to: Bucket, amount: Cents): MonthEntry {
  const cover: Cover = { id: newId(), from, to, amount }
  return { ...entry, covers: [...entry.covers, cover] }
}

/**
 * Covers in and out of a bucket, added up to one total per other bucket:
 * three covers from Savings read as one "$61 covered from Savings".
 */
export function coverTotals(entry: Pick<MonthEntry, 'covers'>, bucket: Bucket): { bucket: Bucket; direction: 'in' | 'out'; amount: Cents }[] {
  const total = (from: Bucket, to: Bucket) => entry.covers.filter((c) => c.from === from && c.to === to).reduce((sum, c) => sum + c.amount, 0)
  return BUCKETS.filter((b) => b !== bucket)
    .flatMap((b) => [
      { bucket: b, direction: 'in' as const, amount: total(b, bucket) },
      { bucket: b, direction: 'out' as const, amount: total(bucket, b) },
    ])
    .filter((t) => t.amount > 0)
}

/**
 * Buckets that could cover `bucket` going over: the other two. The other
 * spending bucket comes first and Savings last, because taking from savings
 * undoes a goal. Each says whether it has enough spare to cover it all.
 */
export function coverOptions(entry: MonthEntry, bucket: Bucket): { bucket: Bucket; spare: Cents; enough: boolean }[] {
  const left = leftFor(entry)
  const over = Math.max(-left[bucket].left, 0)
  return BUCKETS.filter((b) => b !== bucket)
    .map((b) => ({ bucket: b, spare: Math.max(left[b].left, 0), enough: left[b].left >= over }))
    .sort((a, b) => Number(a.bucket === 'future') - Number(b.bucket === 'future') || b.spare - a.spare)
}

const STARTER_LABELS: { label: string; bucket: Bucket }[] = [
  { label: 'Groceries', bucket: 'needs' },
  { label: 'Gas', bucket: 'needs' },
  { label: 'Takeout', bucket: 'wants' },
  { label: 'Coffee', bucket: 'wants' },
  { label: 'Emergency fund', bucket: 'future' },
  { label: 'Investing', bucket: 'future' },
]

function allSpends(data: TallyData): Spend[] {
  return Object.values(data.months)
    .sort((a, b) => b.month.localeCompare(a.month))
    .flatMap((m) => m.spends ?? [])
    .filter((s) => !s.billId)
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

/**
 * The bucket to recommend for anything typed, in this order:
 * 1. The same label you logged before (you know your money best).
 * 2. A past label that shares a word with it ("Joe's pizza" after "Joe's").
 * 3. The word lists in guess.ts, which forgive typos.
 * 4. Otherwise the spending bucket you log to most, or Wants when there's no history:
 *    something unfamiliar is more often a want than a need, and it's one tap to change.
 * Empty text recommends nothing.
 */
export function recommendBucket(data: TallyData, label: string): Bucket | undefined {
  const typed = normalize(label)
  if (typed.length < 2) return undefined
  const known = bucketForLabel(data, label)
  if (known) return known

  const spends = allSpends(data)
  const words = typed.split(' ').filter((w) => w.length >= 4)
  const shared = spends.find((s) => normalize(s.label).split(' ').some((w) => words.includes(w)))
  if (shared) return shared.bucket

  const guess = guessBucket(label)
  if (guess) return guess

  const needs = spends.filter((s) => s.bucket === 'needs').length
  const wants = spends.filter((s) => s.bucket === 'wants').length
  return needs > wants ? 'needs' : 'wants'
}

/**
 * Quick-pick labels: the ones you use most, topped up with common starters,
 * four in all. Given a bucket, only labels for that bucket.
 */
export function quickLabels(data: TallyData, count = 4, bucket?: Bucket): string[] {
  const counts = new Map<string, { label: string; n: number }>()
  for (const s of allSpends(data)) {
    if (bucket && s.bucket !== bucket) continue
    const key = s.label.trim().toLowerCase()
    if (!key) continue
    const current = counts.get(key)
    if (current) current.n += 1
    else counts.set(key, { label: s.label.trim(), n: 1 })
  }
  const used = [...counts.values()].sort((a, b) => b.n - a.n).map((c) => c.label)
  for (const s of STARTER_LABELS) {
    if (bucket && s.bucket !== bucket) continue
    if (!used.some((u) => u.toLowerCase() === s.label.toLowerCase())) used.push(s.label)
  }
  return used.slice(0, count)
}

/** "Sat, Dec 13" for "2026-12-13". */
export function dayLabel(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/** A bucket's spends, newest day first. */
export function spendsIn(entry: MonthEntry, bucket: Bucket): Spend[] {
  return entry.spends.filter((s) => s.bucket === bucket).sort((a, b) => b.day.localeCompare(a.day))
}
