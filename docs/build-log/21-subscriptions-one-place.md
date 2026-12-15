# Checkpoint 21: Subscriptions in one place

Pull request: [#21](https://github.com/ahmad-a01/budgeting-app/pull/21)

During setup, "Help me choose" asks for a rough **Other needs** total (phone, insurance, subscriptions). Until now that number was saved as a bill called "Other needs", so the very next screen showed it as a bill *and* an empty Subscriptions box underneath. Subscriptions had two homes. Now they have one.

## What changed

| File | What it does |
| --- | --- |
| `src/App.tsx` | `billsFromNeeds()` no longer creates an "Other needs" bill. Rent, electricity and internet are still saved. The rough total is kept for one screen, as a reminder. |
| `src/screens/SetupBills.tsx` | A small note under the heading: "You guessed about $37 for other needs. List them below…". As you add bills and subscriptions it counts up: "$20 listed of the $37 you guessed". |

## Decisions and reasoning

### A rough total is for the suggestion, a list is for the month

The two screens ask different questions. "Help me choose" only needs a ballpark to suggest a split, so one box for everything else is the quickest thing to type. The bills screen sets up what gets **set aside** every month, so it wants each thing on its own line: Spotify and Claude Pro are charged on different days, and you'll want to tick each one off as it's paid (that's coming in checkpoint 23). One lump called "Other needs" can't do that.

### A reminder, not a rule

The note doesn't force the list to add up to the guess. It just shows how far along you are, so you don't forget the phone bill. If your list ends up bigger or smaller, that's fine: the list is what counts.

### Existing "Other needs" bills are left alone

If you already have an "Other needs" bill, Tally doesn't delete it. You can remove it in Settings, Monthly bills, once you've listed what's in it.

## Try it yourself

1. Start over (Settings, at the bottom), go through setup and tap "Help me choose".
2. Put $37 in Other needs. On the bills screen, see the note, then add a subscription and watch it count.
3. In `SetupBills.tsx`, find "You guessed about" and try your own words.
