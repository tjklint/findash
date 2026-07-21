# FinDash

A personal budget and investment projection tool that runs entirely in your browser. No backend, no accounts, no data leaves your machine — everything is stored locally with `localStorage`.

Built with **Vite + React + TypeScript**, **Zustand**, **Recharts**, and **Tailwind CSS**.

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

## Deployment

The static build in `dist/` can be uploaded to Cloudflare Pages, Netlify, Vercel, GitHub Pages, or any static host. Point `findash.tjklint.com` to the deployed site via a CNAME record.

---

Steady-average returns are an assumption; real markets fluctuate. This is an estimate, not financial advice.
