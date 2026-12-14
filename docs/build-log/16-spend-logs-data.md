# Checkpoint 16: Spend logs, in the data

Pull request: [#16](https://github.com/ahmad-a01/budgeting-app/pull/16)

The first building block for live buckets. Nothing new on screen yet: this checkpoint teaches Tally to *remember* spends as you log them, and to work out what's left in each bucket at any moment. The screens come next, on top of this.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/budget.ts` | New shapes: a `Spend` ($50, "Gas", Needs, Dec 13) and a `Cover` (move $20 of Needs' target to Wants). Each month now has `spends`, `covers` and `tracking` ("logs" or "items"). Logged spends count toward each bucket's actual total. |
| `src/lib/spends.ts` | New. `leftFor()` gives each bucket's live numbers. Plus add, change and delete a spend, update an estimated bill, cover going over, and remember labels. |
| `src/lib/plan.ts` | `monthTargets()`: the month's targets after any covers. Closing uses it. |
| `src/lib/month.ts` | A new month starts in "logs" mode with nothing logged. Savings no longer copy last month's numbers in, because you'll log them as you go. |
| `src/lib/storage.ts` | Data version 3, with an upgrade step for saved data (below). |
| `src/lib/spends.test.ts` | Tests built on your example month. |

## The math

For each bucket:

> **left = target − set aside for bills − logged spends**

Using your example ($5,000 at 50/30/20):

| | Needs | Savings | Wants |
| --- | --- | --- | --- |
| Target | $2,500 | $1,500 | $1,000 |
| Set aside for bills | rent $1,500 + internet $50 + electricity ~$90 = $1,640 | | |
| Logged | Gas $50 | $300 to savings | Takeout $15 |
| **Left** | **$810** | **$1,200** still to put away | **$985** |

For Savings, "left" reads as *still to put away*: it's a goal you fill up, not a budget you spend down. The same number works for both, only the words change.

Going over is just a negative "left". A **cover** moves part of one bucket's target to another, so all three still add up to your income. Covering Wants' $20 from Needs makes Needs' target $2,480 and Wants' $1,020.

## Decisions and reasoning

### Bills count as spent on day one

You asked for rent and internet to be reserved up front, so Needs shows what's truly free to spend. They're taken straight out of "left". Bills that change each month (set up as "changes each month") use last month's amount as an estimate, which you'll be able to correct when the bill arrives.

### Old months stay exactly as they were

Months you closed by typing in line items keep them, marked `tracking: 'items'`. Only open months switch to logs. An open month where you'd already typed a card total keeps its line items too, so nothing you entered gets thrown away.

### Labels remember their bucket

Type "Gas" once into Needs and next time Tally picks Needs for you. Starter guesses cover the common ones (Groceries and Gas are needs, Takeout and Coffee are wants). The four quick-pick chips are your most-used labels, topped up with those starters.

## Concepts

### Deriving instead of storing

Tally never saves "Needs has $810 left". It saves the facts (target, bills, each spend) and works out "left" every time it's needed. If it saved the result, deleting a spend would mean remembering to fix that number too, and one day they'd disagree. Deriving keeps one source of truth.

### A data migration, again

Saved data now has version 3. When Tally opens data from version 2, the upgrade step adds empty `spends` and `covers` to every month and decides each month's `tracking`. Backups from older versions upgrade the same way when you import them.

## Try it yourself

1. Run `npm test` and open `src/lib/spends.test.ts`. Each test is a small story about your example month.
2. Change the gas spend in the second test from `5_000` to `7_500` and run the tests again. The failure message tells you the new "left" Tally expects.
