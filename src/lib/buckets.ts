/** The three buckets as people see them: name, a short hint and their colour. */
export const BUCKET_INFO = [
  { key: 'needs', name: 'Needs', hint: 'Rent, bills, card', color: 'bg-needs' },
  { key: 'future', name: 'Savings', hint: 'Saving and investing', color: 'bg-future' },
  { key: 'wants', name: 'Wants', hint: 'Fun, treats, subscriptions', color: 'bg-wants' },
] as const
