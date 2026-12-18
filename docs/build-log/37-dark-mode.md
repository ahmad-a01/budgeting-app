# Checkpoint 37: Dark mode

Pull request: [#37](https://github.com/ahmad-a01/budgeting-app/pull/37)

Settings has a new **Appearance** card with three choices: **Light**, **Dark** and **Match phone**. Light and Dark sit side by side, and Match phone gets the full width underneath so its longer name never gets cut off. Match phone is the default, so most people never touch it: Sortwell goes dark when their phone does, at sunset or whenever they switch.

The night look keeps Sortwell warm: espresso brown instead of black, cream text, and the three bucket colours lifted a little so the split bar still glows. Mockup: https://claude.ai/artifact/Eg2u8BH3R6jgTtxt8tBDLZ

## What changed

| File | What it does |
| --- | --- |
| `src/index.css` | A second set of colour tokens under `:root[data-theme="dark"]`. Four new tokens (`over-line`, `held-needs`, `held-wants`, `dot`) replace colours that were typed straight into components. |
| `src/lib/appearance.ts` | New. Works out light or dark from your choice and the phone, puts it on the page, tints the phone's status bar, and listens for the phone switching. |
| `src/lib/storage.ts` | `settings.appearance` can be `light`, `dark` or `system`. It's optional, so no data upgrade is needed: missing means Match phone. It's saved in your backup copy too. |
| `index.html` | A tiny script that picks light or dark before anything draws. |
| `src/screens/Settings.tsx` | The Appearance card, with a line saying what it's doing, such as *"Follows your phone. It's dark right now."* |
| `src/App.tsx` | Applies the choice whenever it changes. |
| `src/components/BucketCards.tsx`, `src/screens/Intro.tsx` | Use the new tokens instead of fixed colours. |

## Decisions and reasoning

### Three choices, not an on/off switch

A single toggle can't say "follow my phone", and that is what most people want. Match phone as the default means dark mode simply works for anyone whose phone is already dark, with no setting to find.

### Warm, not black

Pure black with bright colours on it feels harsh and techy, which is the opposite of "calm". The dark paper is a deep brown (`#1B1714`), cards are a step lighter, and text is cream rather than white. Needs, Savings and Wants are a little brighter than in light mode, because the same colours look muddy on a dark background.

## Concepts

### Design tokens, paying off

Back in checkpoint 1, every colour got a name in `src/index.css` (`paper`, `ink`, `needs`...) and components only ever use the names. That's why dark mode is one block of CSS: it gives the same names different values when `<html data-theme="dark">` is set, and every screen follows. The only work in components was the four places that had a colour typed in directly.

### Avoiding a flash

React only draws the app after its JavaScript loads. If the dark colours waited for React, a dark-mode user would see a flash of cream paper on every open. The small script in `index.html` runs first: it reads your saved choice straight from storage and sets `data-theme` before the page is painted.

### `prefers-color-scheme`

Browsers tell a page whether the phone is in dark mode through a "media query", `(prefers-color-scheme: dark)`. `matchMedia` asks it from JavaScript, and its `change` event fires when the phone switches, which is how Match phone updates while the app is open.

## Try it yourself

1. Open Settings and tap **Dark**: every screen switches at once.
2. Tap **Match phone**, then switch your phone between light and dark: Sortwell follows, and the line under the buttons updates.
3. Close and reopen the app in dark: no cream flash on the way in.
