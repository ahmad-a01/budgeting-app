# Checkpoint 38: Add to home screen

Pull request: [#38](https://github.com/ahmad-a01/budgeting-app/pull/38)

Sortwell now offers to go on your home screen, so it opens like an app: full screen, one tap away. It shows up in two places:

- **Welcome screen:** a quiet line at the bottom, *"Keep it one tap away. Add to home screen"*, under everything else so Get started stays the main thing.
- **Settings:** an **Add to home screen** row, there for anyone who skipped it.

Both open the same sheet. It opens on the steps for the phone you're on (iPhone or Android), with a switch at the top in case it guessed wrong. Once Sortwell is opened from the home screen icon, both disappear. Mockup: https://claude.ai/artifact/Eg2u8BH3R6jgTtxt8tBDLZ

## What changed

| File | What it does |
| --- | --- |
| `src/lib/install.ts` | New. Works out iPhone or Android, whether Sortwell is already installed, and catches Chrome's install offer so Android gets a real one-tap button. |
| `src/components/InstallSheet.tsx` | New. The sheet: an iPhone/Android switch, numbered steps with small pictures of the buttons to look for, and the one-tap Install button on Android when Chrome allows it. |
| `src/screens/Welcome.tsx` | The quiet line at the bottom. |
| `src/screens/Settings.tsx` | The Add to home screen row, above Appearance. |
| `src/main.tsx` | Loads `install.ts` first, so Chrome's offer isn't missed. |

## Decisions and reasoning

### Why the welcome screen

On iPhone, the home screen app keeps its own storage, separate from Safari. Someone who sets up in Safari and then adds the icon opens an empty app. Offering it on the welcome screen, before anything is typed, avoids that. If they've already set up, the iPhone steps say how to bring their numbers across instead: save a copy, open the new icon, restore it.

### No card on Home

The mockup had an optional one-time card on Home. It was left out to keep Home about the money, and because on iPhone it would arrive after data exists. It can be added later if people miss the other two spots.

### iPhone steps for Safari as it is now

In iOS 26, Share moved behind the **...** button next to the address bar, and there's a new **Open as Web App** switch, which should stay on. On iPhone Chrome, Share sits in the address bar, so step 1 changes to match.

## Concepts

### Progressive web app (PWA)

Sortwell has been installable since checkpoint 1: `vite.config.ts` writes a *manifest* (name, icons, colours) and a *service worker* (which keeps a copy of the app for offline use). This checkpoint just helps people find it.

### `beforeinstallprompt`

Chrome on Android fires this event when a site can be installed. Calling `preventDefault()` stops Chrome's own banner, and keeping the event lets Sortwell call `prompt()` later, when the person taps Install. Safari has no such event, which is why iPhone gets steps instead of a button.

### `useSyncExternalStore`

The install offer can arrive at any time, from outside React. `useSyncExternalStore` is React's way of reading a value that lives elsewhere and re-drawing when it changes, so the Install button appears the moment Chrome is ready.

## Try it yourself

1. On your iPhone, open the site in Safari: the line is at the bottom of the welcome screen. Tap it and follow the steps.
2. Open the new icon: the line and the Settings row are gone.
3. On Android in Chrome, open Settings and tap Add to home screen: **Install Sortwell** does it in one tap.
