<p align="center">
  <img src="app/icon.svg" width="64" alt="CrunchLy logo" />
</p>

<h1 align="center">CrunchLy</h1>

<p align="center">
  A recipe-sharing social app for home cooks: web and Android/iOS.<br/>
  Follow cooks, save what you want to make, and cook along one step at a time.
</p>

<p align="center">
  <a href="https://github.com/NikhilJairaj26/crunchly/actions/workflows/ci.yml"><img src="https://github.com/NikhilJairaj26/crunchly/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/license-MIT-2e6a3f" alt="MIT license" />
</p>

<p align="center">
  <b>Live demo:</b> <i>add your Vercel URL</i> &nbsp;|&nbsp; <b>Android app:</b> <i>add the APK link from Releases</i>
</p>

![The CrunchLy feed](docs/feed.png)

## What it does

- **Structured recipes.** Ingredients with amounts and units, ordered steps with optional photos and timers, prep and cook times, servings, effort, cuisine and tags.
- **Servings scaler and checklist.** Change the servings and every amount rescales, shown as kitchen fractions (1½, ⅓). Tick ingredients off as you go.
- **Cook mode.** One step at a time in large type, with built-in timers, swipe or arrow-key navigation, and the screen kept awake.
- **Fast recipe editor.** Type or paste `1 1/2 cups flour, sifted` and it splits into amount, unit, name and note. Drag to reorder ingredients and steps. Drafts autosave locally.
- **Social.** Explore and Following feeds, likes, saves, threaded comments, follows, notifications, search across titles, tags and ingredients.
- **Safety.** Block and report users, recipes and comments. Blocking hides both people from each other everywhere.
- **A kitchen-drawer identity.** Recipes are index cards with ruled stock and taped cuisine labels, liking a dish stamps it "Tasted", comments are handwritten notes, and activity arrives as order tickets. A recipe with no photo still gets a cover: its title set big on a colour from a produce palette.
- **Mobile app.** Native tabs, pull to refresh, infinite scroll, haptics, camera upload, cook mode, and cached recipes that open without signal.

| Recipe page | Cook mode | Phone browser |
|---|---|---|
| ![Recipe page](docs/recipe.png) | ![Cook mode](docs/cook.png) | ![Feed on a phone](docs/mobile-web.png) |

![Activity as kitchen order tickets](docs/activity.png)

## How it's built

```mermaid
flowchart LR
  Web["Next.js 16 web app<br/>Server Components"] --> Services
  Mobile["Expo app<br/>React Native"] -->|"/api/v1 + session cookie"| API
  API["Route handlers<br/>zod validation, rate limits"] --> Services
  Services["Service layer<br/>auth checks, pagination"] --> DB[("Postgres<br/>Drizzle ORM")]
  Auth["Better Auth"] --> DB
  Web --> Auth
  Mobile --> Auth
  Web -. signed upload .-> Cloudinary
  Mobile -. signed upload .-> Cloudinary
```

| | |
|---|---|
| Web | Next.js 16 (App Router, Cache Components, Partial Prerendering), React 19, Tailwind CSS 4 |
| Mobile | Expo SDK 58, Expo Router with native tabs, TanStack Query with offline persistence |
| Data | PostgreSQL (Neon in production, embedded PGlite for local dev), Drizzle ORM and migrations |
| Auth | Better Auth: email and password with verification, Google, Expo secure storage |
| Media | Cloudinary signed direct uploads |
| Email | Resend (logs to the console when no key is set) |
| Quality | Vitest unit and integration tests against a real Postgres, GitHub Actions CI |

The web app reads data in Server Components through the same service layer the API uses, so both clients share one set of rules. The mobile app talks to `/api/v1` and stores its session in the device keychain.

## Security

- Email verification required before login. Reset and verification tokens are stored hashed and expire (30 minutes for resets).
- Resetting or changing a password logs out every other session.
- Login, signup and reset requests are rate limited in Postgres, so limits hold across serverless instances. Likes, comments, uploads and reports have per-user limits too.
- Every input is validated with zod. Profile links accept `http(s)` only, which blocks `javascript:` links.
- Images must come from the uploader's own Cloudinary folder; the server rejects any other URL.
- Ownership is checked on every edit and delete. Drafts are visible only to their author.
- Login redirects only go to pages on this site (no open redirects).
- API errors never expose internals. Security headers are set on every response (frame denial, no sniffing, HSTS, strict referrer).

## Run it locally

Requires Node 22+. Nothing else: by default the app uses an embedded Postgres ([PGlite](https://pglite.dev)) stored in `.data/`. To use a real server instead, set `DATABASE_URL` to a `postgres://` URL (Neon, Docker or a local install).

```bash
git clone https://github.com/NikhilJairaj26/crunchly.git
cd crunchly
npm install
cp .env.example .env          # then fill in BETTER_AUTH_SECRET (openssl rand -base64 32)
                              # stop `npm run dev` before migrating or seeding the embedded DB
npm run db:migrate
npm run db:seed               # 7 demo cooks and 15 recipes
npm run dev
```

Open http://localhost:3000. Log in as `meera_cooks@demo.crunchly.app` with password `crunchly-demo`. Until Resend is configured, verification and reset links are printed in the terminal.

```bash
npm test          # unit + integration tests (needs a crunchly_test database)
npm run lint
npm run typecheck
```

### Mobile app

```bash
cd mobile
npm install
cp .env.example .env          # point EXPO_PUBLIC_API_URL at the web app
npx expo start
```

The app uses native modules, so run it in a development build (`npx expo run:android`) rather than Expo Go.

To build a shareable Android APK:

```bash
npx eas-cli@latest build --platform android --profile preview
```

## Deploy

1. Create a Postgres database on [Neon](https://neon.tech) and run `npm run db:migrate` against it.
2. Import the repo on [Vercel](https://vercel.com) and add the variables from `.env.example`.
3. Add Cloudinary keys for uploads, a Resend key for email, and optionally Google OAuth credentials (redirect URI: `https://<your-domain>/api/auth/callback/google`).
4. Update `EXPO_PUBLIC_API_URL` in `mobile/eas.json` to your domain and build the app.

## Project structure

```
app/            Next.js routes: (app) main pages, (auth) sign-in pages, (focus) cook mode, api/
components/     UI for the web app
lib/            db schema, auth, services, validation, shared helpers
drizzle/        SQL migrations
scripts/        seed data
tests/          Vitest suites
mobile/         Expo app (src/app routes, src/components, src/shared synced from lib/)
```

## Credits

Designed and built by [Nikhil Jairaj](https://github.com/NikhilJairaj26).<br/>
Made by [Blume Social](https://blumesocial.in).

Typefaces: Bricolage Grotesque and Kalam by Indian Type Foundry (both SIL Open Font License). Icons: Phosphor.

MIT licensed.
