# Sortwell

_Formerly Tally._

**A calmer way to do money.** Take control of your money, without feeling overwhelmed.

Sortwell is a private, phone-first budgeting tool built around one simple monthly loop:

1. **Start with one number.** At the start of the month you enter what you'll take home and pick a split (60/30/10 by default, or your own). Sortwell turns that into a dollar target for each bucket: **Needs**, **Savings** (saving and investing) and **Wants**.
2. **Keep the targets in mind.** Bills are set aside up front, so you always see what's really free to spend. Log as much or as little as you like: a spend is just an amount and a quick label, and Sortwell recommends the bucket. Wants shows a daily pace ("about $27 a day") so you can pace the month without doing math.
3. **Close the month.** Your logs add everything up: confirm any estimated bills, see which targets you hit, choose whether leftover goes to Savings or Wants, and close it on one screen with a small celebration. If you didn't log, a rough check-in (Under, About right or Over per bucket) is enough.

Live: https://ahmad-a01.github.io/budgeting-app/

- **No account, no server.** Everything lives in your browser on your device. You can save a copy (a backup file) and restore it if you clear your browser or switch phones. Sortwell reminds you to save a copy monthly by default; you can change that to daily, weekly, quarterly or off.
- **Installable** as a home-screen app (PWA) that works offline. The welcome screen and Settings show how, with steps for iPhone and a one-tap Install button on Android.
- **Light or dark.** Follows your phone by default; Settings > Appearance picks Light or Dark for good.
- **USD**, one income per month (for now).

## How the buckets work

| Bucket | What goes in it | Counts as a hit when |
| --- | --- | --- |
| **Needs** | Rent, utilities, internet, credit card payoff for everyday needs (groceries, gas), and any need-type subscription such as a medical plan, added as a Needs bill. | You spend at or under the target. |
| **Savings** | Saving and investing. | You put in at least the target. |
| **Wants** | Subscriptions (streaming, apps), takeout, things bought on the card that are wants, anything else for fun. | You spend at or under the target. |

Bills (needs) and subscriptions (wants) are set up once and set aside each month. Fixed ones log in one tap; ones that change, like electricity, use an estimate you confirm later. If a bucket goes over, it shows in red and offers to cover the gap from another bucket.

## How it was made

Sortwell was designed and directed by **Ahmad**, a designer, and built in collaboration with Claude, an AI assistant. The way it was built is part of the project:

- **Design first, code second.** Every feature started as research and a mockup (moodboard, user journey, phone wireframes, logo and motion studies). Nothing was built until Ahmad approved the direction.
- **Simple and human over clever.** Each screen asks one question or shows one main thing, in plain warm words. When in doubt, features were cut rather than added: a six-slide intro became three, and ideas like "protected joys" were dropped to keep the mental load low.
- **Small checkpoints.** The app was built in small pull requests (38 so far), each one mergeable on its own and leaving the live site working.
- **Learning as it went.** Every checkpoint has a plain-language guide in [`docs/`](docs/README.md) explaining what changed and why, written for a designer learning to read code.
- **Real people, real feedback.** Ahmad used it with real monthly budgets, shared it with friends and family, and reshaped it from what they said.

### How it evolved

| Checkpoints | Stage | What changed and why |
| --- | --- | --- |
| 1–8 | **MVP (Tally)** | Setup, a monthly check-in where you typed every line item, review and close, dashboard, history line chart, settings and backup. It worked, but it was a lot of typing up front. |
| 9–15 | **Rework around one number** | Ahmad clarified the core idea: start the month with income and a split, get targets to follow, check at the end. Plan vs actual everywhere, a simpler welcome, "Help me choose" to suggest a split, and "Future you" renamed to "Savings". |
| 16–20 | **Live buckets** | Instead of one big end-of-month task, log spends as you go and see what's left in each bucket, cover overspending from another bucket, and close the month from your logs. |
| 21–25 | **Bills and subscriptions, from feedback** | Bills set aside from the start, log a bill in one tap, Home/History/Settings tabs with plan changes moved into Settings, and **subscriptions moved to Wants** (need-type ones like medical go in Needs as bills). |
| 26–32 | **Sortwell** | A new name and ring-"o" logo whose arcs match the split, a calmer welcome, a three-slide how it works, a daily pace, save-a-copy reminders, a one-screen close with confetti and an optional one-line reflection, and a rough check-in when you didn't log. |
| 33–35 | **Polish from feedback** | A recommended bucket for anything you type, more reminder choices with a confirmation, a new welcome line, and a logo "o" that sits right. |
| 37–38 | **Night and home screen** | Dark mode (Light, Dark or Match phone in Settings) and help adding Sortwell to the home screen, offered on the welcome screen before any data is typed because iPhone keeps the home screen app's storage separate from Safari. |

