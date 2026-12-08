import { DEFAULT_SPLIT, type MonthEntry } from './budget'

/** The plan fields every month has since version 2, for test fixtures that only care about line items. */
export const planFields: Pick<MonthEntry, 'split' | 'plannedAt' | 'otherWants' | 'leftoverTo'> = {
  split: DEFAULT_SPLIT,
  plannedAt: null,
  otherWants: 0,
  leftoverTo: 'wants',
}
