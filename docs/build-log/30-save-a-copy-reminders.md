# Checkpoint 30: Reminders to save a copy

Pull request: [#30](https://github.com/ahmad-a01/budgeting-app/pull/30)

Your budget lives only on this phone, so a saved copy is the one thing that protects it. Before, Sortwell nudged you only after two closed months and 90 days, with a small line at the bottom of Home. Now:

- Home shows a card, **"Keep a copy of your budget"**, with **Save a copy** right there and **Later**.
- It comes back **monthly** by default. In Settings, under Your data, **Remind me to save a copy** can be changed to **Quarterly** or **Off**.
- **Later** hides it for a week.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/storage.ts` | Data version 6: `settings.backupReminder` (monthly, quarterly or off) and `backupLaterAt`. Saved data upgrades to monthly. |
| `src/lib/backup.ts` | The new rule in `needsBackupReminder()`, and `downloadCopy()` so Home and Settings save a copy the same way. |
| `src/screens/Dashboard.tsx` | The reminder card near the top of Home. |
| `src/screens/Settings.tsx` | The Monthly / Quarterly / Off choice. |
| `src/App.tsx` | Saves the choice, the time of the last copy and the "Later" time. |

## Decisions and reasoning

### Saving straight from Home

The old nudge sent people to Settings to find the button. Every extra step loses people, so the card saves the file itself.

### It waits for something worth saving

No reminder until a month has been closed. Before that, there's little to lose and a lot of new things to learn.

### One thing at a time

When it's time to close a month, that card shows and the copy reminder waits. Closing a month ends with its own "Save a copy" anyway (coming in the next checkpoint).

### "Later" means a week

Tapping Later should feel respected, not ignored. A week is long enough not to nag and short enough not to forget.

## Concepts

### A migration that adds a setting

Data saved before this checkpoint has no `backupReminder`. The version 5 to 6 step fills it in with `monthly`, so every phone, and every old backup file, ends up with the same shape. The app's code can then trust the setting is always there.

## Try it yourself

1. Close a month (or have one closed), and look at Home: the card shows if you've never saved a copy.
2. Tap Later: it goes away for a week.
3. In Settings, pick Off: the card won't come back until you change it.
