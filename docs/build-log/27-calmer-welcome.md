# Checkpoint 27: A calmer welcome

Pull request: [#27](https://github.com/ahmad-a01/budgeting-app/pull/27)

The first screen now says what Sortwell feels like, not just what it does: **A calmer way to do money. Start with one number.** The words arrive one line at a time, the split bar fills in under the headline, and a faint ring turns slowly in the corner. It all settles in about a second and a half.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Welcome.tsx` | New words, a split-bar divider, "Stays on this phone. No account needed.", and staggered entrances. |
| `src/index.css` | Three reusable motions: `rise` (fade up), `grow-x` (a bar filling from the left) and `slow-spin` (the corner ring). All three switch off with Reduce Motion. |
| `src/components/ui.tsx` | `Screen` takes an optional `className`, so a screen can hold something positioned in its corner. |

## Decisions and reasoning

### Emotion in the words, not decoration

The research behind this round said budgeting apps fail when they feel like guilt and homework. So the welcome promises the opposite in plain words: "Feel in control of your money, without the weight of it." The privacy line answers the first worry people have about money apps before they ask.

### Motion that settles once

Every piece rises a few pixels and stops. Nothing bounces, loops in your face or makes you wait: the button is ready within about 1.3 seconds. The only thing that keeps moving is the corner ring, at one turn every 90 seconds and 8% opacity.

### No loading screen

The mockups had an animated loading screen, but Sortwell opens instantly because everything is on the phone. A fake wait would only slow people down, so the ring animation lives on the welcome screen instead.

## Concepts

### Staggering with a CSS variable

Each animated piece uses the same `rise` animation, and sets its own `--delay` (for example `style={after(500)}`). One animation, many start times. Change a delay and only that piece moves earlier or later.

### Reduce Motion

Phones have a setting for people who get dizzy or distracted by movement. The `@media (prefers-reduced-motion: reduce)` block turns every animation off, so the screen simply appears finished.

## Try it yourself

1. Open the app in a private window to see the welcome screen.
2. In `src/screens/Welcome.tsx`, change `after(1100)` on the paragraph to `after(0)` and watch it arrive first.
3. Turn on Reduce Motion on your phone (Settings, Accessibility, Motion) and reload: everything appears at once.
