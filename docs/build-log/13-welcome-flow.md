# Checkpoint 13: A simpler welcome

Pull request: [#13](https://github.com/ahmad-a01/budgeting-app/pull/13)

The first thing people see is now one sentence and two buttons. The explanation moves to its own short screen, and the questions start with the one that matters most: how much you'll take home.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Welcome.tsx` | Just the logo, "Know where every dollar should go.", **Get started** and **I have a backup file**. |
| `src/screens/Intro.tsx` | New. Four numbered points on how Tally works, then **Let's begin**. |
| `src/screens/PlanMonth.tsx` | During setup it asks only for income (no preview yet), then "Next: your split". |
| `src/screens/SetupSplit.tsx` | Shows each bucket's dollar amount under its percentage when income is known. |
| `src/App.tsx` | New screen order for first-time setup. |

## The new first-time flow

```
Welcome  ->  How Tally works  ->  Your income  ->  Your split  ->  Your bills  ->  Home
                                  step 1 of 3      step 2 of 3     step 3 of 3
```

## Decisions and reasoning

### One idea per screen

The old welcome screen did two jobs: invite you in and explain the app. Splitting them means the first screen has a single focus, and the explanation is read by people who chose to start, at the moment it's useful.

### Income before split

A split is abstract ("60%") until it's money ("$2,100"). Asking income first means the split screen can show both. Slide the handles and the dollar amounts move with them, so you choose the split by what it means for you, not by a ratio.

### No separate "targets" screen

The split screen already shows the three dollar amounts for this month, and Home shows them right after bills. A third screen with the same numbers would add a tap without adding information.

### The split you pick during setup is used twice

It becomes your **usual split** (for future months) and this month's split. Later, changing your usual split in Settings won't touch a month that's already planned (that rule is from checkpoint 10).

## Concepts

### Screen order lives in one place

Every screen in `App.tsx` gets `onBack` and `onNext` (or `onDone`) from its parent. None of them knows what comes before or after. That's why the order could change with edits to one file: the screens themselves stayed almost the same. It's like prototype links in Figma: the frames don't change when you rewire the flow.

### Showing more when more is known

`SetupSplit` takes an optional `income`. If it's there, the dollar amounts appear; from Settings, where there's no particular month, they don't. One component, two situations, decided by what data it's given.

## Try it yourself

```bash
npm run dev
```

Open the app in a private window. Tap **Get started**, read the intro, type an income, and on the split screen drag the handles while watching the dollar amounts.

## What's next

**Checkpoint 14:** "Help me choose": Tally suggests a split from your rent, bills, other needs and expected card bill.
