# Checkpoint 23: Log a bill in one tap

Pull request: [#23](https://github.com/ahmad-a01/budgeting-app/pull/23)

Every bill under **Set aside for bills** now has a **Log it** button. Tap it when the bill is charged, and it moves from set aside (striped) to spent (solid), without typing anything. By the end of the month the list empties out and says "All your bills are paid for December."

## What changed

| File | What it does |
| --- | --- |
| `src/lib/budget.ts` | A spend can carry a `billId`: "this spend is that bill being paid". A paid bill is counted once, as its spend. |
| `src/lib/spends.ts` | `payBill()` turns a set-aside bill into a Needs spend. `isPaid()`, and `reservedBills()` now only counts unpaid bills. `billForSpend()` spots a bill logged the long way. |
| `src/screens/BucketDetail.tsx` | A "Log it" button on each set-aside bill, an Undo bar right after, and "Bill paid" on paid bills in the spent list. |
| `src/components/PayBillSheet.tsx` | New. For estimated bills (like electricity): shows the estimate, lets you type the real amount, then logs it. |
| `src/components/EditSpendSheet.tsx` | Opening a paid bill hides the bucket choice (bills are always Needs) and offers "Not paid yet? Move back to set aside". |
| `src/App.tsx` | Saves the payment and checks whether Needs went over. Logging "Claude Pro" from the main Log button also pays the Claude Pro bill. |
| `src/screens/CloseFromLogs.tsx` | Closing the month no longer asks about estimates you already logged with the real amount. |

## Decisions and reasoning

### One tap for fixed bills, one check for estimates

Rent and Claude Pro cost the same every month, so "Log it" logs them straight away, dated today. Electricity was an estimate, so "Log it" opens a small panel starting at the estimate: if it was right, tap Log; if not, type the real amount first. Needs updates to match, either way.

### Undo instead of "Are you sure?"

A confirmation on every tap would undo the point of one tap. Instead, a dark bar says "Rent logged as paid. Undo" right after, which costs nothing when you meant it. Later on you can still open the paid bill and move it back.

### What's left doesn't jump

Logging a bill doesn't change "left to spend": the money was already set aside, it just went from striped to solid. Only a real amount different from the estimate moves it.

### Logging it the long way still works

If you type "Claude Pro" into the main Log a spend panel and pick Needs, Tally recognises the bill and pays it, so it's never counted twice.

## Concepts

### Linking two records with an id

A paid bill isn't copied or deleted. The spend just carries the bill's id (`billId`). Everything else is worked out from that link: whether a bill is paid, how much is still set aside, and what to count at month's end. Remove the spend and the link is gone, so the bill is set aside again with no extra code.

## Try it yourself

1. Open Needs and tap "Log it" on Rent. Watch the stripes turn solid and the number stay the same.
2. Tap Undo. Then tap "Log it" on Electricity and enter a different amount.
3. Log every bill and see the list empty out.
