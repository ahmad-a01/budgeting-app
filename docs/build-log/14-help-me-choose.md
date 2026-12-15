# Checkpoint 14: Help me choose

Pull request: [#14](https://github.com/ahmad-a01/budgeting-app/pull/14)

Not everyone knows what split suits them. "Help me choose" asks what your needs cost (rent, electricity, internet, other needs and your expected card bill), then suggests a split that covers them and explains why in one sentence.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/suggest.ts` | New. `suggestSplit()`: the rule that turns needs and income into a split, plus the explanation. |
| `src/lib/suggest.test.ts` | Tests, including your example: $2,000 of needs on $3,500 gives 60/30/10. |
| `src/screens/SuggestSplit.tsx` | New. Five amounts, a running needs total, and the suggestion updating live. |
| `src/screens/SetupSplit.tsx` | A "Not sure? Help me choose" card under the presets. |
| `src/App.tsx` | Opens the suggestion from setup, from "Change for December" and from Settings, applies the split, and saves the amounts as bills. |

## The rule

1. Needs as a share of income. $2,000 of $3,500 is 57%.
2. Round up to the next 5%, for a small cushion, but never below 50%. 57% becomes **60%**.
3. Split what's left. Future you gets up to 30%, wants get 10 to 20%:

| Needs | Future you | Wants | When |
| --- | --- | --- | --- |
| 50% | 30% | 20% | Needs are half your income or less |
| 55% | 30% | 15% | |
| 60% | 30% | 10% | Your example |
| 70% | 20% | 10% | |
| 80% | 10% | 10% | |
| 90% | 5% | 5% | Very little room: something still goes to future you |

If needs are more than income, Tally says so gently instead of inventing a split that can't work.

## Decisions and reasoning

### A rule you can read, not a black box

The suggestion comes from three plain steps, and the screen says which: "Your needs take about 57% of your income. Rounding up to 60% gives a small cushion…". People trust a number more when they can see where it came from, and you can change the rule in one small file.

### Never below 50% needs

If needs only take 35%, suggesting 35/45/20 looks impressive but leaves no slack for a surprise bill. 50/30/20 is a well-known starting point, so that's the floor.

### What you type isn't wasted

Rent, electricity and internet are saved as your bills (updated if they already exist), and other needs become an "Other needs" bill if you have no others (checkpoint 21 changed this: other needs are now listed one by one on the bills screen). So the bills screen right after, and every month-end check, is already filled in. The card amount isn't saved as a bill because it changes every month.

### Available wherever you choose a split

During setup, when changing one month's split, and from Settings. It needs an income to work from, so it only appears when Tally knows one.

## Concepts

### Rounding up to a step

`Math.ceil(57 / 5) * 5` divides by 5 (11.4), rounds up (12) and multiplies back (60). The same trick rounds anything up to any step: swap 5 for 10 to round to the nearest 10%.

### Testing every case at once

One test loops through needs from $0 to $1,200 in small steps and checks that every suggestion adds up to exactly 100%. You don't have to think of every edge case by hand; the loop does it.

### Local state vs saved state

The five amounts live only on the suggestion screen (`useState`) while you type, so experimenting doesn't change your saved bills. They're saved only when you tap **Use 60/30/10**. It's like a modal with Cancel and Apply.

## Try it yourself

```bash
npm run dev
```

1. Start fresh, enter $3,500, and on the split screen tap **Not sure? Help me choose**.
2. Type rent $1,200, electricity $90, internet $65, other $245, card $400. Watch the suggestion settle on 60/30/10.
3. Change rent to $1,600 and watch it move to 70/20/10.
4. Use it, then look at the bills screen: they're filled in.
