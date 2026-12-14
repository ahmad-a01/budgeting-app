# Checkpoint 19: Going over

Pull request: [#19](https://github.com/ahmad-a01/budgeting-app/pull/19)

When a spend pushes Needs or Wants past its target, the bucket turns red and shows how much it's over ("−$20 over"). Tally then offers, once, to **cover** it from another bucket. You can also leave it in the red and cover it later from inside the bucket.

## What changed

| File | What it does |
| --- | --- |
| `src/components/CoverSheet.tsx` | New. "Wants is $20 over": pick a bucket to cover it from, see what that bucket would have left, and cover it, or leave it. |
| `src/App.tsx` | After logging or editing a spend, checks whether its bucket went over and offers the cover. Saves the cover. |
| `src/screens/BucketDetail.tsx` | An over bucket gets a "Cover it from another bucket" link. Covers are listed under the bar ("$20 covered from Needs"). |
| `src/lib/spends.ts` | `coverOptions()` now lists the other spending bucket first and Savings last. |

## Decisions and reasoning

### Red, but not an alarm

Going over is shown plainly: a red number, the word "over", a red tip on the bar. The words that follow are calm: "That happens. You can cover it from another bucket, so the month still adds up." The red tells you what happened, the copy says it's fixable.

### Savings is the last place to take from

Tally suggests covering Wants from Needs before Savings, even if Savings has more room. Taking from savings quietly undoes the goal you set. It's still offered, worded honestly: "Put away $20 less this month".

### A cover moves the target, not the spend

The concert tickets stay in Wants. What changes is the plan: $20 of Needs' target becomes Wants'. Wants now reads "$0 left, target $1,020", Needs drops by $20, and all three targets still add up to your income. When the month closes, Wants is judged against its new target.

### Savings can't go over

Putting away more than planned is good news, so Savings never triggers a cover. Its card simply says the target is reached.

### If nothing is spare

If the other buckets are empty too, Tally says so and records it honestly, like the month-end does. A bucket can be covered in part when the other bucket only has some room.

## Concepts

### Checking after a change

`offerCover()` runs right after a spend is saved: it works out the bucket's new "left" and, if it's below zero, opens the cover panel. Because "left" is derived from the data (checkpoint 16), the check is one line, and it works the same for a new spend, an edited one or a spend moved between buckets.

## Try it yourself

1. Log a spend bigger than what's left in Wants. The cover panel opens with Needs picked.
2. Tap "Leave it in the red for now", open Wants, and cover it from there.
3. In `CoverSheet.tsx`, find "That happens." and try your own wording for that moment.
