# Checkpoint 4: Review and close

Pull request: [#4](https://github.com/ahmad-a01/budgeting-app/pull/4)

The check-in now ends properly. You see the whole month on one screen, fix anything, then close it with the stamp. A closed month is saved for good, and Tally moves on to the next one.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Review.tsx` | The month at a glance: income, each bucket with its lines, actual vs plan, an edit button per section. |
| `src/screens/Closed.tsx` | The stamp, the headline, the three buckets vs plan, one honest sentence. |
| `src/lib/closing.ts` | Chooses the words on the closed screen. |
| `src/lib/closing.test.ts` | Tests for those words. |
| `src/screens/CheckIn.tsx` | Can now open on any step and return to the review. |
| `src/App.tsx` | Adds review and closed to the flow, and saves the close date. |
| `src/index.css` | The stamp animation. |

## Decisions and reasoning

### Edit from the review, then come straight back

Each section on the review has a pencil. It opens just that check-in step, and the main button changes to "Back to review". You never have to click through the whole check-in again to fix one number. This follows the research point about keeping upkeep low.

### Closing is a moment, not a save button

The moodboard called for the month to be "stamped" like a finished ritual. The stamp drops in with a slight press (`stamp-land` in `index.css`), and on phones that support it, gives a tiny vibration as it lands. People who turn on "reduce motion" in their phone settings just see the stamp, without the movement.

### The words are calm and specific

`closingNote()` picks the text, following the research on shame and avoidance:

| Situation | Headline | Second line |
| --- | --- | --- |
| Money left, goes to you | "$646 is yours to spend." | How much went to future you, and whether that's on plan. |
| Money left, goes to savings | "$646 extra went to savings." | Same. |
| Came out even | "November came out even." | Same. |
| Ran short | "November ran $120 short." | "That happens. It's recorded honestly, and next month starts fresh." |

No red, no warning icons, no "you failed". Always one real number.

### Short months can still be closed

If the review adds up to more than income, Tally says so once in plain words and still lets you close. Blocking the close would push people to fudge numbers, which makes the history useless.

## Concepts

### Lifting state up

The review needs to tell the check-in "open on the credit card step, and come back to me after". Neither screen can reach into the other, so `App.tsx` holds that information (`checkInStart` and `fromReview`) and passes it down. When two screens need to share something, it lives in their common parent. That's called "lifting state up".

### Side effects

Most of a component just describes what to draw. Anything that reaches outside the drawing, like making the phone vibrate or starting a timer, is a **side effect** and goes inside `useEffect`. In `Closed.tsx` the effect also returns a clean-up function that cancels the timer if you leave the screen early.

### Respecting system settings in CSS

```css
@media (prefers-reduced-motion: reduce) {
  .stamp { animation: none; }
}
```

A media query can check the phone's accessibility settings, not just screen size. Every animation added in later checkpoints will follow the same rule.

## Try it yourself

```bash
git pull
git checkout checkpoint/4-review-close   # or main, once this is merged
npm run dev
```

1. Finish a check-in, tap the pencil next to Wants, change the fun part, and tap "Back to review". The totals update.
2. Make your entries add up to more than income, and read the review and closed screens.
3. Turn on Reduce Motion (iPhone: Settings, Accessibility, Motion) and close a month again. The stamp appears without moving.
4. Change the headline wording in `src/lib/closing.ts`, then run `npm test`. A test fails and shows the exact sentence it expected. If you meant the change, update the test too.
