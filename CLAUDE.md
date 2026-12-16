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
npm run make-admin -- someone@example.com   # give an account the admin panel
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

- `app/(app)/` main pages: feed `/`, `/fridge`, `/help` (Kitchen help), `/help/[id]`, `/search`, `/activity` (notifications, also in the bell),
  `/saved` (Recipe box, `?shelf=cooked|<id>`), `/u/[username]`, `/r/[slug]` (recipe, with cook mode),
  `/settings`, `/profile/edit`, `/new`
- `app/(app)/messages` one-to-one chats, addressed by the other cook's username (`/messages/[username]`). Open chats poll
  `GET /api/v1/messages/[username]?since=` every 3s (12s once quiet); rules live in `lib/services/messages.ts`
- `app/admin` the admin panel (reports, cooks, content, settings, backups) and `app/api/admin/*`. Every page calls
  `requireAdmin()` and every route is an `adminRoute`; everyone else gets a 404. Rules in `lib/services/admin.ts`, site
  switches in `lib/services/settings.ts`. Hidden posts have `deletedAt` + `hiddenAt` (recipes: status `hidden`)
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
with "fits your kitchen" checks, cost per plate (₹), Tonight picker, "I made this" cook logs (each is a "Made it" note in the recipe's single "Notes from cooks" list:
a `comment` with `cookLogId`) with week stamps on
profiles, onboarding, account menu + separate Settings and Edit profile pages, dark mode, AI recipe writer
(speak or paste a recipe → editable draft, plus a chat helper), feed quick filters (Fits my kitchen, Under ₹50,
15 min, 30 min, Slow Sunday, Serves 1–2), Recipe box (Saved, Cooked, private user shelves), Kitchen help Q&A board
(answers, "Stuck on this too", "This helped", asker marks "This worked", linked from recipes, cook mode and the fridge).

## Design system: packets

Plain chrome, loud food. The page is quiet (white; dark is a deep plum) and each dish is a spice packet: its photo on top
of one flat colour taken from the dish itself, with the name and the minutes set huge. Social like a feed and a Q&A board,
but not a copy of either: "Tasted" is a spoon, questions have "Stuck on this too" (a raised hand) instead of votes, and
round plates show what people cooked lately. Nikhil rejected an earlier paper, wood and cloth look: no textures, tilts,
tape, stamps or handwriting.
- Colours are CSS variables in `app/globals.css`, defined once in `:root` and once in `:root.dark`: `counter` (page),
  `paper` (fields, menus), `wash`/`wash-2` (quiet fills), `ink`/`ink-2`/`ink-3`, `line`. Text meets WCAG AA in both.
- Jobs: `accent` + `accent-ink` is the main button and a picked filter (ink in light, haldi in dark). `accent-text` is links
  and an active Tasted. `basil` only means it worked or you have it. `beet` is errors and unread. `haldi` marks "made it".
- Dish colours live in `lib/covers.ts` (`dishColour(title, slug)`); use `packetStyle()` + `.packet` from
  `components/recipe/packet.tsx`. Never hard-code a hex in a component (the haldi Tonight strip is the one exception).
- Pieces to reuse: `Packet`, `BigMinutes`, `MiniRecipe`, `SpoonIcon`, `MadeItTag`, `Plates`, `WeekStamps`, `StuckButton`,
  `QuestionCard` (`card` in the feed, `row` on the board), `.chip`/`.chip-on`, `.card`, `Empty`.
- Type: Familjen Grotesk for everything; `.display` for headings, tight and big. Buttons via `buttonClass()`. Icons: Phosphor.
- The bell floats at the top right on desktop: give wide content at the top of a page `lg:mr-14`.
- `.dark` is set on `<html>` by the inline script in `app/layout.tsx` (Settings choice in `localStorage "crunchly.theme"`,
  else the device).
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
