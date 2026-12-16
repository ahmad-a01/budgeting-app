# Checkpoint 34: More reminder choices, with a confirmation

Pull request: [#34](https://github.com/ahmad-a01/budgeting-app/pull/34)

In Settings, **Remind me to save a copy** now has five choices: **Daily**, **Weekly**, **Monthly** (still the default), **Quarterly** and **Off**. Tapping one shows a short message at the bottom of the screen, such as *"We'll remind you to save a copy every day."*, so you know it was saved.

## What changed

| File | What it does |
| --- | --- |
| `src/lib/storage.ts` | The reminder setting can also be `daily` or `weekly`. No data upgrade is needed: old values are still valid. |
| `src/lib/backup.ts` | One day and seven days in `REMINDER_DAYS`; `reminderSentence()` writes the message; the "worth saving" and "Later" rules below. |
| `src/components/Toast.tsx` | New. A small dark pill with a tick that rises in, stays about three seconds, and leaves on its own. |
| `src/screens/Settings.tsx` | The five choices, wrapping onto two rows, and the toast. |
| `src/screens/Closed.tsx` | The line under "Save a copy" after closing a month knows about daily and weekly. |
| `src/index.css` | `.toast-in`, off when the phone asks for less motion. |

## Decisions and reasoning

### Saved the moment you tap, with a toast

Ahmad suggested either a Save button or a message. A Save button means two taps and a chance to forget the second, so the choice saves straight away and the toast confirms it. Tapping the one already chosen shows the message again, which is a handy way to check.

### Daily and weekly count logged spends as worth saving

Monthly and quarterly still wait for a closed month, as before. Someone who picks Daily or Weekly is asking to be reminded soon, so for them a single logged spend is enough to start.

### "Later" fits the setting

Tapping Later on Home waits a week, as before, except with Daily reminders, where it waits a day. A week of silence would quietly undo the choice.

## Concepts

### A portal

Each screen eases in with a small movement (a CSS transform). A side effect of a transform is that anything inside it with `position: fixed` sticks to that screen instead of the window, so the toast ended up below the fold. `createPortal` from React draws the toast directly into `<body>`, outside the screen, while it's still written inside the Settings component.

### A union type that grows

`BackupReminder` is a list of allowed words: `'daily' | 'weekly' | 'monthly' | 'quarterly' | 'off'`. Adding words keeps every old saved value valid, which is why this didn't need a data migration. TypeScript then pointed out every place that had to handle the new words, such as the Closed screen's message list.

## Try it yourself

1. Open Settings and tap **Daily**: the message rises in near the bottom and fades away.
2. Log any spend, then go Home: the "Keep a copy" card shows.
3. Tap **Later**: it comes back tomorrow.
