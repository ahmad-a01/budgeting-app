# Checkpoint 17: What's left, live

Pull request: [#17](https://github.com/ahmad-a01/budgeting-app/pull/17)

Home now shows your three buckets with what's left in each right now, and a **Log a spend** button. Log "$50, Gas" and Needs drops from $860 to $810 the moment you tap Log.

## What changed

| File | What it does |
| --- | --- |
| `src/components/BucketCards.tsx` | New. The three bucket cards: the big "left" number, a bar and one line saying where it came from. |
| `src/components/LogSpendSheet.tsx` | New. The "Log a spend" panel: how much, what was it, which bucket, and a preview of the result. |
| `src/components/Sheet.tsx` | New. A reusable panel that slides up from the bottom. |
| `src/components/ThisMonth.tsx` | Shows the live buckets for months you log, and the old targets card for months closed the older way. |
| `src/screens/Home.tsx`, `src/screens/Dashboard.tsx` | Use the live buckets, with "Here's what's left in December" and the days left. |
| `src/App.tsx` | Opens the log panel and saves the spend to this month. |
| `src/index.css` | Two new tokens: `--color-over` (for going over, next checkpoints) and the striped `.held` pattern for bills. |
| `src/lib/month.ts` | `daysLeft()`. |

## Decisions and reasoning

### One number per bucket, big

Each card leads with a single number: what's left. Everything else (the target, bills, what's spent) is small and grey. You open the app to answer "can I afford this?", and the answer should take one glance.

### Striped means "set aside", solid means "spent"

In Needs, rent and internet are already spoken for, but you didn't *spend* them this week. The bar shows bills as stripes and logged spends as solid clay, so you can tell "the month's fixed costs" from "what I've been buying".

### Savings counts up, in its own words

For Savings the card says "$1,000 still to put away" and "$500 put away so far". It's a goal you fill, so "left to spend" would be the wrong message.

### Two taps after the first time

The quick-pick chips are your most-used labels. Picking one also picks its bucket ("Tally remembers: Gas goes in Needs"). If you choose a bucket yourself, Tally stops guessing for that spend. The button says the amount ("Log $50") so you can check it before tapping.

### The log button sits under the buckets

On the dashboard, the page continues below with how last month went, so a floating button would cover it. Putting the button right under the buckets keeps it near the numbers it changes.

## Concepts

### A native dialog

The log panel is the browser's own `<dialog>` element, opened with `showModal()`. That gives three things for free that are fiddly to build: the page behind can't be tapped, the Escape key closes it, and keyboard focus stays inside. `::backdrop` styles the dimmed layer behind it.

### State that lives in App, data that lives in storage

Whether the log panel is open is *screen state*: it's forgotten if you reload, which is what you want. The spend itself is *data*: it goes into the month in localStorage and survives forever. Keeping those two kinds of state apart is most of what `App.tsx` does.

## Try it yourself

1. Open the app with a planned month. Tap **Log a spend**, type 50, tap **Gas**, and watch the preview line before tapping **Log $50**.
2. Log "Coffee" once into Wants. Open the panel again: Coffee now picks Wants on its own.
3. In `BucketCards.tsx`, change `text-[36px]` to `text-[44px]` and see how the cards feel with an even bigger number.
