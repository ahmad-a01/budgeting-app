# Checkpoint 9: Plan and actual, in the data

Pull request: [#9](https://github.com/ahmad-a01/budgeting-app/pull/9)

This is the first step of reworking Tally around your monthly loop: **plan at the start of the month, check at the end.** Nothing on screen changes yet. This checkpoint teaches the data and the math the new screens will use, and safely upgrades any months you've already saved.

## The new loop, in one picture

```
Start of month          During the month          End of month
--------------          ----------------          ------------
Income + split   ->     Look at your targets  ->  Enter your line items
= 3 dollar targets                                They add up per bucket
                                                  Hit or missed?
                                                  Leftover -> savings or wants
                                                  Close the month
```

## What changed

| File | What it does |
| --- | --- |
| `src/lib/budget.ts` | Each month now stores its own `split`, `plannedAt` and `leftoverTo` choice, plus a new `otherWants` line. New `actualFromItems()` adds the line items up into bucket totals. |
| `src/lib/plan.ts` | New. The math for the loop: `targetsFor()`, `isHit()`, `checkMonth()`, `withLeftover()`. |
| `src/lib/plan.test.ts` | Tests for all of it, including the upgrade of saved data. |
| `src/lib/storage.ts` | Data version goes from 1 to 2, with an upgrade step. |
| `src/lib/month.ts` | New months start with the default split and leftover choice. |
| `src/lib/fixtures.test-helpers.ts` | A small shared piece for the tests' example months. |

## Decisions and reasoning

### Each month keeps its own plan

Before, there was one split in settings and every month was judged against it. Now the split in settings is only the **default** for a new month, and each month copies it. That means you can try 50/30/20 for a tight month without rewriting the past: October stays judged against the plan October actually had.

The same goes for leftover. You said you'd decide each month whether extra goes to savings or wants, so `leftoverTo` lives on the month, with the setting as the starting choice.

### Targets that add up to the cent

60% of $1,000.01 isn't a whole number of cents. `targetsFor()` rounds each share down, then hands the spare cent or two to the buckets that lost the most in rounding. So your three targets always add up to exactly your income, and you never see "$3,000 + $1,500 + $500 = $4,999.99".

### What counts as a hit

Needs and wants are **limits**: spending at or under the target is a hit. Future you (savings and investing) is a **goal**: putting in at least the target is a hit. That's in `isHit()`, and it's why spending $200 less on needs is good news, but saving $200 less isn't.

### Your line items decide the actual totals

You chose to itemize at the end of each month, so the three actual totals are never typed in directly. `actualFromItems()` adds them up:

| Bucket | Adds up |
| --- | --- |
| Needs | Bills and subscriptions, plus the card, minus the card's wants |
| Future you | Savings plus investments |
| Wants | The card's wants, plus other wants |

**Other wants** is new: wants you paid some other way than the card, like cash or debit. Without it, a $60 concert paid by debit would never show up against your wants target.

### Your saved months come along

Changing the shape of saved data could break the app for anyone who's already used it. Checkpoint 1 set up a **migration** system for exactly this moment. The version 1 to 2 step gives every saved month:

| New field | Filled with |
| --- | --- |
| `split` | Your split from settings |
| `leftoverTo` | Your leftover choice from settings |
| `otherWants` | $0 |
| `plannedAt` | The date it was closed (old months were planned and closed at once) |

Nothing is thrown away, and every line item stays.

## Concepts

### Migrations

Your data lives in your browser, not on a server, so there's no way to "fix everyone's database" from GitHub. Instead, the app carries a version number in the saved data. When it loads version 1 data, it runs the upgrade step in `MIGRATIONS[1]` and saves it as version 2. A backup file from last week goes through the same upgrade when restored. Open `src/lib/storage.ts` and find `MIGRATIONS` to see it.

### Limits vs goals

A small idea with a big effect on how the app feels. The same "$200 different from plan" is praised in one bucket and gently flagged in another. Keeping that rule in one tiny function (`isHit`) means every screen agrees about it.

### Compute, don't store (again)

Checkpoint 3 introduced this idea, and it matters even more here. The actual totals and the targets are never saved. They're worked out from income, split and line items every time a screen draws. So if you fix a typo in your card bill, the totals, the hit or missed marks and the leftover all update by themselves, and can never disagree.

### Testing logic before building screens

Everything in this checkpoint is plain logic with no visuals, so it can be checked by tests in under a second. `plan.test.ts` reads like a spec: "splits income into a dollar target per bucket", "never adds a shortfall to a bucket". When the screens arrive, they just display what this math says.

## Try it yourself

```bash
npm test
```

Then open `src/lib/plan.test.ts` and change the income in the first test from `500_000` to `420_000`. Run `npm test` again: the test fails and shows you the targets it actually got. Change it back.

## What's next

- **Checkpoint 10:** start-of-month screens (enter income, see your targets) and a Home screen that shows your targets during the month.
- **Checkpoint 11:** the end-of-month check: your line items, hit or missed per bucket, leftover choice, close.
- **Checkpoint 12:** dashboard and history as plan vs actual, and retiring the old check-in.
