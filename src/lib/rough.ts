import type { Bucket, MonthEntry, RoughAnswer, RoughCheckIn } from './budget'

/** Everything starts at "About right", so a month can be closed with one tap. */
export const ROUGH_DEFAULT: RoughCheckIn = { needs: 'about', future: 'about', wants: 'about' }

export const ROUGH_ANSWERS: RoughAnswer[] = ['under', 'about', 'over']

/**
 * Whether closing this month should ask roughly how it went: it was a month
 * for logging, and nothing was logged except bills marked as paid.
 */
export function needsRoughCheckIn(entry: MonthEntry): boolean {
  return entry.tracking === 'logs' && !entry.spends.some((s) => !s.billId)
}

/** The words on each choice. Savings is a goal, so it reads Less / More. */
export function roughLabel(bucket: Bucket, answer: RoughAnswer): string {
  if (answer === 'about') return 'About right'
  if (bucket === 'future') return answer === 'under' ? 'Less' : 'More'
  return answer === 'under' ? 'Under' : 'Over'
}

/** Under or about right is a hit for needs and wants; about right or more is a hit for savings. */
export function roughHit(bucket: Bucket, answer: RoughAnswer): boolean {
  return bucket === 'future' ? answer !== 'under' : answer !== 'over'
}

const NAMES: Record<Bucket, string> = { needs: 'Needs', future: 'savings', wants: 'wants' }

/** "Needs about right, savings more, wants over." */
export function roughSummary(rough: RoughCheckIn): string {
  const parts = (['needs', 'future', 'wants'] as Bucket[]).map((b) => `${NAMES[b]} ${roughLabel(b, rough[b]).toLowerCase()}`)
  return `${parts[0]}, ${parts[1]}, ${parts[2]}.`
}
