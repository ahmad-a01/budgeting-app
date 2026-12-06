# Checkpoint 6: History

Pull request: [#6](https://github.com/ahmad-a01/budgeting-app/pull/6)

A second tab shows how your split has moved over the months as a line chart, plus a list of every closed month. Tap a month to see it, and fix a number if something was wrong.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/History.tsx` | The History tab. |
| `src/components/LineChart.tsx` | The line chart, drawn by hand in SVG. |
| `src/components/Tabs.tsx` | The bottom tabs: Home and History. |
| `src/lib/history.ts` | Picks closed months, builds chart points, finds the savings streak. |
| `src/lib/history.test.ts` | Tests for those. |
| `src/screens/Review.tsx` | Also used to look at a closed month ("Done" instead of "Close"). |
| `src/screens/Dashboard.tsx` | Gains the tab bar. |
| `src/App.tsx` | Adds the History tab and opening a past month. |

## Decisions and reasoning

### Simple and human

Following your note to keep things calm, History has just three parts: one friendly sentence, the chart, and the list. No filters, no date ranges, no settings.

- The sentence is encouraging when it can be ("Future you has been on plan 3 months in a row.") and neutral otherwise ("4 months closed so far.").
- With only one month closed, the chart would be a single dot, so it says "Your chart appears after you close your second month" instead.
- There are only two tabs. Settings joins in checkpoint 7.

### A line chart, as you asked

Each bucket is a line in its own colour: clay for needs, moss for future you, marigold for wants. The legend sits above the chart with each line's latest percentage, so you get the answer before reading the chart. The latest month's dots are filled in to show "now". The chart shows the last six months, which is enough to see a trend without crowding a phone screen.

### Fixing a past month reuses the review screen

Tapping a month opens the same review you saw when closing it, with the same pencils. Nothing new to learn. Changes save as you make them, and "Done" takes you back. The month stays closed.

## Concepts

### Drawing a chart yourself

`LineChart.tsx` draws the chart with plain SVG instead of a chart library:

- `<polyline points="40,34 102,26 …">` draws each line through its points.
- Two small functions, `x(i)` and `y(v)`, turn "month number" and "percentage" into positions inside the 310 × 180 drawing.
- Colours come from the design tokens (`var(--color-needs)`), so a restyle in `index.css` reaches the chart too.

A library would add weight to download and its own look to fight. For three lines and six points, about 100 lines of code is lighter and fully on-brand.

### Making a chart readable without seeing it

Screen readers can't see lines, so the SVG carries a description built from the data, like "Needs 58% to 51%, Future you 27% to 31%…". The legend is real text, not part of the picture.

### Reusing a screen with a prop

`Review` gained one prop, `alreadyClosed`. When it's true, the title shows the month and year and the main button says "Done". One component, two situations, a single place to change the design.

## Try it yourself

```bash
git pull
git checkout checkpoint/6-history   # or main, once this is merged
npm run dev
```

1. Close two or three months, then open the History tab and watch the chart appear.
2. Tap an older month, change its savings with the pencil, tap "Done", and watch the chart move.
3. In `src/components/LineChart.tsx`, change `strokeWidth="3"` to `"5"` and see the lines thicken. Then try changing `count = 6` in `chartPoints()` (in `src/lib/history.ts`) to show more or fewer months.
