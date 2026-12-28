# Checkpoint 39: One total per cover

Pull request: [#39](https://github.com/ahmad-a01/budgeting-app/pull/39)

Covering a bucket several times used to add a new line each time: "$34 covered from Savings", "$14 covered from Savings", "$13 covered from Savings". Now it reads as one: **"$61 covered from Savings"**.

- If the money came from two buckets, each gets its own total.
- The bucket that gave the money adds up the same way: "$61 moved to Wants".

## What changed

| File | What it does |
| --- | --- |
| `src/lib/spends.ts` | `coverTotals()`: adds up a month's covers, one total per other bucket and direction. |
| `src/screens/BucketDetail.tsx` | Shows those totals under the bar instead of listing every cover. |

## Decisions and reasoning

### Only the display changed

Each cover is still saved separately, and the adding up happens when the screen is drawn. Targets, what's left and month-end results are the same as before, and covers already saved are combined too.

## Try it yourself

1. Log a Wants spend that goes over, and cover it from Savings.
2. Do it again. Wants still shows one line, with the new total.
