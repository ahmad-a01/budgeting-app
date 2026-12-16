# Checkpoint 29: A daily pace

Pull request: [#29](https://github.com/ahmad-a01/budgeting-app/pull/29)

The Wants card now turns what's left into a calm amount per day. Instead of only "$410 left", the line under the bar reads **"left, about $27 a day"**. On the last day of the month it reads **"left for today"**.

Nothing new to tap, set up or learn. It's one line, in the place people already look.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/month.ts` | `dailyPace()`: what's left, spread over the days left (today included), rounded down to whole dollars. |
| `src/lib/month.test.ts` | Tests for the pace: rounding, past months, nothing left, under a dollar. |
| `src/components/BucketCards.tsx` | Uses the pace for the Wants line. Needs and Savings are unchanged. |
| `ThisMonth.tsx`, `Home.tsx`, `Dashboard.tsx`, `App.tsx` | Pass today's date down to the cards. |

## Decisions and reasoning

### Only on Wants

Needs are mostly bills that land on set days, so "per day" would mislead. Savings is a goal you fill, not money you spend. Wants is where day-to-day choices happen, so that's where a pace helps.

### Rounded down, never up

$27.80 a day shows as $27. A pace that's slightly cautious never leaves someone short at the end of the month.

### It disappears when it can't help

No pace when Wants is spent or over (the card already says so), when the pace would be under a dollar, or when looking at a month that isn't this one.

## Concepts

### Passing "today" in, instead of asking the clock

The cards get `today` from the app instead of calling `new Date()` themselves. That makes them easy to test: a test can say "pretend it's the 20th" and check the words, without waiting for the 20th.

## Try it yourself

1. Open Home and look under the Wants bar: you'll see "about $… a day".
2. Log a want, and watch the daily amount drop.
3. In `month.ts`, remove `Math.floor(...) * 100` rounding to see the exact cents instead.
