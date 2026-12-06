# Checkpoint 2: Setup screens

Pull request: [#2](https://github.com/ahmad-a01/budgeting-app/pull/2)

The first real screens: welcome, choosing your split, and your monthly bills. After setup, a temporary home screen confirms what you entered. It's replaced by the monthly check-in in checkpoint 3.

## What changed

| File | What it does |
| --- | --- |
| `src/App.tsx` | Now switches between screens: welcome, split, bills, home. |
| `src/state/useTally.ts` | Holds your data while the app runs and saves every change. |
| `src/components/ui.tsx` | Shared pieces: primary button, text button, card, step header. |
| `src/screens/Welcome.tsx` | Welcome, plus "I have a backup file". |
| `src/screens/SetupSplit.tsx` | Presets, drag handles on the split bar, the leftover choice. |
| `src/screens/SetupBills.tsx` | Add, edit and remove bills and subscriptions. |
| `src/screens/SetupDone.tsx` | Temporary home after setup. |
| `src/lib/id.ts` | Gives each bill a unique id. |
| `src/index.css` | Styles for the split bar's drag handles. |

## Concepts

### State: what the app remembers right now

**State** is data that, when it changes, makes React redraw the screen. In `App.tsx`:

```tsx
const [screen, setScreen] = useState<ScreenName>('welcome')
```

`screen` is the current value, `setScreen` changes it. Calling `setScreen('bills')` redraws the app showing the bills screen. That's the whole navigation system: no pages or links, just one value deciding what to show. It's like switching variants on a Figma component.

### Hooks: reusable behaviour

Functions starting with `use` are **hooks**. `useTally()` in `src/state/useTally.ts` bundles two jobs: it loads your saved data once when the app opens, and it saves again every time the data changes (`useEffect` runs code after something changes). Any screen that needs your data calls `useTally()` instead of repeating that logic.

### Passing data down, sending changes up

Screens don't save anything themselves. `App` gives each screen the data it needs and a function to call when something changes:

```tsx
<SetupSplit
  split={data.settings.split}
  onChange={(split, leftoverRule) => update(...)}
/>
```

The screen only shows the split and reports changes. `App` decides what to do with them. This keeps every screen simple and easy to restyle without touching how data is saved.

### Two handles on one bar

The split bar's handles are two ordinary `<input type="range">` sliders laid exactly over the bar, with their tracks made invisible (see `.split-range` in `index.css`). Using real sliders means keyboards and screen readers work for free: Tab to a handle, then use the arrow keys. The first handle marks where needs end; the second where future you ends. Wants is whatever is left, so the three always add up to 100.

### Typing money safely

In `SetupBills.tsx`, each amount box keeps what you typed as text, and only saves it once it reads as a valid amount (`parseCents`). If you type something like `12.345`, the box keeps your text and shows a short hint instead of saving a wrong number.

### Accessible by default

Small choices that make Tally work for everyone:

- Buttons are real `<button>`s, so they work with a keyboard and assistive tech.
- Selected presets use `aria-pressed`, so a screen reader says "selected".
- Icon-only buttons have an `aria-label`, like "Remove Rent".
- Tap targets are at least 44 px tall, Apple's minimum.

## Try it yourself

```bash
git pull
git checkout checkpoint/2-setup   # or main, once this is merged
npm install
npm run dev
```

1. Go through setup, then reload the page. You land on the home screen, because your data was saved.
2. Open developer tools, then Application (Chrome) or Storage (Safari), then Local Storage, and read the `tally` entry. Find your rent in cents.
3. Add a preset: add a line to `PRESETS` in `src/lib/budget.ts`, such as `'80/15/5': { needs: 80, future: 15, wants: 5 }`. A fourth button appears.
4. To start over, delete the `tally` entry in Local Storage and reload.
