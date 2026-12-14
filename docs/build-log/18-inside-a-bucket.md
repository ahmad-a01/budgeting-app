# Checkpoint 18: Inside a bucket

Pull request: [#18](https://github.com/ahmad-a01/budgeting-app/pull/18)

Tap a bucket on Home to open it. You see what's left, the bills set aside (for Needs), and every spend you logged, newest first. Tap a spend to change or delete it. Tap an estimated bill to enter the real amount when it arrives.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/BucketDetail.tsx` | New. One bucket opened up: the big number, a bar with a key, bills, then the log list. |
| `src/components/EditSpendSheet.tsx` | New. Change a spend's amount, day, label or bucket, or delete it (two taps). Shows what the bucket will have after the change. |
| `src/components/EditBillSheet.tsx` | New. Enter this month's real amount for a bill, and see what it gives back to Needs. |
| `src/components/BucketCards.tsx` | The cards on Home are now buttons that open the bucket. |
| `src/lib/budget.ts`, `src/lib/spends.ts` | Each month remembers which bills you confirmed (`confirmedBills`), so "estimate" disappears once the real bill is in. Plus `dayLabel()` ("Sun, Dec 13") and `spendsIn()`. |
| `src/App.tsx` | The bucket screen, and saving edits. Changing your bills in Settings now updates the month you're logging, so Needs stays right. |

## Decisions and reasoning

### Bills first, then spends

In Needs, the list starts with the bills set aside, because they're most of the bucket. "Rent $1,500" at the top answers "where did $2,500 go?" before you scroll.

### "Estimate" until you say otherwise

Electricity is set up as "changes each month", so this month's amount starts as a guess (last month's bill). It wears an **estimate** tag and a "Update when the bill comes" link. Once you enter the real amount, the tag goes. Closing the month (checkpoint 20) will only ask about bills that are still estimates.

### Deleting takes two taps

"Delete this spend" turns into "Yes, delete $50 Gas". One stray tap can't lose anything, but there's no pop-up to dismiss either.

### Every change shows its result first

Both panels show the outcome before you save: "Needs will have $711 left", "Needs gets $8 back". You never have to save, look, and go back.

## Concepts

### Lifting state up

The edit panels don't change your data themselves. They call `onSave` or `onDelete`, and `App.tsx` (the one place that writes to storage) does it. Components that only *ask* for changes are easy to reuse: the same `EditSpendSheet` could open from anywhere.

### A date input

The day field is `<input type="date">`. Phones show their own date picker, and `min`/`max` keep it inside the month. The value is always `"2026-12-13"`, the same format Tally stores, whatever the phone shows.

## Try it yourself

1. Log a spend, then tap Needs on Home and tap the spend. Move it to Wants and watch the result line change before you save.
2. Tap Electricity, enter the real bill, and see the estimate tag disappear.
3. In `BucketDetail.tsx`, find "Tap one to change it" and rewrite it in your own words.
