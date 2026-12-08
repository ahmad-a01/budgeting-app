import { DEFAULT_SPLIT, type MonthEntry } from './budget'

/** The plan fields every month has since version 2, for test fixtures that only care about line items. */
export const planFields: Pick<MonthEntry, 'split' | 'plannedAt' | 'actual' | 'leftoverTo'> = {
  split: DEFAULT_SPLIT,
  plannedAt: null,
  actual: { needs: 0, future: 0, wants: 0 },
  leftoverTo: 'wants',
}
