# FinDash

A personal budget and investment projection tool that runs entirely in your browser. No backend, no server, no accounts — your data stays on your device via `localStorage`.

**Live URL:** https://findash.tjklint.com

## What it does

- **Monthly budget:** Enter your income, vacation savings, and custom expense categories. See live totals, savings rate, and a cumulative savings chart across the year.
- **Investment projector:** Project your invested leftover contributions forward up to 40 years. Compare nominal value, today's-dollar value, and total contributions, with the "inflation gap" shaded between the two value lines.
- **Multiple pages:** Keep several budgets in one browser (e.g., yours, your partner's, a combined view). Each page is independent.
- **Share and combine:** Export any page as JSON, send it to someone, and import it on another device. Combine two JSON pages into a single merged budget.
- Everything recalculates instantly as you type or drag the slider.
- A reset button restores the current page to its defaults after confirming.

## Tech stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- State: [Zustand](https://github.com/pmndrs/zustand) with the `persist` middleware (storage key `findash-v1`, version `2`)
- Charts: [Recharts](https://recharts.org/)
- Styling: [Tailwind CSS](https://tailwindcss.com/)
- Fonts: Space Grotesk (display) and Inter (body) via [Fontsource](https://fontsource.org/)
- Tests: [Vitest](https://vitest.dev/) + [fast-check](https://github.com/dubzzz/fast-check) for property-based tests

## Development

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Build

```bash
npm run build
```

Produces a static site in `dist/` that can be deployed to any static host.

## Test

```bash
npm test
```

Runs the property-based projection-math tests and any other unit tests.

## Deployment

1. Build the project: `npm run build`
2. Upload the contents of `dist/` to your static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages, etc.).
3. Point your domain to the deployment. For `findash.tjklint.com`, create a CNAME record in your DNS provider pointing `findash.tjklint.com` to your host's target.
   - If you use GitHub Pages, the included `public/CNAME` file will be copied into `dist/` automatically during the build.

## Design

The UI is dark-leaning by default, with a light mode that activates automatically via `prefers-color-scheme`. The palette is built around a true neutral dark base (`#0F1117`) and a confident cool slate-blue accent (`#5B7FFF`) — not the typical near-black + neon-green fintech look, and not the warm-cream + terracotta palette common in AI tools.

## Disclaimer

Steady-average returns are an assumption; real markets fluctuate. This is an estimate, not financial advice.
