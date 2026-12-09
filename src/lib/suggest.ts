import type { Split } from './budget'
import type { Cents } from './money'

export interface Suggestion {
  split: Split
  /** Needs as a share of income, to one decimal place, for explaining the choice. */
  needsShare: number
  /** One or two plain sentences on why this split. */
  reason: string
}

/**
 * Suggest a split from what your needs cost.
 *
 * 1. Work out what share of income your needs take.
 * 2. Round it up to the next 5%, so there's a little cushion, but never below 50%.
 * 3. Split what's left between future you and wants: up to 30% for future you,
 *    with wants getting 10 to 20%. When there's very little left, share it evenly.
 *
 * So $2,000 of needs on $3,500 (57%) gives 60/30/10, and $1,500 (43%) gives 50/30/20.
 */
export function suggestSplit(income: Cents, needs: Cents): Suggestion | null {
  if (income <= 0) return null
  const needsShare = Math.round((needs / income) * 1000) / 10

  if (needs > income) {
    return {
      split: { needs: 100, future: 0, wants: 0 },
      needsShare,
      reason: `Your needs come to more than your take-home pay this month. Tally will still track it honestly. Lowering one need, or any extra income, would free up room for future you.`,
    }
  }

  const needsPct = Math.min(100, Math.max(50, Math.ceil(needsShare / 5) * 5))
  const rest = 100 - needsPct
  const wants = rest >= 40 ? Math.min(20, rest - 30) : rest >= 20 ? 10 : Math.floor(rest / 2 / 5) * 5
  const future = rest - wants
  const split = { needs: needsPct, future, wants }
  const share = `${Math.round(needsShare)}%`

  const reason =
    needsShare <= 50
      ? `Your needs take about ${share} of your income. ${needsPct}/${future}/${wants} covers them with room to spare, so ${future}% can go to future you and ${wants}% is yours to enjoy.`
      : needsShare <= 85
        ? `Your needs take about ${share} of your income. Rounding up to ${needsPct}% gives a small cushion, and leaves ${future}% for future you and ${wants}% for wants.`
        : `Your needs take about ${share} of your income, which leaves little room. ${needsPct}/${future}/${wants} keeps something going to future you. Lowering one need would give you more space.`

  return { split, needsShare, reason }
}
