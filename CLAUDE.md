# CrunchLy — notes for Claude Code

CrunchLy is a recipe social app (web + Expo mobile) by Nikhil, shown as "Made by Blume Social".
Positioning: **learn to cook with help from other home cooks**. People cooking on their own
(students, bachelors) are one important audience, not the only one.

- Live: https://crunchly.app-crunchly.workers.dev (Cloudflare Workers, free tier, no custom domain yet)
- Repo: github.com/NikhilJairaj26/Crunchly. Work happens on branch **`rework`**. `main` is the old
  version and is untouched. Replacing `main` with `rework` needs a force-push: ask Nikhil first, never do it on your own.
- Pushing to `rework` triggers a Cloudflare build that also runs the database migrations.

## Stack

- Next.js 16 (App Router, Turbopack, React 19), TypeScript, Tailwind v4
- Drizzle ORM over postgres.js. Production DB is Neon Postgres. Locally `DATABASE_URL="pglite:./.data/crunchly"`
  (embedded Postgres, nothing to install).
- Better Auth for accounts. Email (Resend) is NOT set up (no domain), so `REQUIRE_EMAIL_VERIFICATION="false"`,
  email change is off, and account deletion is confirmed by password.
- Cloudflare via OpenNext (`@opennextjs/cloudflare`, `wrangler.jsonc`). `postgres` and `@electric-sql/pglite`
  must stay in `serverExternalPackages` in `next.config.ts`, or the Worker gets the wrong postgres build and TLS breaks.
