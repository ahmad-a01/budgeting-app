import type { Bucket, MonthEntry } from '../lib/budget'
import { BUCKET_INFO } from '../lib/buckets'
import { formatCents } from '../lib/money'
import { dailyPace, daysLeft } from '../lib/month'
import { leftFor, type BucketLeft } from '../lib/spends'
import { Card } from './ui'

interface Props {
  entry: MonthEntry
  /** Opens a bucket's details. Leave out to show the cards without links. */
  onOpen?: (bucket: Bucket) => void
  /** Today, for the daily pace under Wants. Leave out to show no pace. */
  today?: Date
}

/** "left, about $27 a day": what's left in Wants, as a calm amount per day. */
function paceWord(b: BucketLeft, monthKey: string, today?: Date): string | undefined {
  if (b.bucket !== 'wants' || !today) return undefined
  const pace = dailyPace(b.left, monthKey, today)
  if (pace === undefined) return undefined
  return daysLeft(today) === 1 ? 'left for today' : `left, about ${formatCents(pace)} a day`
}

/** Plain words under the big number. Savings is a goal you fill, so it reads differently. */
function describe(b: BucketLeft): { big: string; word: string; line: string; over: boolean } {
  const over = b.left < 0
  if (b.bucket === 'future') {
    return over || b.left === 0
      ? { big: formatCents(b.spent), word: 'put away. Target reached', line: `Target ${formatCents(b.target)}`, over: false }
      : { big: formatCents(b.left), word: 'still to put away', line: b.spent > 0 ? `${formatCents(b.spent)} put away so far` : 'Nothing put away yet', over: false }
  }
  const parts = []
  if (b.reserved > 0) parts.push(`${formatCents(b.reserved)} set aside for ${b.bucket === 'wants' ? 'subscriptions' : 'bills'}`)
  parts.push(b.spent > 0 ? `${formatCents(b.spent)} spent` : 'Nothing spent yet')
  return over
    ? { big: `−${formatCents(-b.left)}`, word: 'over', line: parts.join(' · '), over: true }
    : { big: formatCents(b.left), word: 'left to spend', line: parts.join(' · '), over: false }
}

/** The bar: bills set aside (striped), spent (solid), and what's left (empty). */
function Bar({ b, color }: { b: BucketLeft; color: string }) {
  const used = b.reserved + b.spent
  if (b.left < 0) {
    // Over: the whole bar is used, with the part past the target in red at the end.
    const overShare = Math.min((-b.left / used) * 100, 100)
    return (
      <div className={`flex h-2.5 overflow-hidden rounded-full ${color}`}>
        <div className="flex-1" />
        <div className="bg-over" style={{ width: `${Math.max(overShare, 2)}%` }} />
      </div>
    )
  }
  const pct = (c: number) => (b.target > 0 ? (c / b.target) * 100 : 0)
  return (
    <div className="flex h-2.5 overflow-hidden rounded-full bg-line shadow-[inset_0_1px_2px_rgba(42,36,32,0.15)]">
      {b.reserved > 0 && <div className={`${b.bucket === 'wants' ? 'held-wants' : 'held'} transition-[width] duration-500`} style={{ width: `${pct(b.reserved)}%` }} />}
      <div className={`${color} transition-[width] duration-500`} style={{ width: `${pct(b.spent)}%` }} />
    </div>
  )
}

/**
 * The month as three buckets, each with what's left right now. The big number
 * is the one thing to look at; the line under the bar says where it came from.
 */
export function BucketCards({ entry, onOpen, today }: Props) {
  const left = leftFor(entry)
  return (
    <ul className="flex flex-col gap-3.5">
      {BUCKET_INFO.map((info) => {
        const b = left[info.key]
        const described = describe(b)
        const d = { ...described, word: paceWord(b, entry.month, today) ?? described.word }
        const body = (
          <>
            <span className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold">
                <span className={`size-3 rounded ${info.color}`} />
                {info.name}
              </span>
              <span className="tabular text-[13px] text-ink-soft">of {formatCents(b.target)}</span>
            </span>
            <span className="flex items-baseline gap-2">
              <span className={`tabular font-serif text-[36px] leading-none font-medium ${d.over ? 'text-over' : ''}`}>{d.big}</span>
              <span className={`text-[15px] ${d.over ? 'font-semibold text-over' : 'text-ink-soft'}`}>{d.word}</span>
            </span>
            <Bar b={b} color={info.color} />
            <span className="tabular text-[13px] text-ink-soft">{d.line}</span>
          </>
        )
        const label = `${info.name}: ${d.big} ${d.word}. ${d.line}.`
        return (
          <li key={info.key}>
            <Card className={d.over ? 'border-over-line!' : ''}>
              {onOpen ? (
                <button type="button" aria-label={label} onClick={() => onOpen(info.key)} className="flex w-full flex-col gap-2.5 px-[18px] py-4 text-left">
                  {body}
                </button>
              ) : (
                <div aria-label={label} role="group" className="flex flex-col gap-2.5 px-[18px] py-4">
                  {body}
                </div>
              )}
            </Card>
          </li>
        )
      })}
    </ul>
  )
}
