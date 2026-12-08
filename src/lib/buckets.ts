/** The three buckets as people see them: name, a short hint and their colour. */
export const BUCKET_INFO = [
  { key: 'needs', name: 'Needs', hint: 'Rent, bills, card, subscriptions', color: 'bg-needs' },
  { key: 'future', name: 'Future you', hint: 'Savings and investing', color: 'bg-future' },
  { key: 'wants', name: 'Wants', hint: 'Fun, treats, going out', color: 'bg-wants' },
] as const