- Workers AI binding `AI` (only exists on Cloudflare, so AI features don't work in local dev):
  - photo scan of the fridge: `@cf/meta/llama-3.2-11b-vision-instruct`
  - speech to text: `@cf/openai/whisper-large-v3-turbo`
  - recipe drafting: `@cf/meta/llama-3.3-70b-instruct-fp8-fast` with a JSON schema response
- Cloudinary photo uploads are not configured in production yet; the UI hides uploads when `env.cloudinary` is missing.
- Mobile: Expo SDK 58 in `mobile/`. Shared code is copied in by `mobile/scripts/sync-shared.mjs`
  (types, format, covers, parse-ingredient, brand, pantry, kitchen). Run it after changing those files in `lib/`.

## Commands

```
npm install
npm run db:migrate      # apply drizzle/ migrations (also backfills ingredient.item)
npm run db:seed         # demo cooks, recipes, fridges, Kitchen help questions, shelves
npm run dev             # or npm run dev:wasm where Windows blocks native SWC
npx tsc --noEmit && npx eslint .
npx vitest run          # tests/ — needs a Postgres DATABASE_URL or pglite
npx drizzle-kit generate   # after editing lib/db/schema.ts
cd mobile && node scripts/sync-shared.mjs && npx tsc --noEmit
```

Demo login (local, after seeding): `meera_cooks@demo.crunchly.app` / `crunchly-demo`.
The live DB has NOT been seeded.

Windows note: on Nikhil's home PC, Application Control blocks Next's native SWC binary, so `npm run dev` fails there.
`npm run dev:wasm` (webpack + the WebAssembly compiler, see `scripts/dev-wasm.mjs`) works. Cloudflare builds with Turbopack as usual.
Tests run on the embedded database with `TEST_DATABASE_URL="pglite:./.data/test" npx vitest run`.

## Layout

- `app/(app)/` main pages: feed `/`, `/fridge`, `/help` (Kitchen help), `/help/[id]`, `/search`, `/activity`,
  `/saved` (Recipe box, `?shelf=cooked|<id>`), `/u/[username]`, `/r/[slug]` (recipe, with cook mode),
  `/settings`, `/profile/edit`, `/new`
- `app/(focus)/welcome` onboarding (kitchen gear + diet)
- `app/api/` route handlers; they call `lib/services/*` and validate with `lib/validation.ts` (zod)
- `lib/services/`: recipes (feed + filters, tonight picker, leftovers), fridge, scan, ai-recipe, cook-log,
  collections (Recipe box shelves), help (questions/answers/helpful/solved), users, notifications
- `lib/pantry.ts` ingredient dictionary (`pantryKey`, staples, garnishes); `lib/kitchen.ts` gear + diets + `rupees`
- `lib/db/schema.ts` tables; migrations in `drizzle/`
- `components/`: `recipe/`, `editor/` (AI writer: ai-start, ai-helper, draft, use-recorder), `fridge/`, `help/`,
  `box/`, `profile/`, `shell/` (nav, account menu), `ui/`
- `scripts/seed.ts` + `scripts/seed-data.ts`

## Features (all on `rework`)

Fridge (typed + AI photo scan) with "what you can make", "Use the rest" leftover ideas, kitchen setup (gear and diet)
with "fits your kitchen" checks, cost per plate (₹), Tonight picker, "I made this" cook logs (each is a stamped note in the recipe's single "Notes from cooks" list:
a `comment` with `cookLogId`) with week stamps on
profiles, onboarding, account menu + separate Settings and Edit profile pages, dark mode, AI recipe writer
(speak or paste a recipe → editable draft, plus a chat helper), feed quick filters (Fits my kitchen, Under ₹50,
30 min or less, Serves 1–2), Recipe box (Saved, Cooked, private user shelves), Kitchen help Q&A board
(answers, "This helped", asker marks "This worked", linked from recipes, cook mode and the fridge).

## Design system: the counter, the cloth and the lamp

Hand-made paper lying on a kitchen counter, not a generic SaaS UI. Keep new screens in this language.
- Light is a worn wooden board by a window; dark is the same kitchen at night under one warm lamp. Never near-black, never
  pure white. Text meets WCAG AA in both.
- Colours are CSS variables in `app/globals.css`, defined once in `:root` and once in `:root.dark`: `--counter`, `--wash`,
  `--paper`, `--card-stock`, `--paper-edge`, `--paper-light`, `--paper-shadow`, plus ink/line tokens.
- Colour has jobs. Turmeric (`accent`, `accent-ink` on it, `accent-text` for links and numbers) is for doing things. Curry leaf
  (`basil`) only means good: you have it, it worked. Chilli (`stamp`, `beet`) is ink: stamps, badges, errors. `chosen` is a
  picked filter. Never hard-code a hex in a component.
- `.cloth` (+ `.cloth-fringe`) is the red-checked gamcha: the one memorable element. At most one per page.
- `.dark` is always set on `<html>` by the inline script in `app/layout.tsx` (Settings choice in `localStorage
  "crunchly.theme"`, else the device). Photos dim slightly in dark.
- Utility classes: `.post` (tilted paper card), `.perforated`, `.marker` (highlighter), `.paper-label`, `.tape`,
  `.ruled` (lined index card), `.ticket`, `.fridge-door`, `.magnet[data-cat]`, `.pinned` (pushpin, `--pin`).
- Fonts: Bricolage Grotesque for headings (`.display`), Kalam for handwritten bits (`.font-hand`).
- Buttons `rounded-[10px]`; use `buttonClass()` from the UI kit. Icons: Phosphor.
- Copy: plain, warm, sentence case, from the cook's point of view. No emojis, no all-caps eyebrow labels.

## Rules

- Never type or commit secrets (DB URL, auth secret, API keys). `.env` is git-ignored; Nikhil pastes secrets himself.
- Ask before adding paid services, new accounts, or plugins.
- Run typecheck, lint and tests before pushing. Add a test in `tests/` for new services.
- After schema changes: `npx drizzle-kit generate`, commit the migration; the deploy applies it.

## What's next

1. Admin panel: dashboard (users, posts, activity), moderation queue for reports (recipes, comments, users,
   questions, answers), user management (ban/unban), content management, site settings, backups/export.
2. Mobile app parity with everything above, in the same paper design.
3. Design pass on search, login/sign-up and cook mode.
4. Optional for Nikhil: seed the live DB; add Cloudinary keys as Worker secrets so photo uploads work.
