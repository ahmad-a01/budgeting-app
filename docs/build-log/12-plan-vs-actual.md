# Checkpoint 12: Plan vs actual everywhere

Pull request: [#12](https://github.com/ahmad-a01/budgeting-app/pull/12)

The last step of the rework. The dashboard and history now speak the same language as the rest of the loop: targets, and whether you hit them. The old percentage-only maths (`summarize()`) is gone, so there's one way of judging a month throughout the app.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Dashboard.tsx` | Rewritten. This month's targets on top, then "How it went" for a closed month: targets hit, each bucket's actual vs target, one insight. |
| `src/screens/History.tsx` | Each month shows how many targets it hit. The chart uses where money really ended up. |
| `src/lib/insights.ts` | Rewritten around targets: short month, then future you short, needs over, wants over, then all hit. |
| `src/lib/history.ts` | `targetStreak()` replaces `futureStreak()`. Chart points include leftover in the bucket you chose. |
| `src/lib/budget.ts` | `summarize()` and `MonthSummary` removed. |
| `src/screens/Settings.tsx` | "leftover usually to you", since it's chosen each month now. |
| `README.md` | Describes the new loop and the "limits vs goals" rule. |

## Decisions and reasoning

### Home is about now, then about the past

Once you've closed a month, Home reads top to bottom in time order: anything due (closing last month), **this month's targets** (the thing you'll look at most), then **how a past month went**. Before, last month's leftover was the big number at the top. Now the big thing is what you're working toward.

### Bars that show going over

Each bucket's bar on the dashboard is scaled to whichever is bigger, actual or target, with a dark tick for the target. Under target, the bar stops before the tick. Over target, the bar fills and the tick sits inside it, so "over" is visible without any red.

### One insight, in a fixed order

`insightFor()` still gives exactly one sentence, checked in this order:

1. The month ran short: name the biggest line.
2. Future you missed: one practical idea (move savings right after payday).
3. Needs went over: name what drove it.
4. Wants went over: a calm nudge to glance at Home mid-month.
5. Everything hit: compare needs with the month before, or "Nice and steady."

Future you comes before needs and wants because it's the bucket you're building, not just limiting.

### The "Move to savings" button is gone

The old dashboard offered to move leftover to savings after the fact. Now that choice is made on the review screen, right before closing, so the button would ask the same question twice. If you change your mind, open the month from History and switch it.

### History counts hits

Each row says "2/3 hit" and the leftover. The top line celebrates a streak only when **all three** targets were hit in a row, since that's what the plan is for.

## Concepts

### Deleting code is progress

`summarize()` was the heart of the first version. Removing it means no screen can accidentally judge a month the old way. TypeScript helps here: once the function is deleted, every place that still used it shows an error, so nothing gets missed.

### Scaling a bar

The bar width is `actual / max(actual, target)`. If actual is $230 and target is $425, the bar is 54% wide and the tick is at 100%. If actual is $500 and target $425, the bar is 100% and the tick is at 85%. One formula covers both cases.

## Try it yourself

```bash
npm run dev
```

1. Close a month with wants over target, and read the dashboard: the yellow bar runs past its tick, and the insight mentions wants.
2. Use the month picker next to "How it went" to compare months.
3. Open History and tap a month: you can still fix numbers and switch where the leftover went.

## The loop, complete

| When | Screen | What you do |
| --- | --- | --- |
| Start of month | Plan | Enter take-home pay, see three targets |
| During | Home | Glance at your targets |
| End of month | Close | Itemize, see hit or missed, choose leftover, close |
| Any time | History | See trends, fix past months |
