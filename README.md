# Canteen Club

Mobile-first college canteen ordering app: students browse the menu, place a demo order and get a pickup code; staff run a live queue and verify codes at handoff.

Built with React, Vite, Tailwind and Supabase. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Setup

```bash
pnpm install
cp .env.example .env.local   # fill in your Supabase URL and publishable key
pnpm dev
```

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (client-side) key |

Without these variables the app still runs, keeping orders in the browser's localStorage.

## Database

`supabase/migrations/` holds the `orders` table schema and row-level security policies. Orders sync between devices via Supabase Realtime, so the staff queue updates as students order.

There is no sign-in yet: anyone with the site can read orders and change their status. Add Supabase Auth before using this with real students.

## Scripts

- `pnpm dev`: local dev server on port 3000
- `pnpm build`: production build to `dist/`
- `pnpm check`: TypeScript check
