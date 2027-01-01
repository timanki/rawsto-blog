# Rawsto Blog

Multilingual blog and CMS for [Rawsto](https://rawsto.co).

## Stack

- Astro (SSR) + TypeScript
- Cloudflare Workers with Static Assets
- Cloudflare D1 (SQLite) + Drizzle ORM
- Cloudflare R2 for media storage
- Built-in admin CMS (`/admin`) with TipTap editor, revisions, media library and taxonomy
- 5 locales: English, Spanish, Hindi, Simplified Chinese, Indonesian
- Optional AI translation (OpenRouter)
- Sharp for generated covers and logo/OG assets

## Requirements

- Node.js >= 22.12
- npm
- Cloudflare account (for deployment)

## Local setup

```sh
npm install
cp .dev.vars.example .dev.vars      # set admin credentials (+ optional OpenRouter key)
npm run db:migrate:local
npm run db:seed:local
node scripts/import-content.mjs --local   # optional: import the post library
npm run dev                               # http://localhost:4321
```

Admin login: `http://localhost:4321/admin/login` using the credentials in `.dev.vars`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local dev server |
| `npm run check` | Astro/TypeScript diagnostics |
| `npm run build` | Build Worker and static assets |
| `npm run verify` | Verify build output |
| `npm run deploy` | Deploy the built Worker |
| `npm run db:migrate:local` / `db:seed:local` | Prepare the local database |
| `npm run generate:assets` | Regenerate logo and OG assets |

## Deployment

Add Cloudflare credentials to `.env` (or CI secrets), configure the D1 and R2 resources in
`wrangler.jsonc`, run the remote migrations/seed, then build and deploy. Pushes to `main` deploy
automatically through GitHub Actions.

## Content

Posts and taxonomy live in `content/`; see `content/README.md` for the authoring workflow.
