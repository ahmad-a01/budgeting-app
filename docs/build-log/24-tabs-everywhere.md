# Checkpoint 24: Tabs on home, plan changes in Settings

Pull request: [#24](https://github.com/ahmad-a01/budgeting-app/pull/24)

The Home, History and Settings tabs now show on the home screen from your very first month, not only after you've closed one. The two "change" links that sat under the buckets moved into Settings, so home is just your month: what's left, Log a spend, and "Close it early".

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Home.tsx` | The tab bar at the bottom. "Change my usual split or bills" is gone (it lives in Settings). "Close it early" stays. |
| `src/components/ThisMonth.tsx` | "Change income or split" under the buckets is gone, on both home screens. |
| `src/screens/Settings.tsx` | A new first row: "December's income and split" ($4,200 take-home · 60/30/10). Before the month is planned it reads "Plan December". |
| `src/App.tsx` | Opening the month's plan from Settings brings you back to Settings when you're done. Also marks checkpoint 23 as merged in the docs. |

## Decisions and reasoning

### Two homes, one set of tabs

Tally has two home screens: a simpler one before your first close, and the dashboard after (with "How it went"). Only the dashboard had tabs, so in your first month History and Settings were hard to find. Now both have the same tab bar, so the app feels the same from day one.

### This month vs. your usual

Settings now has two kinds of rows, in separate cards. The top card is **this month** (its income and split). The card below is **your usual** (the split and bills every new month starts from). Keeping them apart answers the question "does this change only December, or every month?" before you tap.

### Home is for the month

Changing your plan happens rarely; checking what's left and logging happen daily. Moving the rare actions to Settings leaves home with one main button (Log a spend) and one quiet link (Close it early).

## Try it yourself

1. Start over and finish setup. The tabs are at the bottom of home right away.
2. Open Settings, tap "December's income and split", change your take-home, and tap the button. You're back in Settings with the new number.
3. In `Settings.tsx`, find `Plan ${month}` and see how the row changes before a month is planned.
