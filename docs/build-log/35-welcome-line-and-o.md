# Checkpoint 35: A new welcome line, and an "o" that sits right

Pull request: [#35](https://github.com/ahmad-a01/budgeting-app/pull/35)

Two small brand fixes from Ahmad:

- The welcome screen's line now reads **"Take control of your money, without feeling overwhelmed."** The rest of the sentence stays: "Tell us what comes in this month, and we'll quietly sort the rest."
- The ring "o" in the **sortwell** wordmark now sits on the baseline, is as tall as the other lowercase letters, and has the same spacing as a real "o". It's fixed in the one `Wordmark` component, so Welcome, Home and the dashboard all change together.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Welcome.tsx` | The new line. |
| `src/components/Wordmark.tsx` | A new `RingO`: the ring drawn as a letter, sized in `em` from measurements of Fraunces. The wordmark is now plain inline text instead of a flex row. |
| `src/lib/ring.ts` | `ringArcs()` can draw the ring at any centre and size, so the letter and the app icon share one drawing. |

## Decisions and reasoning

### What was wrong

The old ring sat inside a square box with empty space around it. The box's bottom was on the baseline, so the ring itself floated a little above it, and the extra space pushed "s" and "rt" apart. At 24 to 26 px that was enough to make the "o" look like a sticker rather than a letter.

### Measured, not eyeballed

I set "sortwell" in Fraunces SemiBold at a large size with the same optical size as the app uses, and measured the real "o" in pixels:

- it's 0.49 of the font size tall, and dips 0.008 below the baseline (round letters do, or they look like they float);
- with its spacing it takes 0.56 of the font size in width;
- its strokes go from 0.05 (top and bottom) to 0.14 (the sides).

The ring now uses exactly that height, drop and width. Its stroke is one even 0.115, a touch above the middle of that range, because coloured strokes read lighter than dark ink.

### Sized in em

Every number is in `em`, a unit that means "times the font size". So the "o" stays right at any size without separate rules for Home and Welcome.

## Concepts

### Baseline and x-height

The **baseline** is the line letters sit on. The **x-height** is the height of a lowercase "x" (and "o", "r", "w", "e"). Letters like "l" go above it. For the ring to read as a letter, it needs to fill the space between those two lines, just like the "o" it replaces.

### `vertical-align` on an inline SVG

An SVG inside text sits with its bottom edge on the baseline. `vertical-align: -0.008em` lowers it by that tiny overshoot, the same amount the real "o" dips.

## Try it yourself

1. Open the app fresh (or in a private window) to see the welcome screen and its new line.
2. Look at the wordmark at the top of Welcome and Home: the ring lines up with the bottom and top of "s", "r", "w" and "e".
