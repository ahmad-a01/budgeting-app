# Checkpoint 7: Settings and backup

Pull request: [#7](https://github.com/ahmad-a01/budgeting-app/pull/7)

A third tab, Settings, holds the few things you might want to change later: your split, your bills, and your data. Because Tally keeps everything on your phone, this is also where you save a copy of your budget and bring it back.

## What changed

| File | What it does |
| --- | --- |
| `src/screens/Settings.tsx` | The Settings tab: split, bills, save a copy, restore, start over. |
| `src/lib/backup.ts` | Names the backup file, decides when to nudge you, and says how old your last copy is. |
| `src/lib/backup.test.ts` | Tests for those. |
| `src/components/Tabs.tsx` | Gains the Settings tab. |
| `src/screens/SetupSplit.tsx`, `SetupBills.tsx` | Can open from Settings: the header says "Settings" and the button says "Save". |
| `src/screens/Dashboard.tsx` | "Edit setup" moves to Settings. A quiet backup reminder appears when it's needed. |
| `src/App.tsx` | Adds the Settings screen and remembers where you came from. |

## Decisions and reasoning

### Only three things in Settings

Settings pages tend to grow into long lists nobody reads. Following your "simple and human" rule, Tally's has just three: your split, your bills, and your data. "Start over" sits at the bottom as plain text, because it's rarely needed.

### Reusing the setup screens

Changing your split or bills opens the same screens you used during setup, so there's nothing new to learn. Only the words change: the header says "Settings" instead of "Setup, step 1 of 2", and the button says "Save". Saving takes you back to Settings.

### Backup in plain words

There's no account and no cloud, so if you lose your phone or clear your browser, your budget goes with it. A backup is the fix, but "export JSON" means nothing to most people. So the card says:

- "Everything stays on this phone. Save a copy now and then…"
- "Last copy: 3 days ago" (or "never"), so you know where you stand.
- One button, "Save a copy", which downloads a small file named like `tally-backup-2026-12-06.json`.
- "Restore from a copy" reads that file back.

### A reminder that doesn't nag

The dashboard shows one quiet line, "Your budget lives only on this phone. Save a copy", only when it matters:

- not until you've closed two months (before that there's little to lose),
- and after that, only when you've never saved a copy, or your last copy is over 90 days old *and* you've closed a month since.

It disappears as soon as you save a copy.

### Start over asks once, in place

Deleting everything can't be undone, so tapping "Start over" doesn't act right away. It opens a small card in the same spot that says what will be lost, with "Delete everything" and "Keep my data". No pop-up, no typing "DELETE". One clear question is enough.

## Concepts

### Downloading a file without a server

Tally has no server to send you a file from, so the browser makes one on the spot:

1. `exportBackup(data)` turns your data into text (JSON).
2. A `Blob` wraps that text as a file in memory.
3. `URL.createObjectURL(blob)` gives it a temporary address.
4. A hidden link with a `download` name is "clicked" in code, and the browser saves the file.

On iPhone this opens the share sheet, where you can pick "Save to Files" and choose iCloud Drive.

### Reading a file the person picks

The "Restore" button clicks a hidden `<input type="file">`. When you pick a file, `file.text()` reads it, and `importBackup()` checks that it's really a Tally backup before replacing anything. If it isn't, you see a plain message and your current data stays as it was. A backup from an older version of Tally goes through the same migrations described in checkpoint 1, so old copies keep working.

### Remembering where you came from

The split screen can be reached from setup or from Settings, and "back" should go to the right place. `App.tsx` keeps one small flag, `fromSettings`. When it's true, back and Save return to Settings. Switching tabs clears it.

## Try it yourself

```bash
git pull
git checkout checkpoint/7-settings-backup   # or main, once this is merged
npm run dev
```

1. Open the Settings tab and change your split. Tap "Save" and notice you land back in Settings.
2. Tap "Save a copy" and open the downloaded file in a text editor. It's your whole budget as readable text.
3. Tap "Start over", then "Delete everything". Then on the welcome screen, restore the file you just saved. Everything comes back.
4. In `src/lib/backup.ts`, change `closed.length < 2` to `< 1` to see the dashboard reminder after your first close.
