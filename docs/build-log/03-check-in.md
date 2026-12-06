# Checkpoint 3: Monthly check-in

Pull request: [#3](https://github.com/ahmad-a01/budgeting-app/pull/3)

The core ritual: four short steps to enter a month. Income, bills, credit card (with the "just for fun" part), then savings and investments. A split bar across the top fills in as you type. Review and closing the month arrive in checkpoint 4, so for now "Finish check-in" returns to a home screen showing the month so far.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/month.ts` | Which month to check in, and pre-filling a new month. |
| `src/lib/month.test.ts` | Tests for those rules. |
| `src/components/AmountInput.tsx` | The big dollar field used on every step. |
| `src/screens/CheckIn.tsx` | The four steps and the live meter. |
| `src/screens/Home.tsx` | Replaces the setup confirmation: start or continue this month's check-in. |
| `src/App.tsx` | Adds the check-in to the flow. |

## Decisions and reasoning

### Which month you're closing

You close a month after it ends, so on December 6th Tally asks about **November**. Once November is closed, it moves on to December, which lets people who like to close on the last day of the month do that. Rule in `checkInMonth()`.

### Pre-filling, to fight the "upkeep" problem

The research showed upkeep is the top reason people quit. So a new month starts mostly filled in (`draftMonth()`):

| Field | Starts as | Why |
| --- | --- | --- |
| Bills | Your setup amounts | Rent and subscriptions rarely change. |
| Bills marked "varies" | Last month's amount | A closer guess than the setup number. |
| Income | Last month | Most paychecks are steady. |
| Savings and investments | Last month | These are usually habits. |
| Credit card | Empty | It's different every month, and a stale number is worse than none. |

### Drafts are saved as you type

Every keystroke saves the month as a draft (a month with no `closedAt` date yet). If you close the app halfway, the home screen says "in progress" and you continue where you stopped. "Save and finish later" is always there, so there's no pressure to finish in one go.

### The phone's number pad, not a custom keypad

The wireframes showed a drawn keypad. In code, `inputMode="decimal"` on the field brings up the phone's own number pad, which people already know, works with accessibility settings, and doesn't take up screen space. A custom keypad could come back in the polish checkpoint if you prefer the look.

### Calm wording when money runs short

If entries add up to more than income, the meter says "$120 over" in plain ink, not red, following the research on shame and avoidance.

## Concepts

### Conditional rendering

`CheckIn.tsx` is one component with four steps. Each step's content is wrapped like this:

```tsx
{step === 'income' && ( ...the income question... )}
```

React only draws the part whose condition is true. Changing `step` swaps the content, while the header, meter and buttons stay put. It's one frame with four content variants.

### Derived values: compute, don't store

The meter's percentages and "to place" amount are never saved. They're calculated from the entry every time it's drawn (`summarize()` again). Storing only the raw numbers you typed, and calculating everything else, means the totals can never disagree with the inputs.

### Keys

Each `AmountInput` has a `key`, such as `key="income"`. React uses keys to tell elements apart. When you move from one step to the next, a new key means a fresh field, so text you typed in one step never leaks into the next.

## Try it yourself

```bash
git pull
git checkout checkpoint/3-checkin   # or main, once this is merged
npm run dev
```

1. Do a check-in, stop at the credit card step, and reload. Home says the month is in progress; continue and your numbers are still there.
2. Type a card total, then a "fun part" bigger than the total, and read the message.
3. In `src/lib/month.ts`, make the credit card pre-fill from last month: change `creditCard: 0` to `creditCard: last?.creditCard ?? 0`. Run `npm test` and watch the test that expects it to be empty fail. That's a test protecting a design decision.
