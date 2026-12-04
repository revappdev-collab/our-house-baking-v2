# Our House Baking

Customer mobile marketplace (TanStack Start + React) for multi-vendor bakery ordering.

## Development

```sh
npm i
npm run dev
```

Open `http://localhost:5173/` — or `http://localhost:5173/preview.html` for the phone frame (served from `public/preview.html`).

Demo login: `emma@example.com` / `demo1234`

## Deploy to Vercel

This project is configured for [TanStack Start on Vercel](https://vercel.com/docs/frameworks/full-stack/tanstack-start) via Nitro (`vite.config.ts` → `nitro: { preset: "vercel" }`) and `vercel.json`.

```sh
npm i -g vercel
vercel
```

Or connect the Git repo in the Vercel dashboard — framework preset: **TanStack Start**.

Optional: set `VITE_BASE=/your-subpath/` only if you host under a path prefix (default is `/`).
