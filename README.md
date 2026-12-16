# Sortwell

_Formerly Tally._

A calmer way to do money. Sortwell is a calm, private, phone-first budgeting tool built around one monthly loop: at the start of the month you enter what you'll take home and it gives you a dollar target for needs, savings (saving and investing) and wants. During the month you log what you spend in a few taps and always see what's left in each bucket (bills are set aside up front). At the end of the month your logs add everything up: confirm any estimated bills, see which targets you hit, choose where any leftover goes, and close the month.

- **No account, no server.** Data lives in your browser's local storage and never leaves your device unless you export a backup.
- **60/30/10 by default**, or any split you choose.
- **Installable** as a home-screen app (PWA) that works offline.

Live site (once GitHub Pages is on): https://ahmad-a01.github.io/budgeting-app/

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
| `src/lib/money.ts` | Money is always whole cents. Parsing and USD formatting. |
| `src/lib/budget.ts` | Types for a month and how line items add up into bucket totals. |
| `src/lib/plan.ts` | The loop's math: dollar targets from income and split, hit or missed, leftover. |
| `src/lib/suggest.ts` | "Help me choose": suggests a split from what needs cost. |
| `src/lib/storage.ts` | Saved data with a version number, migrations, backup export and import. |
| `src/components/SplitBar.tsx` | The signature split bar. |

## Rules for future changes

1. **Changing what's saved?** Bump `CURRENT_VERSION` in `storage.ts` and add a migration, so existing months upgrade instead of breaking.
2. **Money stays in cents.** Convert to dollars only when displaying.
3. **Subscriptions and bills are needs.** Card wants and other wants are wants. Leftover goes to wants or savings, chosen each month.
4. **Needs and wants are limits, savings is a goal.** That rule lives only in `isHit()` in `plan.ts`.

## Design

Moodboard, user journey and wireframes: https://claude.ai/artifact/AyzVzEG5vaMZzY7pDnTWMR
Product plan: https://claude.ai/artifact/Vb7ro15EizZJfoT2RZzbue
