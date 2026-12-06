# Checkpoint 5: Dashboard

Pull request: [#5](https://github.com/ahmad-a01/budgeting-app/pull/5)

Once you've closed your first month, the home screen becomes the dashboard: one big number, three bars comparing actual with plan, and one short tip. It also reminds you when it's time to close the next month.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Dashboard.tsx` | The dashboard. |
| `src/lib/insights.ts` | Picks the one tip shown under the bars. |
| `src/lib/insights.test.ts` | Tests for each kind of tip. |
| `src/App.tsx` | Shows the dashboard once a month is closed; handles "move to savings". |
| `src/screens/Home.tsx` | Now only shown before your first close. |

## Decisions and reasoning

### One hero number

The research found that most people didn't really understand their spending even while using trackers. So the dashboard leads with the single number people care about: what's left for them ("Yours to spend"), or what went to savings, or how short the month was. Everything else sits underneath.

### Bars with a plan marker, not pie charts

Each bucket is a bar showing its share of income, with a thin ink line where the plan sits. You can see "over" or "under" at a glance, without reading numbers. Pie charts are hard to compare by eye, especially across three similar slices.

### Exactly one tip

`insightFor()` checks a short list of rules in order and shows only the first that applies:

1. **Short month:** names the biggest line, so you know where to look.
2. **Needs under plan, leftover going to wants:** offers a one-tap "Move $380 to savings".
3. **Future you below plan:** suggests a round dollar amount to close the gap.
4. **Compared with last month:** "Needs were $100 lower than October."
5. **Otherwise:** "Everything landed close to plan."

One tip is read; five tips are skipped. Amounts are rounded down to the nearest $10, so suggestions feel like easy decisions.

### "Move to savings" changes the record

Tapping the button adds that amount to the month's savings, so the month's numbers reflect what you actually decided to do. The tip then hides for that month so it doesn't keep nagging. "Not now" also hides it.

### The check-in reminder

When last month has ended and isn't closed, a card at the top says "Time to close November." Otherwise, a quiet line at the bottom says when the next check-in is, with a "Close it early" link for people who like to close on the last day.

### No bottom tab bar yet

The wireframe has Home, History and Settings tabs. They arrive in checkpoints 6 and 7, when those screens exist. A tab that leads nowhere would be confusing in the meantime.

## Concepts

### A pure function for the words

`insightFor()` takes numbers in and gives a sentence back, without touching the screen or saved data. Functions like that are called **pure**: same input, same output, every time. They're the easiest code to test (see `insights.test.ts`), so every piece of Tally's "thinking" lives in `src/lib` as pure functions, and the screens just display the results.

### Lists in React

The three bars are drawn from one list:

```tsx
{bars.map((b) => ( <div key={b.key}> ... </div> ))}
```

`.map()` turns each item in a list into a piece of screen. Change the list (add a fourth bucket, reorder them) and the screen follows. The `key` tells React which bar is which between redraws.

### A native select for the month picker

The month picker is a real `<select>` styled to look like a chip. On a phone it opens the system's own scroll wheel, which is familiar and accessible, and costs nothing to build.

## Try it yourself

```bash
git pull
git checkout checkpoint/5-dashboard   # or main, once this is merged
npm run dev
```

1. Close a month where needs are well under plan, and try the "Move to savings" button. Watch the hero number and the Future you bar change.
2. Close a second month and switch between them with the month picker.
3. In `src/lib/insights.ts`, swap rules 2 and 3 to change which tip wins, run `npm test`, and see which tests notice.
