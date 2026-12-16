# Checkpoint 28: How it works, in three slides

Pull request: [#28](https://github.com/ahmad-a01/budgeting-app/pull/28)

After **Get started**, the old list of four points is now three short slides, each with a small picture that plays once:

1. **Tell us what you take home.** $4,200 splits into three bars.
2. **Log as much or as little as you like.** Three ways to keep up, each with a tick: keep your targets in mind, log as you go, or log it all at month's end.
3. **It stays on this phone.** A backup file slides from the phone into Files or iCloud, with "Save a copy" and "Restore it".

The slides move on by themselves every 6 seconds. As soon as someone taps a dot, taps Next or swipes, they stop and let the person set the pace. Skip goes straight to setup.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Intro.tsx` | The carousel: three slides with their pictures, dots, Next / Let's begin, Skip, swiping, and moving on by itself. |
| `src/lib/motion.ts` | `after()` for staggered delays, and `prefersReducedMotion()` to check the phone's setting from code. |
| `src/index.css` | Two more motions: `draw` (a tick drawing itself) and `slide-across` (the backup file moving). |

## Decisions and reasoning

### Three slides, not six

Research from Nielsen Norman Group found swipe-through tutorials rarely help and can make a simple app feel complicated. So only what people need on day one made it in. The third slide covers saving a copy because losing everything is the one mistake that can't be undone.

### "Log as much or as little as you like"

Many people quit budgeting apps because tracking every purchase feels like a job. Saying up front that logging is optional takes that pressure off before it starts.

### It stops when you touch it

Slides that keep moving while you read are annoying. One tap and the carousel is yours. With Reduce Motion on, it never moves by itself.

## Concepts

### Restarting an animation with a key

React reuses what's on screen when it can. Giving the slide `key={index}` tells React "this is a different slide", so it builds it fresh and the picture's entrance animation plays again.

### Timers in React

`useEffect` sets a 6-second timer whenever the slide changes, and returns a function that clears it. If the slide changes early, the old timer is cancelled, so slides never skip ahead twice.

## Try it yourself

1. Tap Get started and wait: the slides move on by themselves.
2. Tap a dot and wait again: they stay put now.
3. In `Intro.tsx`, change `SLIDE_MS` to `3000` to make them move faster.
