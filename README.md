<p align="center">
  <img src="app/icon.svg" width="64" alt="CrunchLy logo" />
</p>

<h1 align="center">CrunchLy</h1>

<p align="center">
  Learn to cook with help from other home cooks.<br/>
  A recipe social app for the web and Android.
</p>

<p align="center">
  <a href="https://github.com/NikhilJairaj26/Crunchly/actions/workflows/ci.yml"><img src="https://github.com/NikhilJairaj26/Crunchly/actions/workflows/ci.yml/badge.svg?branch=rework" alt="CI status" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/license-MIT-2e6a3f" alt="MIT license" />
</p>

<p align="center">
  <a href="https://crunchly.app-crunchly.workers.dev"><b>Open CrunchLy</b></a> &nbsp;|&nbsp; <a href="#get-the-android-app"><b>Get the Android app</b></a>
</p>

![The CrunchLy feed](docs/feed.png)

## What it does

**Find something to cook**

- A feed of recipes from everyone, or only the cooks you follow. Filter by time, cost per plate, servings, dish, and whether it fits your kitchen.
- Fridge: type in what you have, or scan a photo, and see what you can make and what you're missing.
- Tonight: answer three questions and get three ideas.
- Your kitchen: say which gear you own and what you eat, and recipes that need an oven you don't have stay out of the way.

**Cook it**

- Recipes with a servings scaler, ingredients to tick off, the gear you need, and the cost per plate.
- Cook mode shows one step at a time in large type, with timers, and keeps the screen awake.
- "Use the rest" suggests dishes for the half packet you have left.

**Get help and give it**

- Kitchen help is a board for questions. Others can say they're stuck on it too, answer, or mark an answer as helpful, and whoever asked marks what worked.
- "I made this" leaves a note on the recipe about how it went, with a photo if you like.
- Messages between cooks, with requests kept apart from people you know. Send a recipe, a question or a note to anyone.

**Share your own**

- Say a recipe out loud or paste it from your notes, and it's written up for you to check and edit. A helper can change it while you chat.
- Or type it yourself: `1 1/2 cups flour, sifted` is split into amount, unit, name and note.
- A Recipe box for what you saved and cooked, with your own private shelves.
- A profile with your recipes, the week you cooked, and the questions you helped with.

**Look after it**

- Block and report people, recipes, notes, questions, answers and chats.
- An admin panel for reports, accounts, content, site settings and backups.

Light and dark, on every screen.

| Recipe | Fridge | Kitchen help |
|---|---|---|
| ![A recipe](docs/recipe.png) | ![The fridge](docs/fridge.png) | ![Kitchen help](docs/help.png) |

## Get the Android app

| Feed | Recipe | Cook mode |
|---|---|---|
| <img src="docs/app-feed.png" width="240" alt="The feed in the app" /> | <img src="docs/app-recipe.png" width="240" alt="A recipe in the app" /> | <img src="docs/app-cook.png" width="240" alt="Cook mode in the app" /> |

**[Download crunchly.apk](https://github.com/NikhilJairaj26/Crunchly/releases/latest/download/crunchly.apk)** (Android 7 or newer)

The link works once the first version is on the [Releases page](https://github.com/NikhilJairaj26/Crunchly/releases).

How to install it:

1. Open the link on your phone and let the download finish.
2. Open `crunchly.apk` from the notification or your Files app.
3. Android asks whether your browser may install apps. Tap Settings, allow it, and go back.
4. Tap Install. If Play Protect says it doesn't know the developer, that's because the app isn't from the Play Store. Choose to install anyway.

Small updates arrive by themselves. For bigger ones the app shows you a download button.

There is no iPhone app yet. The code runs on iOS, but releasing it needs a paid Apple developer account. Until then the website works well on an iPhone.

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
| Web | Next.js 16 (App Router), React 19, Tailwind CSS 4, on Cloudflare Workers through OpenNext |
| App | Expo SDK 58, Expo Router, TanStack Query with an offline cache, EAS builds and updates |
| Data | PostgreSQL (Neon in production, embedded PGlite on your PC), Drizzle ORM |
| Accounts | Better Auth |
| AI | Cloudflare Workers AI for the photo scan, speech to text and recipe writing |
| Photos | Cloudinary, with signed uploads straight from the browser or phone |
| Checks | Vitest against a real Postgres, plus walk-throughs of the site and the Android app on GitHub Actions |

The website reads data through the same services the API uses, so the site and the app follow one set of rules. The app talks to `/api/v1` and keeps its session in the phone's secure storage.

## Security

- Every input is checked with zod. Links accept `http(s)` only, and images must come from the uploader's own folder.
- Ownership is checked on every edit and delete. Drafts and shelves are private to their owner.
- Logins, sign-ups, posts, messages and AI features are rate limited in Postgres, so the limits hold across servers.
- Changing or resetting a password logs out every other session. Deleting an account needs the password.
- The admin panel answers 404 to everyone who isn't an admin, and records what admins do.
- Errors never show internals, and login only redirects to pages on this site.

## Run it on your PC

You need Node 22 or newer. There is no database to install: by default an embedded Postgres keeps its data in `.data/`.

```bash
git clone https://github.com/NikhilJairaj26/Crunchly.git
cd Crunchly
npm install
cp .env.example .env          # then fill in BETTER_AUTH_SECRET (openssl rand -base64 32)
npm run db:migrate
npm run db:seed               # demo cooks, recipes, questions and chats. Never run it on the live database
npm run dev
```

Open http://localhost:3000 and log in as `meera_cooks@demo.crunchly.app` with the password `crunchly-demo`.

Stop `npm run dev` before migrating or seeding the embedded database. If Windows blocks Next's compiler, use `npm run dev:wasm`. The AI features only work on Cloudflare.

```bash
npm run make-admin -- someone@example.com   # opens the admin panel to that account
npm test
npm run lint
npm run typecheck
```

For the phone app, and how to release it, see [mobile/README.md](mobile/README.md).

## Project structure

```
app/            pages and API routes: (app) main pages, (auth) login, (focus) onboarding and cook mode, admin/, api/
components/     interface for the website
lib/            database schema, accounts, services, validation, shared helpers
drizzle/        database migrations, applied on each deploy
scripts/        demo data, admin access, the site walk-through
tests/          Vitest tests
mobile/         the Expo app (screens in src/app, src/shared is copied from lib/)
```

## Credits

Designed and built by [Nikhil Jairaj](https://github.com/NikhilJairaj26).<br/>
Made by [Blume Social](https://blumesocial.in).

Typeface: Familjen Grotesk (SIL Open Font License). Icons: Phosphor.

MIT licensed.
