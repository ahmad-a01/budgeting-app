# Checkpoint 26: Tally becomes Sortwell

Pull request: [#26](https://github.com/ahmad-a01/budgeting-app/pull/26)

The app has a new name and a new mark. **Sortwell** is written in Fraunces with a small three-colour ring as its "o". The ring is the split bar bent into a circle: needs, savings and wants, in the same order and the same 50/30/20 shares. The ring on its own is the new app icon.

Nothing about your data changes. Everything you saved as Tally loads exactly as before, and old `tally-backup-….json` files still restore.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/ring.ts` | Works out the three arcs of the ring: where each starts and ends, with a small gap between them. |
| `src/components/Wordmark.tsx` | `Ring` draws the ring at any size. `Wordmark` draws "sortwell" with the ring as its "o". |
| `src/screens/Welcome.tsx`, `Home.tsx`, `Dashboard.tsx` | The wordmark replaces the split bar and the word "Tally" at the top. |
| `public/favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | The ring on paper: the browser tab icon and the home-screen icon. |
| `vite.config.ts`, `index.html` | The installed app's name, the page title and the description: "A calmer way to do money. Start with one number." |
| `src/lib/backup.ts` | Backups are now named `sortwell-backup-2026-12-31.json`. |
| Everywhere else | Words on screen that said Tally now say Sortwell. |

## Decisions and reasoning

### One idea in two shapes

The split bar is how the app shows a budget, so the logo is the same thing in another shape. Someone who sees the icon and then opens the app meets the same three colours in the same order. The brand and the product read as one thing.

### The ring for the icon, the wordmark everywhere else

A long thin bar gets lost at icon size, but a ring stays clear even at 16 px in a browser tab. Inside the app, where there's room, the full wordmark does the work.

### The saved data keeps its old name

The browser stores your budget under a name, a "key", and that key is still `tally`. If it changed, the app would look in a new, empty place and everyone would seem to start over. Users never see the key, so keeping it costs nothing. The code also still says `TallyData` in places: renaming internal names would touch dozens of files and change nothing anyone sees.

## Concepts

### Drawing with SVG paths

The ring is three SVG `path`s. Each one is an **arc**: "start at this point, curve around a circle of radius 26, stop at that point". `src/lib/ring.ts` works out those points with a little trigonometry, so the arcs can be drawn at any size and animated one at a time later.

### Brand changes and stored data

When you rename a product, sort what people can see (names, icons, words, file names) from what only the code sees (storage keys, type names). Change the first freely. Change the second only with a migration, or not at all.

## Try it yourself

1. Open the app. The header says sortwell, with the ring as the "o".
2. On your phone, add it to your home screen again to see the new icon. You may need to remove the old Tally icon first.
3. In Settings, tap Save a copy. The file name now starts with `sortwell-backup`.
