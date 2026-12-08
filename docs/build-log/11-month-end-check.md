# Checkpoint 11: Check and close the month

Pull request: [#11](https://github.com/ahmad-a01/budgeting-app/pull/11)

The end of the loop. When a month is over, you go through your line items, and Tally tells you, bucket by bucket, whether you hit the targets you planned. Then you choose where any leftover goes and close the month.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/CheckIn.tsx` | The meter on top now shows each bucket against its target ("Needs $2,051 / $2,550"). New "Any fun paid another way?" field on the card step. |
| `src/screens/Review.tsx` | Rewritten: each bucket shows its total, a hit or missed mark, and how far from target. New "Where should the leftover go?" choice. |
| `src/screens/Closed.tsx` | The closing screen counts targets hit and lists each bucket against its target. |
| `src/lib/closing.ts` | New wording: `closingNote()` now works from the month's check, and `bucketStatus()` says "$195 under target" and so on. |
| `src/lib/closing.test.ts` | Tests for the new wording. |
| `src/screens/SetupSplit.tsx` | Reminds you that the leftover choice in settings is only the usual one. |
| `src/App.tsx` | Passes the leftover choice through to the month. |

## The month-end flow

```
Home: "November is over"  ->  Income  ->  Bills  ->  Card + other wants  ->  Savings  ->  How November went  ->  Closed
                               (each step shows needs / future you / wants against target at the top)
```

## Decisions and reasoning

### You see the plan while you check

The old meter showed percentages of income. Now each bucket has a little bar that fills up toward its target as you type. You can watch needs approach $2,550 while you fix your card bill, so the review screen is never a surprise.

### Hit or missed, in words

Each bucket on the review screen gets a small mark (a filled check for hit, a quiet dash for missed) and a sentence like "$175 short of target". The words are there for two reasons: a mark alone can be misread, and screen readers need words anyway. There's no red. Missing a target is information, not a failure, which follows the research on shame from the planning stage.

### Leftover is chosen each month

You said you'd decide each month whether leftover goes to savings or to you. So the review screen asks, right where you see the number. The choice in settings is now only where the toggle starts.

### Leftover doesn't change your marks

If future you was $175 short, sending $868 of leftover to savings doesn't quietly turn that dash into a check. The marks stay honest about what happened during the month. Instead, the closing screen says "That covers what future you was short." You get the credit without the record being rewritten.

### Your income can change at month end

If you planned with $4,250 but actually took home $4,400, fix it on the first step. The targets are worked out from income every time (checkpoint 9), so they update to match.

### Other wants

The card's fun part was the only place wants could come from. Wants paid by cash, debit or a payment app now have their own field, so your wants target is checked against everything fun, not just the card.

## Concepts

### One source of truth for "how did it go"

The meter, the review screen and the closing screen all call the same `checkMonth()` from checkpoint 9. None of them does its own maths. If you ever change what counts as a hit, you change `isHit()` once and every screen agrees.

### Wording as code

`bucketStatus()` and `closingNote()` turn numbers into sentences. Keeping words in small, tested functions means you can read every possible message in `closing.test.ts` without clicking through the app. It's the app's tone of voice, written down.

### Accessible marks

The check mark is `aria-hidden` (screen readers skip it) and next to it is a visually hidden `sr-only` text: "Target hit" or "Target missed". Sighted people see a symbol; screen reader users hear words. Same meaning, two forms.

## Try it yourself

```bash
npm run dev
```

1. Plan this month, then on Home tap **Close it early**.
2. On the card step, type a card total and watch the needs bar on top fill toward its target.
3. On the review screen, switch the leftover between **Savings** and **Me**, then close. Read the closing message.
4. Try a month where future you comes up short and leftover goes to savings, and see the closing message notice.

## What's next

**Checkpoint 12:** the dashboard and history speak plan vs actual too, and the old percentage-only maths is retired.
