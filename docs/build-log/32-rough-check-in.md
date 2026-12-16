# Checkpoint 32: A rough check-in

Pull request: [#32](https://github.com/ahmad-a01/budgeting-app/pull/32)

Sortwell says logging is optional, so closing a month has to work without logs too. When you close a month where nothing was logged (bills marked as paid don't count), you get one simple question instead:

**Roughly, how did December go?** For each bucket: **Under / About right / Over** (Savings reads **Less / About right / More**). Everything starts on About right, so one tap on Close is enough.

If you did log, closing works exactly as before, from your logs.

## How a rough month shows up

| Where | What you see |
| --- | --- |
| Closed screen | "A rough check-in counts too." and your answers, e.g. "Needs about right, savings more, wants over." |
| Home, How it went | "Rough check-in · A best guess, not logged", with each bucket's answer and target. |
| History list | "Rough check-in" instead of targets hit and money left over. |
| History chart | The month sits at its targets (for example 50/30/20). |

Tapping a rough month in History opens the same question again, so the guesses can be changed.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/rough.ts` | When to ask (`needsRoughCheckIn`), the words for each choice, which answers count as a hit, and the one-line summary. |
| `src/lib/budget.ts` | Months can keep their `rough` answers. |
| `src/lib/plan.ts` | `checkMonth()` treats a rough month as on its targets, with hits from the answers. |
| `src/lib/closing.ts` | No savings win when either month was a guess. |
| `src/lib/insights.ts` | A kind line for rough months. |
| `src/screens/RoughCheckIn.tsx` | The question screen. |
| `Closed.tsx`, `Dashboard.tsx`, `History.tsx`, `App.tsx` | Show rough months as above, and route to the question when nothing was logged. |

## Decisions and reasoning

### Asked automatically, never offered as a choice

Offering "log or guess?" would be one more decision. Instead, the app notices there are no logs and asks the simpler question by itself.

### At its targets, not at zero

A month with no numbers would otherwise look like $0 spent, which isn't true and would wreck the chart. Plotting it at its targets keeps the line honest about what we know: you planned this, and roughly kept to it.

### Comparisons need real numbers

"You saved $60 more than November" only appears when both months were logged. Comparing a guess with a real number could celebrate something that didn't happen.

### Backing out changes nothing

Your answers stay on the screen until you tap Close. If you go back and decide to log after all, the month is just as it was.

## Concepts

### Keeping state close to where it's used

The answers live in the screen's own state (`useState`) until Close, instead of being saved on every tap. That's what makes backing out safe. For a month that's already closed, each tap saves right away, like editing anywhere else in History.

## Try it yourself

1. Start a month and log nothing. On Home, tap **Close it early**: you get the rough check-in.
2. Pick **Over** for Wants and close. Look at Home and History.
3. Log one coffee in a new month instead, then close it: you get the usual close from your logs.