This is version 1: a solid, usable MVP that will keep changing as more feedback comes in. Ideas for later include more than one income and a custom domain.

## Develop

```bash
npm install
npm run dev     # local dev server
npm test        # budget math, money and storage tests
npm run build   # production build into dist/
npm run lint
```

Pushing to `main` builds, tests and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Where things live

| Path | What it is |
| --- | --- |
| `src/index.css` | Design tokens: colours, fonts, radii, shadows. Change them here and every screen follows. |
| `src/screens/` | One file per screen (welcome, how it works, setup, home, a bucket, close, history, settings). |
| `src/components/` | Reusable pieces: the split bar, the wordmark, sheets, the line chart, confetti. |
| `src/state/useTally.ts` | How the app holds your data while it runs (named from the app's first name). |
| `src/lib/money.ts` | Money is always whole cents. Parsing and USD formatting. |
| `src/lib/budget.ts` | Types for a month, bills and subscriptions, and how they add up into bucket totals. |
| `src/lib/plan.ts` | The loop's math: dollar targets from income and split, hit or missed, leftover. |
| `src/lib/spends.ts` | Logging: what's left per bucket, set-aside bills, covers, the recommended bucket. |
| `src/lib/guess.ts` | Word lists that guess a bucket from a label you type. |
| `src/lib/closing.ts`, `rough.ts` | Closing a month, the savings win line, and the rough check-in. |
| `src/lib/suggest.ts` | "Help me choose": suggests a split from what needs cost. |
| `src/lib/backup.ts` | Save a copy, restore, and when to remind you. |
| `src/lib/storage.ts` | Saved data with a version number, migrations, backup export and import. |

## Rules for future changes

1. **Changing what's saved?** Bump `CURRENT_VERSION` in `storage.ts` and add a migration, so existing months upgrade instead of breaking. The storage key stays `tally` so data saved before the rename keeps loading, and old Tally backups still restore.
2. **Money stays in cents.** Convert to dollars only when displaying.
3. **Bills are needs; subscriptions are wants.** A need-type subscription (like a medical plan) is added as a Needs bill, not a subscription. Wants bought on the card are wants. Leftover goes to Savings or Wants, chosen each month. Closed months keep the rules they were closed with.
4. **Needs and wants are limits, savings is a goal.** That rule lives only in `isHit()` in `plan.ts`.
5. **Keep it simple and human.** One question or one main thing per screen, plain words, few choices. Logging is always optional. Cut something before adding something.
6. **Design before code.** Mock up new features and get Ahmad's approval first, then build in a small checkpoint PR with a guide in `docs/build-log/` and a row in `docs/README.md`.

## Design

- Sortwell logo, motion and flow mockups: https://claude.ai/artifact/U3wJsFhhKYUqkcVs9FcYsq
- Home screen install and dark mode mockups: https://claude.ai/artifact/Eg2u8BH3R6jgTtxt8tBDLZ
- Live buckets mockups: https://claude.ai/artifact/ERd9gUPkmPbXfW9rTibh2h
- Original moodboard, user journey and wireframes (Tally): https://claude.ai/artifact/AyzVzEG5vaMZzY7pDnTWMR
- Original product plan (Tally): https://claude.ai/artifact/Vb7ro15EizZJfoT2RZzbue

Look and feel: warm paper and ink with clay (Needs), moss (Savings) and marigold (Wants); Fraunces for headlines and DM Sans for text; the split bar is the signature element. At night: espresso paper, cream ink and slightly brighter bucket colours. Colours are named tokens in `src/index.css`, light and dark; components use the names, never raw hex values.
