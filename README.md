# Tally

Close your month in 3 minutes. Tally is a calm, private, phone-first budgeting tool: once a month you enter a few totals, and it shows how your money split across needs, future you (savings and investing) and wants, and what's left for you.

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
| `src/lib/budget.ts` | Types and the monthly math: buckets, card wants, leftover rule. |
| `src/lib/storage.ts` | Saved data with a version number, migrations, backup export and import. |
| `src/components/SplitBar.tsx` | The signature split bar. |

## Rules for future changes

1. **Changing what's saved?** Bump `CURRENT_VERSION` in `storage.ts` and add a migration, so existing months upgrade instead of breaking.
2. **Money stays in cents.** Convert to dollars only when displaying.
3. **Subscriptions and bills are needs.** Card wants move from needs to wants. Leftover goes to wants or savings, as the person chooses.

## Design

Moodboard, user journey and wireframes: https://claude.ai/artifact/AyzVzEG5vaMZzY7pDnTWMR
Product plan: https://claude.ai/artifact/Vb7ro15EizZJfoT2RZzbue
