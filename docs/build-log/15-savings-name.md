# Checkpoint 15: "Future you" becomes "Savings"

Pull request: [#15](https://github.com/ahmad-a01/budgeting-app/pull/15)

The middle bucket was called "Future you". It's now just **Savings**: shorter, plainer, and it fits on the small bucket cards coming in the next checkpoints.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/buckets.ts` | The bucket's name is now "Savings" (hint: "Saving and investing"). Most screens read the name from here. |
| `src/components/LineChart.tsx`, `src/screens/SetupSplit.tsx` | Their own copies of the bucket names, updated to match. |
| `src/components/SplitBar.tsx` | The screen-reader label reads "savings 30%". |
| `src/screens/CheckIn.tsx`, `src/screens/Intro.tsx` | Headings and intro text. |
| `src/lib/insights.ts`, `closing.ts`, `suggest.ts` | The sentences Tally writes for you ("Savings came in $275 short…"). |
| Tests and `README.md` | Updated to the new wording. |

## Decisions and reasoning

### Only the words changed, not the data

Inside the code the bucket is still called `future`, and your saved months still store it under that key. Renaming what people *see* is a one-word change per sentence. Renaming the stored key would mean a data migration for every phone that already has Tally, for no visible gain. Labels and storage keys can drift apart safely, as long as the label lives in one place.

## Concepts

### A label is not an id

`{ key: 'future', name: 'Savings' }`: the `key` is how the code finds the bucket, and `name` is what you read. Keeping them separate is why this rename touched no saved data. It's the same idea as a Figma layer's name versus the component it's an instance of.

## Try it yourself

1. Open the app and go through setup: the split screen shows Needs, Savings, Wants.
2. Open History: the chart legend says Savings.
3. Change the name in `src/lib/buckets.ts` to anything you like and run `npm run dev`. Most screens follow.
