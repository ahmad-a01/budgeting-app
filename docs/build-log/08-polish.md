# Checkpoint 8: Polish

Pull request: [#8](https://github.com/ahmad-a01/budgeting-app/pull/8)

The last MVP checkpoint adds no new features. It makes what's there feel calmer, read more clearly, and work for more people: gentle motion between screens, a pass for people using screen readers or keyboards, and a few plainer words.

## What changed

| File | What it does |
| --- | --- |
| `src/index.css` | A soft "ease in" for each new screen, a clear focus ring, and both switched off for anyone who prefers less motion. |
| `src/components/ui.tsx` | `Screen` eases in and moves focus to its heading. `TextButton` gains `inline` and `quiet` options. The step dots are announced as "Step 1 of 2". |
| `src/screens/CheckIn.tsx` | Each check-in step eases in, starts at the top, and announces its question. |
| `src/components/AmountInput.tsx` | The "0" placeholder is easier to see, the small fields show a darker border while you type, and a typing mistake is read aloud with the field. |
| `src/screens/SetupSplit.tsx` | The unselected "Savings" option has stronger contrast. |
| `src/screens/Dashboard.tsx` | Clearer label, a real page heading, and a visible focus ring on the month picker. |
| `src/screens/Home.tsx`, `CheckIn.tsx` | Plainer words (see below). |

## Decisions and reasoning

### Motion that you barely notice

Every screen now fades up 6 pixels over 0.2 seconds. That's just enough for the change to feel like turning a page rather than a jump cut, and short enough that it never makes you wait. The check-in steps do the same, so moving from "income" to "bills" feels like one flow. The closing stamp from checkpoint 4 stays the one moment of real motion.

If your phone is set to reduce motion (iPhone: Settings, Accessibility, Motion), Tally skips all of it.

### The simplicity pass

Following your "simple and human" rule, I reread every screen's wording and changed what sounded like software rather than a person:

| Before | After |
| --- | --- |
| Actual / plan | This month vs your plan |
| Edit setup | Change my split or bills |
| You can add them in setup. | You can add them in Settings. |

Most of the copy already passed, so the rest stays as it was.

### Checking contrast with numbers

Text needs a contrast ratio of at least 4.5 to 1 against its background to be readable for most people (the WCAG guideline). I measured every pair of colours:

| Text on background | Ratio | Result |
| --- | --- | --- |
| Soft grey on paper | 5.5 | Pass |
| Link clay on paper | 5.0 | Pass |
| Moss on card | 5.9 | Pass |
| Soft grey on the beige segmented control | 4.48 | Just under, so that label is now full ink |
| "0" placeholder | 1.2 | Too faint, now soft grey at half strength |

The marigold "wants" colour is too light to use for text (1.7 to 1). It's only used for bars, always with the percentage written next to it, so nobody has to tell colours apart to read the numbers.

## Concepts

### Focus, and why a screen reader needs it

"Focus" is where the keyboard or screen reader is pointing. When a website swaps one screen for another without loading a new page, as Tally does, a screen reader user hears nothing: focus is still on a button that no longer exists. So each `Screen` now quietly moves focus to its heading when it opens. VoiceOver then reads "How much did you take home in November?" straight away. The heading gets no visible ring, because sighted users don't need one there.

### `:focus-visible`

Browsers show a focus ring when you might need it (keyboard, switch control) and hide it after a finger tap. The CSS rule `:focus-visible` gives Tally one consistent ink ring for those cases, instead of each browser's default blue.

### `prefers-reduced-motion`

This is a setting the phone shares with websites. Inside `@media (prefers-reduced-motion: reduce) { … }`, Tally turns its animations off. It's one rule in `index.css`, and it covers both the screen fade and the stamp.

### Props instead of fighting classes

Before, `TextButton` had its own colour and size, and screens tried to override them with extra classes. With Tailwind, two classes for the same property (say `text-link` and `text-ink-soft`) don't reliably let the later one win. The "Start over" button was meant to be grey but showed up in clay. Now the button takes plain options: `<TextButton quiet>` is grey, and `<TextButton inline>` sits inside a sentence at that sentence's size. You choose what the button is, and the button handles its own styling.

## Tested in a browser

This time a headless browser was available, so I clicked through the whole flow on a phone-sized screen (390 × 844): setup, a full check-in, close, the dashboard, Settings, and editing the split from Settings, with no errors in the console. I also checked that focus lands on each check-in question. It's still worth trying on your iPhone, especially "Save a copy".

## Try it yourself

```bash
git pull
git checkout checkpoint/8-polish   # or main, once this is merged
npm run dev
```

1. Click through a check-in and watch each step ease in.
2. On a Mac, turn on VoiceOver (Cmd + F5) and move between steps. You'll hear each question read out.
3. Turn on "Reduce motion" in your Mac or iPhone accessibility settings and reload. The motion is gone.
4. In `src/index.css`, change `200ms` in `.screen-in` to `600ms` to see the motion slowed down, then put it back.

## What's next

The MVP is complete. Ideas saved for later: dark mode, more than one income, a monthly reminder, and a custom domain.
