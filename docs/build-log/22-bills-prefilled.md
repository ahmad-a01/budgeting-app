# Checkpoint 22: Bills set aside from the start

Pull request: [#22](https://github.com/ahmad-a01/budgeting-app/pull/22)

The bills you enter during setup now show up, at those amounts, under **Set aside for bills** in Needs. Before, they all showed $0 and had to be typed in again.

## Why it showed $0

Setup goes: take-home pay, then split, then bills. The month is created at the first step, so Tally can show "$2,400 for Needs" straight away. At that moment your bills were still the empty starters (Rent $0, Electricity $0, Internet $0), so the month copied those zeros. Later screens updated your *bills*, but the month only picked up bills that were *new* to it. Rent wasn't new, so it kept its $0.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/month.ts` | New `followBillChanges(month, before, after)`. When a bill's usual amount changes in setup, the open month follows. New bills are added, removed ones dropped. |
| `src/App.tsx` | Both places that save bills (Help me choose, and the bills screen) go through one helper, `withRecurring()`, which also updates this month. |
| `src/lib/storage.ts` | Data version 4. A one-time repair for months already started: a bill still at $0 takes its amount from setup. |
| `src/lib/month.test.ts` | Tests for following changes and for the repair. |

## Decisions and reasoning

### A real amount you entered wins

If you've already told Tally this month's real electricity bill ($92), then later change your usual estimate in Settings to $85, this month keeps $92. You entered it for this month, so it's a fact, not a guess. Only amounts you haven't touched this month follow setup.

### Closed months never change

Changing bills in Settings only affects the month you're in, and only if it's being logged. Past months keep what they had, so History stays true.

### Fixing what's already saved

Bumping the data version runs a small step once, the next time the app opens (see checkpoint 1 for how migrations work). It only touches bills that are exactly $0 in an open month and that you haven't entered a real amount for, so it can't overwrite anything you typed.

## Concepts

### One source, one path

The bug happened because two copies of the same number (the bill in setup and the bill in the month) were kept in step in only one direction. The fix is to send every change to the bills through one function that updates both. When something is stored twice, give it exactly one door.

## Try it yourself

1. Open Needs: Rent, Electricity, Internet and your subscriptions show their amounts, and the bar is striped.
2. In Settings, Monthly bills, change Internet from $50 to $55 and go back to Needs: it says $55.
3. In `month.ts`, read `followBillChanges` and find the line that decides whether a bill follows.
