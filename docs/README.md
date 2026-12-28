# Building Sortwell: the learning guide

The app was called Tally until checkpoint 26. Older guides use that name.

These docs explain what was built at each checkpoint, why it was built that way, and how to explore it yourself. They're written for a designer learning to read and change code, not for an engineer.

## How to use this

1. Open the checkpoint's page below alongside its pull request on GitHub.
2. Read "What changed" first, then follow the "Try it yourself" steps.
3. The "Concepts" sections explain one new idea at a time. Each idea is only explained once, in the checkpoint where it first appears.

## Checkpoints

| # | Checkpoint | Guide | Status |
| --- | --- | --- | --- |
| 1 | Foundation | [01-foundation.md](build-log/01-foundation.md) | Merged |
| 2 | Setup screens | [02-setup.md](build-log/02-setup.md) | Merged |
| 3 | Monthly check-in | [03-check-in.md](build-log/03-check-in.md) | Merged |
| 4 | Review and close | [04-review-close.md](build-log/04-review-close.md) | Merged |
| 5 | Dashboard | [05-dashboard.md](build-log/05-dashboard.md) | Merged |
| 6 | History | [06-history.md](build-log/06-history.md) | Merged |
| 7 | Settings and backup | [07-settings-backup.md](build-log/07-settings-backup.md) | Merged |
| 8 | Polish | [08-polish.md](build-log/08-polish.md) | Merged |
| 9 | Plan and actual, in the data | [09-plan-data.md](build-log/09-plan-data.md) | Merged |
| 10 | Plan your month | [10-plan-screens.md](build-log/10-plan-screens.md) | Merged |
| 11 | Check and close the month | [11-month-end-check.md](build-log/11-month-end-check.md) | Merged |
| 12 | Plan vs actual everywhere | [12-plan-vs-actual.md](build-log/12-plan-vs-actual.md) | Merged |
| 13 | A simpler welcome | [13-welcome-flow.md](build-log/13-welcome-flow.md) | Merged |
| 14 | Help me choose | [14-help-me-choose.md](build-log/14-help-me-choose.md) | Merged |
| 15 | "Future you" becomes "Savings" | [15-savings-name.md](build-log/15-savings-name.md) | Merged |
| 16 | Spend logs, in the data | [16-spend-logs-data.md](build-log/16-spend-logs-data.md) | Merged |
| 17 | What's left, live | [17-live-buckets.md](build-log/17-live-buckets.md) | Merged |
| 18 | Inside a bucket | [18-inside-a-bucket.md](build-log/18-inside-a-bucket.md) | Merged |
| 19 | Going over | [19-going-over.md](build-log/19-going-over.md) | Merged |
| 20 | Close the month from your logs | [20-close-from-logs.md](build-log/20-close-from-logs.md) | Merged |
| 21 | Subscriptions in one place | [21-subscriptions-one-place.md](build-log/21-subscriptions-one-place.md) | Merged |
| 22 | Bills set aside from the start | [22-bills-prefilled.md](build-log/22-bills-prefilled.md) | Merged |
| 23 | Log a bill in one tap | [23-log-a-bill.md](build-log/23-log-a-bill.md) | Merged |
| 24 | Tabs on home, plan changes in Settings | [24-tabs-everywhere.md](build-log/24-tabs-everywhere.md) | Merged |
| 25 | Subscriptions are wants | [25-subscriptions-are-wants.md](build-log/25-subscriptions-are-wants.md) | Merged |
| 26 | Tally becomes Sortwell | [26-sortwell.md](build-log/26-sortwell.md) | Merged |
| 27 | A calmer welcome | [27-calmer-welcome.md](build-log/27-calmer-welcome.md) | Merged |
| 28 | How it works, in three slides | [28-how-it-works.md](build-log/28-how-it-works.md) | Merged |
| 29 | A daily pace | [29-daily-pace.md](build-log/29-daily-pace.md) | Merged |
| 30 | Reminders to save a copy | [30-save-a-copy-reminders.md](build-log/30-save-a-copy-reminders.md) | Merged |
| 31 | Closing a month, on one screen | [31-one-screen-close.md](build-log/31-one-screen-close.md) | Merged |
| 32 | A rough check-in | [32-rough-check-in.md](build-log/32-rough-check-in.md) | Merged |
| 33 | A recommended bucket for anything you type | [33-recommended-bucket.md](build-log/33-recommended-bucket.md) | Merged |
| 34 | More reminder choices, with a confirmation | [34-reminder-choices.md](build-log/34-reminder-choices.md) | Merged |
| 35 | A new welcome line, and an "o" that sits right | [35-welcome-line-and-o.md](build-log/35-welcome-line-and-o.md) | Merged |
| 37 | Dark mode | [37-dark-mode.md](build-log/37-dark-mode.md) | Merged |
| 38 | Add to home screen | [38-add-to-home-screen.md](build-log/38-add-to-home-screen.md) | Merged |
| 39 | One total per cover | [39-cover-totals.md](build-log/39-cover-totals.md) | In review |

## A map of the code

```
budgeting-app/
├── index.html              The one HTML page. React fills in everything inside <div id="root">.
├── vite.config.ts          Build settings: the site's address, Tailwind, and the home-screen app (PWA).
├── public/                 Files copied as-is: favicon and app icons.
├── src/
│   ├── main.tsx            Starts React and puts <App /> on the page.
│   ├── App.tsx             Decides which screen to show.
│   ├── index.css           Design tokens (colours, fonts, shadows). Start here for any restyle.
│   ├── components/         Reusable pieces, like the split bar and buttons.
│   ├── screens/            One file per screen from the wireframes.
│   ├── state/              How the app remembers your data while it runs.
│   └── lib/                Plain logic with no visuals: money, budget math, saving.
├── docs/                   You are here.
└── .github/workflows/      The robot that tests, builds and publishes the site.
```
