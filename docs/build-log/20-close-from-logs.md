# Checkpoint 20: Close the month from your logs

Pull request: [#20](https://github.com/ahmad-a01/budgeting-app/pull/20)

The last piece of live buckets. Closing a month you logged no longer asks you to type in a card total, savings and investments: your logs already add each bucket up. Tally only asks for the real amount of any bill that's still an estimate, then where the leftover goes, and stamps the month closed.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/CloseFromLogs.tsx` | New. "December, from your logs.": income (editable), any estimated bills to confirm, each bucket against its target, and the leftover choice. Also used to look back at a logged month from History. |
| `src/App.tsx` | "Close December" opens this screen for logged months. Months closed the older way still open the line-item check-in and review, so your history is untouched. |
| `src/components/ThisMonth.tsx`, `src/screens/Dashboard.tsx` | Once this month is closed, Home shows its targets instead of live buckets, and stops offering "Close it early". |
| `src/screens/Intro.tsx` | The intro now says "Log as you go", and that Tally helps you cover a bucket that goes over. |

## Decisions and reasoning

### Only ask what the logs can't know

Your logs know what you spent and saved. They can't know whether the electricity bill matched your guess, so that's the only question, and only for bills still marked as estimates. If you already updated a bill during the month, closing asks nothing at all.

### Same numbers, same stamp

The bucket totals, hit marks, leftover and closing note all come from the same `checkMonth()` as before. Logs simply feed it instead of typed line items. The "closed" stamp, History and the chart all work unchanged.

### Two ways of closing live side by side

Months you closed before this feature keep their line items and open in the old review screen. New months use logs. Nothing had to be converted, because each month remembers which way it was tracked.

## Concepts

### One calculation, many inputs

`actualFromItems()` adds bills, card, savings *and* logged spends. A logged month has no card or savings line items, an older month has no logs, so the same function gives the right answer for both. Designing the calculation to accept both kept this checkpoint small.

## Try it yourself

1. With a planned month and a few logs, tap **Close it early** on Home. Enter the real electricity bill and watch Needs change.
2. Close it, then open the month from History. Every number can still be fixed.
3. In `CloseFromLogs.tsx`, change "To savings" and "Treat myself" to your own words for the leftover choice.
