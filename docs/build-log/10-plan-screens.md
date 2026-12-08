# Checkpoint 10: Plan your month

Pull request: [#10](https://github.com/ahmad-a01/budgeting-app/pull/10)

The start of the loop is now real. You enter what you'll take home, and Tally shows three dollar targets: needs, future you and wants. Those targets become the main thing on Home, so during the month you can glance and know what to spend and save.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/PlanMonth.tsx` | New. One question: how much will you take home? The targets fill in underneath as you type. |
| `src/components/TargetsCard.tsx` | New. The month's plan as a card: split bar plus the three dollar targets. |
| `src/components/ThisMonth.tsx` | New. Shows the targets once planned, or a "Plan December" invitation. |
| `src/lib/buckets.ts` | New. Names, hints and colours for the three buckets, shared by screens. |
| `src/lib/month.ts` | `monthToClose()` replaces `checkInMonth()`. New `isPlanned()`. |
| `src/screens/Home.tsx` | Rewritten around this month's targets. |
| `src/screens/Dashboard.tsx` | This month's plan now sits at the top, above how last month went. |
| `src/screens/SetupSplit.tsx` | Can change the split for one month only (`forMonth`). |
| `src/screens/Welcome.tsx` | New words that describe the plan-then-check idea. |
| `src/App.tsx` | New screens `plan` and `monthSplit`, and the new first-time flow. |

## The new first-time flow

```
Welcome  ->  Your usual split  ->  Plan December  ->  Your bills  ->  Home (December's targets)
              step 1 of 3          step 2 of 3        step 3 of 3
```

The plan comes before bills on purpose: the targets are the reason you opened the app, so you see them within a minute. Bills are only needed at the end of the month, but asking once now means closing the month is mostly pre-filled.

## Decisions and reasoning

### One question, live answer

The plan screen asks one thing. The answer appears underneath while you type, so "$5,000" turns into "$3,000 / $1,500 / $500" without a second screen or a Calculate button. It's the same idea as the split bar sliding: show the consequence as you make the choice.

### "Your usual split" vs this month's split

Settings now says **Your usual split**. Each new month starts from it, and the plan screen has a small "Change for December" link that changes only that month. Changing your usual split later never rewrites a month you've already planned. This was set up in checkpoint 9's data; this is the first screen that uses it.

### Which month to close

The old rule was "last month, until it's closed". With planning, that would nag a brand-new user in December to close November, a month they never used. `monthToClose()` now picks the oldest **earlier month that you started but didn't close**. If there isn't one, it's this month, which isn't due yet (you can still "Close it early").

### Home has one job

Before the first close, Home is about this month only: a title, the targets card, and a quiet note that you'll check back when the month ends. If an earlier month needs closing, a card for that sits on top. The month-end check-in itself is unchanged in this checkpoint; it gets reworked in checkpoint 11.

## Concepts

### Components that choose what to show

`ThisMonth` is a tiny component that decides between two things: if the month is planned, it shows `TargetsCard`; if not, it shows the invitation. Both Home and the dashboard use it, so the rule lives in one place. In Figma terms, it's a component with two variants, and the data picks the variant.

### Opening a screen can create data

`openPlan()` in `App.tsx` does two things: it makes sure this month exists (copying your usual split and last month's income), then shows the plan screen. Nothing is "planned" until you press the button, which stamps `plannedAt`. If you back out halfway, your typing is still saved as a draft.

### Type guards

`isPlanned(entry)` returns true or false, but it also tells TypeScript "if this is true, `entry` definitely exists". That's what the `entry is MonthEntry` part of its definition means. It lets `ThisMonth` pass the entry straight to `TargetsCard` without extra checks.

## Try it yourself

```bash
npm run dev
```

1. Open the app in a private window, so you start fresh. Go through setup and type an income. Watch the targets change as you type.
2. Tap **Change for December**, pick 50/30/20, and go back. Then open Settings: your usual split is still 60/30/10.
3. On Home, tap **Change income or split** to edit the plan mid-month.

## What's next

**Checkpoint 11:** the end-of-month check. Your line items, a hit or missed mark for each target, choosing where the leftover goes, and closing.
