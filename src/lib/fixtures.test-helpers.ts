import { DEFAULT_SPLIT, type MonthEntry } from './budget'

/** The plan fields every month has since version 3, for test fixtures that only care about line items. */
export const planFields: Pick<MonthEntry, 'split' | 'plannedAt' | 'otherWants' | 'leftoverTo' | 'spends' | 'covers' | 'tracking'> = {
  split: DEFAULT_SPLIT,
  plannedAt: null,
  otherWants: 0,
  leftoverTo: 'wants',
  spends: [],
  covers: [],
  tracking: 'items',
}
