# Checkpoint 25: Subscriptions are wants

Pull request: [#25](https://github.com/ahmad-a01/budgeting-app/pull/25)

Subscriptions like Spotify or Netflix now come out of **Wants**, not Needs. They're set aside in Wants at the start of the month (striped marigold) and have the same one-tap **Log it** as bills. A subscription you really need, like a medical plan, goes under **Bills** and stays in Needs.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/budget.ts` | Each month keeps `wantBills`: the ids of its subscriptions. `billBucket()` says which bucket a bill counts in. Month-end totals put subscriptions in Wants. |
| `src/lib/spends.ts` | "Set aside" is now worked out per bucket, so Wants can have money set aside too. Logging a subscription makes a Wants spend. |
| `src/lib/month.ts` | New months, and months that follow setup changes, mark their subscriptions as wants. |
| `src/lib/storage.ts` | Data version 5: your open month moves its subscriptions (paid ones too) to Wants. Closed months are left alone. |
| `src/screens/BucketDetail.tsx` | Wants gets a "Set aside for subscriptions" list with Log it. |
| `src/components/BucketCards.tsx`, `src/index.css` | Marigold stripes for subscriptions set aside in Wants. |
| `src/screens/SetupBills.tsx`, `src/screens/SuggestSplit.tsx`, `src/lib/buckets.ts` | Wording: "Bills · Needs", "Subscriptions · Wants", and a line on where a needed subscription goes. "Help me choose" no longer counts subscriptions as needs. |
| `src/screens/Review.tsx` | The older close-month screen lists subscriptions under whichever bucket they counted in. |

## Decisions and reasoning

### Holistically a want, with a way out

Most subscriptions are nice to have. Calling them needs made Needs look bigger than it really is and made the split suggestion less honest. Rather than a switch on every subscription, there's one simple rule: **Subscriptions are wants. If it's a real need, add it as a bill.** You don't have to learn anything new to handle the exception.

### The month remembers its own rule

Which bills count as wants is saved in each month (`wantBills`), not worked out from setup every time. So a month you closed in November, when subscriptions were still needs, keeps the same results in History. Only your open month switched over.

### Stripes in the bucket's own colour

Money set aside reads the same way in both buckets: stripes for set aside, solid for spent. Wants uses marigold stripes so you can tell at a glance which bucket the money is waiting in.

## Concepts

### Snapshotting a rule

When a rule can change later, store the result of the rule with the thing it applied to. Here, every month stores which of its bills were wants. Changing the rule then affects new months only, and old ones stay true to what happened.

## Try it yourself

1. Open Wants: your subscriptions are set aside there, and Needs only has bills.
2. Tap "Log it" on a subscription and watch the marigold stripes turn solid.
3. In Settings, Monthly bills, add a medical plan under Bills. It shows up in Needs.
