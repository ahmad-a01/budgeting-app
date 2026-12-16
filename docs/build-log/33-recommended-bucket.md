# Checkpoint 33: A recommended bucket for anything you type

Pull request: [#33](https://github.com/ahmad-a01/budgeting-app/pull/33)

Two changes to **Log a spend**, from Ahmad's feedback:

- **Inside a bucket, there's no bucket to pick.** Tapping **Log a Needs spend** (or Wants, or **Log money put away** in Savings) opens the sheet without the "From which bucket?" row. The title says where it's going, and the quick labels and placeholder fit that bucket.
- **From Home, Sortwell recommends a bucket for whatever you type.** A small **Recommended** badge sits on top of that bucket's button, and the bucket is picked for you. Tap another bucket and your choice wins, while the badge stays where Sortwell thinks it belongs.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/guess.ts` | New. Word lists for each bucket (about 300 words and shops), plus a forgiving match for typos and short forms. |
| `src/lib/spends.ts` | `recommendBucket()` decides the recommendation. `quickLabels()` can now give labels for one bucket, and Savings has two starter labels. |
| `src/components/LogSpendSheet.tsx` | Hides the bucket row inside a bucket; shows the Recommended badge from Home. |
| `src/index.css` | `.pop-in`, a short fade for the badge (off when the phone asks for less motion). |
| `src/App.tsx` | Passes the recommendation and the bucket's own quick labels to the sheet. |

## Decisions and reasoning

### How the recommendation is made

It goes in this order, and stops at the first answer:

1. **The same label you used before.** If you logged "Gym" in Wants, "gym" goes to Wants. You know your money best.
2. **A past label that shares a word.** After "Joe's pizza" in Wants, "Joe's pizza night" goes there too.
3. **The word lists.** "Walgreens" is Needs, "new sneakers" is Wants, "Roth IRA" is Savings. Longer phrases win over single words, so "groceries for dinner" is Needs and "Uber Eats" is Wants.
4. **A sensible fallback.** For something it doesn't know at all ("Zorblax"), it recommends the spending bucket you log to most, or Wants if there's no history yet. Something unfamiliar is more often a treat than a bill, and it's one tap to change.

So every bit of text gets a recommendation, as Ahmad asked, and it gets smarter the more you log.

### Why no AI model

Sortwell has no server and makes no network calls, so everything stays on the phone. A word list with typo-forgiveness covers the everyday spends people log, runs instantly, and works offline. Your own history then fills in the rest.

### The badge sits inside the button

A separate line of text ("We think this is Needs") would be one more thing to read. A small dark tag on the button's top edge is noticed at a glance, and doesn't move anything else around.

## Concepts

### Edit distance (typo-forgiveness)

`editDistance()` counts how many single-letter changes turn one word into another: add a letter, remove one, change one, or swap two neighbours. "coffe" to "coffee" is 1. Words of 4 to 6 letters may be one edit off, longer words two. Words of 3 letters or fewer must match exactly, otherwise "gas" would also match "gap" and "gym".

### Derived state

The sheet doesn't store "the picked bucket" and update it as you type. It stores only *your* pick, if any, and works out the rest every time it draws: `bucket = fixed bucket ?? your pick ?? the recommendation`. Fewer things to keep in sync means fewer bugs.

## Try it yourself

1. On Home, tap **Log a spend** and type "walgreens": Needs is picked, with the badge.
2. Type "concert tix": the badge moves to Wants.
3. Tap Savings: it's picked, and the badge stays on Wants.
4. Open Needs and tap **Log a Needs spend**: no bucket row, and the labels are Needs ones.
