# Checkpoint 1: Foundation

Pull request: [#1](https://github.com/ahmad-a01/budgeting-app/pull/1)

The foundation has no real features yet. It sets up the tools, turns the moodboard into code, and builds the "engine" (money math and saving) that every later screen uses.

## What changed

| File | What it does |
| --- | --- |
| `package.json` | The project's shopping list: the tools and libraries it needs, and shortcut commands like `npm test`. |
| `vite.config.ts` | Settings for Vite, the tool that turns our code into a website. |
| `src/index.css` | Design tokens from the moodboard. |
| `src/lib/money.ts` | Reads typed amounts and formats dollars. |
| `src/lib/budget.ts` | The budget rules: buckets, card wants, leftover. |
| `src/lib/storage.ts` | Saves and loads your data in the browser. |
| `src/lib/budget.test.ts` | Automatic checks that the math is right. |
| `src/components/SplitBar.tsx` | The signature split bar. |
| `src/App.tsx` | The welcome screen. |
| `.github/workflows/deploy.yml` | Publishes the site whenever `main` changes. |

## Concepts

### The tools, in one line each

- **React** builds the screen out of components: small reusable pieces, like Figma components. `SplitBar` is one.
- **TypeScript** is JavaScript with labels on every value ("this is a number of cents", "this is a month"). The editor catches mistakes before they reach the browser.
- **Vite** runs a local preview while you work (`npm run dev`) and packages the finished site (`npm run build`).
- **Tailwind CSS** styles elements with short class names right in the markup, such as `bg-paper text-ink rounded-xl`.

### Design tokens: the moodboard as code

Open `src/index.css`. Inside `@theme { … }` each line is a token, for example:

```css
--color-needs: #C2643C;   /* clay */
```

Tailwind turns every token into class names automatically: `--color-needs` gives you `bg-needs`, `text-needs` and `border-needs`. This is the same idea as Figma variables. Change the hex here and every screen that uses `needs` updates.

### Components and props

`src/components/SplitBar.tsx` is a component. It takes **props** (like a Figma component's properties), here a `split` with three percentages and an optional `height`:

```tsx
<SplitBar split={{ needs: 60, future: 30, wants: 10 }} height={14} />
```

### Why money is stored in cents

Computers store decimals in a way that can't represent some numbers exactly. In JavaScript, `0.1 + 0.2` gives `0.30000000000000004`. If Tally added dollars, totals could drift by a cent. So every amount is a whole number of cents: $11.99 is stored as `1199`. It's only turned back into dollars at the last moment, for display (`formatCents` in `money.ts`).

### The budget rules in code

`summarize()` in `src/lib/budget.ts` is the heart of Tally. In plain words:

1. **Needs** = all bills and subscriptions + the credit card, minus the part of the card that was wants.
2. **Future you** = savings + investments.
3. **Leftover** = income − needs − future you − card wants. It can go negative, which means the month ran short.
4. Any positive leftover is added to wants or to future you, depending on the person's choice.
5. Each bucket's percentage is its share of that month's income.

### Saving without an account

There's no server. Tally saves everything in the browser's **localStorage**, a small private storage area each website gets on your device. It's saved as one block of text in JSON format (readable text that looks like `{"income": 425000}`).

That block carries a **version number**. When we change what's saved in a later checkpoint, we bump the number and write a **migration**: a small function that upgrades old saved data to the new shape. Without that, a change could break everyone's history. See `MIGRATIONS` in `src/lib/storage.ts`.

Because the data only lives in one browser, `exportBackup` and `importBackup` let people save it as a file and bring it back.

### Tests

`src/lib/budget.test.ts` uses the November example from the wireframes and checks the answers automatically:

```ts
expect(s.percent).toEqual({ needs: 51, future: 31, wants: 18 })
```

If someone later changes the math by mistake, `npm test` fails and says which line.

### The home-screen app (PWA)

A **Progressive Web App** is a website that can be added to the phone's home screen and work offline. The `VitePWA` section of `vite.config.ts` describes the app's name, colours and icons. It also creates a **service worker**, a background script that keeps a copy of the site on the phone so it opens without internet.

### Automatic publishing

`.github/workflows/deploy.yml` is a GitHub Action: a recipe GitHub runs on its own computers. Every time `main` changes it installs the tools, runs the tests, builds the site, and publishes it to https://ahmad-a01.github.io/budgeting-app/. If a test fails, nothing is published, so a broken change can't reach the live site.

## Try it yourself

You need [Node.js](https://nodejs.org) (the LTS version) installed once.

```bash
git clone https://github.com/ahmad-a01/budgeting-app.git
cd budgeting-app
npm install      # download the tools, once
npm run dev      # open the local address it prints, e.g. http://localhost:5173/budgeting-app/
```

Then try:

1. **Change a token.** In `src/index.css`, change `--color-needs` to another colour and save. The split bar in your browser updates instantly.
2. **Break a test on purpose.** In `src/lib/budget.test.ts`, change `needs: 51` to `needs: 50`, run `npm test`, and read the failure. Change it back.
3. **Peek at saved data.** Once checkpoint 2 is in, open the browser's developer tools, go to Application (Chrome) or Storage (Safari), then Local Storage, and look at the `tally` entry.
