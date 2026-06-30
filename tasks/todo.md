# CrunchLy — Master Project Document (v10)

**Last Updated: 30 June 2026**

---

## 🌍 What Is CrunchLy

A recipe-sharing social platform. Instagram meets TikTok, food-only.

**Core differentiator:** AI recipe generation. Every other platform is just a recipe website. CrunchLy uses AI to generate structured recipes from photos, logs every generation to build a training dataset, and eventually replaces Claude with its own fine-tuned model.

**Long-term flywheel:** Build audience → passively collect AI training data → fine-tune CrunchLy's own vision-language model → replace third-party AI → creator economy.

---

## 🏗️ Tech Stack

| Layer | Technology | Status |
|---|---|---|
| Framework | Next.js (App Router) | ✅ Live |
| Language | TypeScript | ✅ Live |
| Styling | Tailwind CSS v4 | ✅ Live |
| UI Components | shadcn/ui | ✅ Installed |
| Notifications (toasts) | Sonner | ✅ Installed |
| Notifications (bell/printer) | Custom kitchen components (`KitchenBell`, `KitchenPrinter`, `KitchenReceipt`) | 🟡 In progress |
| Icons | Lucide React, @phosphor-icons/react (`BellRingingIcon`) | ✅ Installed |
| Animation | Framer Motion | Phase 16 (also used now for bell/printer micro-animations) |
| ORM | Prisma | ✅ Live |
| Database | PostgreSQL via Neon | ✅ Live |
| Auth | NextAuth v4 — Credentials + Google OAuth, JWT, Prisma adapter | ✅ Live |
| Images | Cloudinary | ✅ Live |
| Email | Resend | ✅ Live |
| Validation | Zod | Phase 14 — one shared `lib/validations.ts` |
| Analytics | PostHog + Vercel Analytics | Phase 15 |
| Future mobile | Expo + React Native | Phase 22 |
| AI | Claude Sonnet 4 | Phase 5 |
| AI training | PyTorch, Hugging Face, LoRA, RunPod, W&B | Phase 18 |

---

## 🗄️ Database Schema — Current

```prisma
model User {
  id                String    @id @default(cuid())
  email             String    @unique
  username          String    @unique
  password          String?
  displayName       String?
  avatarUrl         String?
  bio               String?
  location          String?
  website           String?
  instagramUrl      String?
  youtubeUrl        String?
  tiktokUrl         String?
  emailVerified     Boolean   @default(false)
  verifyToken       String?   @unique
  verifyTokenExpiry DateTime?
  resetToken        String?   @unique
  resetTokenExpiry  DateTime?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  recipes           RecipePost[]
  comments          Comment[]
  likes             RecipeLike[]
  savedRecipes      SavedRecipe[]
  followers         Follow[]  @relation("following")
  following         Follow[]  @relation("follower")
}

model RecipePost {
  id          Int      @id @default(autoincrement())
  title       String
  slug        String   @unique  // ⚠️ FIX Phase 14: append nanoid — e.g. chicken-curry-u42
  description String?
  imageUrl    String?
  userId      String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  user        User          @relation(fields: [userId], references: [id])
  comments    Comment[]
  likes       RecipeLike[]
  savedBy     SavedRecipe[]
}

// Comment, RecipeLike, SavedRecipe, Follow — all implemented
```

### Planned Models — Do Not Add Until Phase Says So

| Model | Phase | Notes |
|---|---|---|
| `NotificationPreference` | 14 | Build BEFORE wiring Resend. emailLikes off by default |
| `Notification` | 14 | Backs the in-progress KitchenBell/Printer/Receipt UI |
| `RecipeSheet` | 5 | Structured AI-generated recipe data |
| `AiTrainingLog` | 5 | Passive forever, target 15k–20k rows before fine-tuning |
| `ModelVersion` | 18 | |
| `MealPlan` | 21 | |

### Planned RecipePost Fields — Do Not Add Until Phase Says So

`isVerifiedRecipe`, `cuisineTag`, `mealType`, `cookTimeMinutes`, `cookCount`, `viewCount` — Phase 5
`mediaUrls String[]`, `mediaType`, `videoUrl` — Phase 16/19
`recipe RecipeSheet?` — Phase 5

---

## 🛣️ API Routes — Current

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email          ← handles both account verify + email-change verify
POST   /api/auth/[...nextauth]

POST   /api/recipes
PATCH  /api/recipes/[id]
DELETE /api/recipes/[id]
POST   /api/recipes/[id]/comments
POST   /api/recipes/[id]/like
POST   /api/recipes/[id]/save

PATCH  /api/profile
POST   /api/profile/change-password
POST   /api/profile/delete
POST   /api/profile/change-email       ✅ complete — validates, generates token, sends Resend email

POST   /api/users/[username]/follow
POST   /api/upload
```

> No `/api/notifications` route yet — current bell/printer/receipt work is frontend-only (UI shell), backed by mock/placeholder data until the `Notification` model lands in Phase 14.

---

## 📄 Pages & Routes — Current

```
/                              Landing
/dashboard                     Feed
/login
/register
/verify-email                  ← handles account verify + email-change verify + expired/invalid states
/forgot-password
/reset-password

/recipes/create
/recipes/[slug]
/recipes/[slug]/edit

/profile/[username]            ← public profile
/profile/edit
/profile/delete

/users/[username]/followers
/users/[username]/following

/saved
/search
```

---

## 🧩 Component Inventory

### Layout
| Component | File | Reused In | Status |
|---|---|---|---|
| `Navbar` | `components/Navbar.tsx` | All pages | ✅ Done — needs mobile nav upgrade in Phase 16 |

### Notifications (NEW — Kitchen Theme)
| Component | File | Reused In | Status |
|---|---|---|---|
| `NotificationBell` | `components/NotificationBell.tsx` | Navbar | 🟡 Legacy wrapper — being replaced by `KitchenBell`/`KitchenPrinter` |
| `KitchenBell` | `components/KitchenBell.tsx` | Navbar | ✅ Rebuilt — ringing animation, ding position, swing + ripple effects fixed |
| `KitchenPrinter` | `components/KitchenPrinter.tsx` | Navbar | 🟡 In progress — LED status (green = unread, yellow = none) fixed via z-index/positioning; receipt animation needs further polish |
| `KitchenReceipt` | `components/KitchenReceipt.tsx` | `KitchenPrinter` dropdown | ✅ Refactored — fixed nested-`<Link>` hydration error by converting outer wrapper to `<div>`, with username and recipe as separately clickable links |

### Recipe
| Component | File | Reused In | Status |
|---|---|---|---|
| `RecipeCard` | `components/RecipeCard.tsx` | `/dashboard`, `/saved`, `/search`, `/profile/[username]` | ✅ Done |
| `RecipeForm` | `components/RecipeForm.tsx` | `/recipes/create`, `/recipes/[slug]/edit` | ✅ Done |
| `CommentForm` | `components/CommentForm.tsx` | `/recipes/[slug]` | ✅ Done |
| `LikeButton` | `components/LikeButton.tsx` | `/recipes/[slug]`, `RecipeCard` | ✅ Done |
| `SaveButton` | `components/SaveButton.tsx` | `/recipes/[slug]`, `RecipeCard` | ✅ Done |
| `DeleteRecipeButton` | `components/DeleteRecipeButton.tsx` | `/recipes/[slug]/edit` | ✅ Done |

### Social
| Component | File | Reused In | Status |
|---|---|---|---|
| `FollowButton` | `components/FollowButton.tsx` | `/profile/[username]` | ✅ Done |

### Profile
| Component | File | Reused In | Status |
|---|---|---|---|
| `ProfileHeader` | `components/profile/ProfileHeader.tsx` | `/profile/[username]` | ✅ Done |
| `ProfileSocialLinks` | `components/profile/ProfileSocialLinks.tsx` | `/profile/[username]` | ✅ Done |
| `ProfileRecipeGrid` | `components/profile/ProfileRecipeGrid.tsx` | `/profile/[username]` | ✅ Done |
| `ProfileRecipeSection` | `components/profile/ProfileRecipeSection.tsx` | `/profile/[username]` | ✅ Done |
| `ProfileTabs` | `components/profile/ProfileTabs.tsx` | `/profile/edit` | ✅ Done |
| `ProfileForm` | `components/profile/ProfileForm.tsx` | `/profile/edit` | ✅ Done |
| `GeneralSettingsTab` | `components/profile/GeneralSettingsTab.tsx` | `/profile/edit` | ✅ Done |
| `EmailSettingsTab` | `components/profile/EmailSettingsTab.tsx` | `/profile/edit` | ✅ Done |
| `PasswordSettingsTab` | `components/profile/PasswordSettingsTab.tsx` | `/profile/edit` | ✅ Done |
| `DangerZoneTab` | `components/profile/DangerZoneTab.tsx` | `/profile/edit` | ✅ Done |

### Auth (shadcn-based)
| Component | File | Reused In | Status |
|---|---|---|---|
| `AuthCard` | `components/auth/AuthCard.tsx` | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | ✅ Done |
| `AuthHeader` | `components/auth/AuthHeader.tsx` | All auth pages | ✅ Done |
| `AuthSuccess` | `components/auth/AuthSuccess.tsx` | `/verify-email`, email-change flow | ✅ Done |
| `ResendVerificationButton` | `components/auth/ResendVerificationButton.tsx` | `/verify-email` | ✅ Done |

### General
| Component | File | Reused In | Status |
|---|---|---|---|
| `LogoutButton` | `components/LogoutButton.tsx` | Navbar, profile | ✅ Done |
| `SearchBar` | `components/SearchBar.tsx` | `/search`, Navbar | ✅ Done |

---

## ✅ Completed Phases

---

### Auth System — Feature-Complete for MVP

- [x] Register, login, logout
- [x] Credentials + Google OAuth (OAuthAccountNotLinked bug known, post-MVP)
- [x] JWT sessions + Prisma adapter
- [x] Session refresh after profile updates
- [x] Email verification: token generated, 24hr expiry, Resend send, verify route, token cleanup
- [x] Email change: validates email, checks duplicates, generates token + expiry, sends Resend email
- [x] Verify route handles both account and email-change flows, clears tokens after use
- [x] Dedicated success states for email-change verification
- [x] Forgot password + reset password — full flows
- [x] Block unverified login
- [x] Middleware route protection
- [x] Auth UI: `AuthCard`, `AuthHeader`, `AuthSuccess`, `ResendVerificationButton`

---

### Database

- [x] User model with all fields including `verifyTokenExpiry`
- [x] Follow, RecipeLike, SavedRecipe, Comment models
- [x] Pending email infrastructure, OAuth account support

---

### Recipe Platform

- [x] Create, edit, delete recipes
- [x] Recipe image upload via Cloudinary
- [x] Recipe detail pages, recipe cards, recipe feed
- [x] Likes, saves, comments — end-to-end
- [x] Follow / unfollow

---

### Profile System — Complete

- [x] `/profile/[username]` — avatar, displayName, bio, location, stats (recipes/followers/following), social links, edit/follow button — mobile-first
- [x] `/profile/edit` — shadcn Tabs: General | Password | Email | Danger Zone
- [x] `/profile/delete` — password confirmation + DELETE text + cascading deletion
- [x] `/users/[username]/followers` and `/following` — user cards with avatar, bio, username

---

### Upload

- [x] Cloudinary for avatars and recipe images — `/api/upload` — live

---

### UI Foundation

- [x] Tailwind CSS v4, shadcn/ui, Lucide React, Sonner installed
- [x] Mobile-first, card-based, reusable component structure
- [x] Design system tokens in Tailwind config (colors, typography, spacing, border-radius)

---

### UI Polish — In Progress (Design Upgrade)

The design system (DESIGN.md) and UI inspiration screens have been finalized. The following auth pages have updated HTML mockups ready and are being rebuilt:

| Screen | Inspo Status | Rebuilt Status |
|---|---|---|
| Splash / Landing (`/`) | ✅ Inspo done — full-bleed hero, pill CTAs | 🔲 Needs Next.js rebuild |
| Login (`/login`) | ✅ Inspo done — glass card, pill inputs | 🔲 Needs Next.js rebuild |
| Register (`/register`) | ✅ Inspo done — fork/knife logo mark, pill inputs | 🔲 Needs Next.js rebuild |
| Forgot Password (`/forgot-password`) | ✅ Inspo done — food image anchor, pill input | 🔲 Needs Next.js rebuild |
| Reset Password (`/reset-password`) | ✅ Inspo done — strength meter, pill fields | 🔲 Needs Next.js rebuild |
| Email Verification (`/verify-email`) | ✅ Inspo done — 4-digit OTP input, inbox icon | 🔲 Needs Next.js rebuild |
| Account Settings | ✅ Inspo done — settings list, bottom nav | 🔲 Needs Next.js rebuild |
| Profile Edit | ✅ Inspo done — avatar upload, social links, save bar | 🔲 Needs Next.js rebuild |

> **Note:** All inspo screens use the correct DESIGN.md tokens (primary `#9d4300`, `#f97316` orange, Plus Jakarta Sans + Inter, pill shapes, warm surface backgrounds). Implementation must follow these exactly.

---

### Notifications — Kitchen Bell/Printer Redesign (NEW — In Progress)

Replaced the generic notification bell with a custom concept matching CrunchLy's kitchen branding.

**Direction decided:**
- Keep the thermal-printer concept (not a generic bell)
- Keep the receipt dropdown
- Keep animated paper / kitchen theme throughout
- Drop the old generic notification look entirely

**What's done:**
- [x] `KitchenBell` rebuilt on `@phosphor-icons/react`'s `BellRingingIcon` — fixed ringing animation, fixed "ding!" text position, added motion-based swing animation, added ripple circles, fixed off-screen text
- [x] `KitchenPrinter` concept implemented: LED status indicator (green = unread notifications > 0, yellow = none), receipt animation on open (paper prints downward, "PRINT!" appears, printer shakes, receipt slides out)
- [x] Fixed green LED bug — LED div was rendering underneath the printer icon; fixed with `z-20`, increased outward offset, and `shadow-green-500/50`
- [x] Fixed `KitchenReceipt` hydration error (`<a> cannot be a descendant of <a>`) caused by nesting a username `<Link>` inside a recipe `<Link>`; refactored outer wrapper from `<Link>` to `<div>` with username and recipe as independently clickable links

**Still remaining (tracked in Known Issues below):**
- [ ] LED visual polish
- [ ] Receipt print/slide animation polish
- [ ] Responsive positioning (mobile dropdown placement)
- [ ] Wire to real `Notification` model once Phase 14 lands (currently UI-only)

---

## 🔲 Pending Phases

---

### NOW — UI Rebuild (Auth + Account Pages)

Apply inspo designs to real Next.js pages. Do auth pages first since they are the first thing users see.

**Order:**
1. `/` — Splash screen (full-bleed food hero, pill CTAs, brand logo mark)
2. `/login` — Glass card, pill inputs, Google/Apple OAuth buttons
3. `/register` — Fork/knife logomark, pill inputs, "OR JOIN WITH" divider
4. `/forgot-password` — Food image anchor, pill email input
5. `/reset-password` — Password strength meter, pill fields
6. `/verify-email` — 4-digit OTP boxes, resend link, inbox icon header
7. `/profile/edit` — Bottom save bar, avatar upload, social profile cards
8. `/profile/[username]` (Account Settings view) — Settings list, bottom nav

**Design rules for every rebuild:**
- Mobile-first, 375px base
- Primary buttons: `bg-primary` (`#9d4300`) → full pill `rounded-full`
- Inputs: `bg-surface-container-low`, pill shape, `focus:border-primary focus:ring-primary/10`
- Cards/containers: `rounded-xl` or `rounded-2xl`, shadow `shadow-primary/5`
- Font: `Plus Jakarta Sans` for headings, `Inter` for body/labels
- Bottom nav on authenticated pages: Home | Search | Create | Saved | Profile (Phase 16 full implementation)

---

### Phase NOW — Notifications Polish (Finish Before Moving On)

- [ ] Polish LED indicator (sizing, glow, transition timing)
- [ ] Polish receipt print/slide animation (timing, easing, no clipping)
- [ ] Confirm responsive/mobile dropdown positioning for `KitchenPrinter`
- [ ] Retire legacy `NotificationBell.tsx` once `KitchenBell`/`KitchenPrinter` fully replace it

---

### Phase NOW — Search + Saved Audit (Before Deploy)

- [ ] `/search` — audit API + rebuild mobile-first UI: recipe search, user search, loading skeletons, empty states, query optimisation
- [ ] `/saved` — audit + rebuild mobile-first UI: skeleton loading, empty state, recipe cards

---

### Phase 13 — Deploy to Vercel

- [ ] Env vars configured in Vercel dashboard
- [ ] Vercel project linked to repo
- [ ] Production build passes
- [ ] Domain configured
- [ ] End-to-end smoke test in production

---

### Phase 14 — Auth Polish & Security

- [ ] Shared Zod validation lib (`lib/validations.ts`) across all auth routes
- [ ] Slug collision fix — append nanoid (e.g. `chicken-curry-u42`)
- [ ] `NotificationPreference` model — emailLikes off by default
- [ ] `Notification` model — wire `KitchenBell`/`KitchenPrinter`/`KitchenReceipt` to real data
- [ ] Resend verification email rate limiting
- [ ] Route protection full audit
- [ ] Separate account-verify and email-change tokens (currently share same field)
- [ ] OAuthAccountNotLinked fix
- [ ] Security review

---

### Phase 15 — Analytics + Feed Pagination

- [ ] PostHog installed and tracking pageviews + key events
- [ ] Vercel Analytics enabled
- [ ] `/dashboard` cursor pagination
- [ ] Infinite scroll on feed
- [ ] Feed ranking (recency + engagement weight)

---

### Phase 15.5 — Get 50 Real Users

- [ ] Reddit posts (r/food, r/foodporn, r/learnprogramming)
- [ ] DMs to food community members
- [ ] Food groups outreach
- [ ] **Do NOT skip this phase**

---

### Phase 5 — AI Integration (Claude Sonnet 4)

- [ ] `RecipeSheet` model added
- [ ] `AiTrainingLog` model added (passive forever, starts the clock)
- [ ] `isVerifiedRecipe`, `cuisineTag`, `mealType`, `cookTimeMinutes`, `cookCount`, `viewCount` added to RecipePost
- [ ] AI moderation route — Claude Sonnet 4, writes AiTrainingLog
- [ ] AI recipe generation from photo
- [ ] All AI routes wrapped in try/catch — recipe saves even if Claude times out
- [ ] ANTHROPIC_API_KEY server-only, never client

---

### Phase 5.5 — AI Nutrition

- [ ] Macros per recipe (calories, protein, carbs, fat)
- [ ] Nutrition display on recipe detail page

---

### Phase 16 — UI Transformation

- [ ] Mobile bottom nav: Home | Search | Create | Saved | Profile
- [ ] Framer Motion entrance animations
- [ ] Multi-image recipe support
- [ ] Feed redesign

---

### Phase 16.5 — Branding

- [ ] Logo finalized
- [ ] Color token brand book
- [ ] App icon

---

### Phase 17 — Creator Profiles

- [ ] Stats (views, saves, total likes)
- [ ] Badges
- [ ] Streaks
- [ ] Enhanced social links

---

### Phase 17.5 — Notifications (Backend Completion)

- [ ] In-app notifications backed by real `Notification` model (frontend kitchen UI already built — see above)
- [ ] Resend email notifications with `NotificationPreference` gates

---

### Phase 18 — CrunchLy AI Fine-Tuning

- [ ] Only after 15k–20k `AiTrainingLog` rows
- [ ] Shadow test: run Claude + CrunchLy AI in parallel for 1 full week before switching

---

### Phase 19 — Recipe Reels

- [ ] Vertical video support
- [ ] `videoUrl`, `mediaType`, `mediaUrls` fields added to RecipePost

---

### Phase 20 — Monetization

- [ ] Affiliate links
- [ ] Stripe integration
- [ ] Creator rev share

---

### Phase 21 — AI Meal Planner

- [ ] `MealPlan` model
- [ ] Weekly plan generation

---

### Phase 22 — Expo Mobile App

- [ ] Only after web has active users

---

### Phase 23 — Scale

- [ ] Cloudflare CDN
- [ ] Full-text search
- [ ] SEO optimisation
- [ ] Referral system

---

## 📊 Feature Status Overview

| Feature | Status |
|---|---|
| Auth (register, login, logout) | ✅ Complete |
| Email verification | ✅ Complete |
| Email change | ✅ Complete |
| Forgot/reset password | ✅ Complete |
| Google OAuth | ✅ Live (OAuthAccountNotLinked bug — post-MVP) |
| Recipe CRUD | ✅ Complete |
| Recipe image upload (Cloudinary) | ✅ Complete |
| Likes | ✅ Complete |
| Saves | ✅ Complete |
| Comments | ✅ Complete |
| Follow / Unfollow | ✅ Complete |
| Public profile page | ✅ Complete |
| Profile edit (4 tabs) | ✅ Complete |
| Profile delete (cascading) | ✅ Complete |
| Followers / Following pages | ✅ Complete |
| Resend email (verify + email-change) | ✅ Complete |
| Cloudinary upload endpoint | ✅ Complete |
| Design system tokens in Tailwind | ✅ Complete |
| UI inspo screens (auth + account) | ✅ Done — awaiting Next.js implementation |
| Notification UI (KitchenBell/Printer/Receipt) | 🟡 In progress — UI built, needs polish + real data |
| Search page | 🟡 Exists — needs audit + mobile-first UI rebuild |
| Saved page | 🟡 Exists — needs audit + mobile-first UI rebuild |
| Dashboard pagination | 🔲 Phase 15 |
| Bottom nav | 🔲 Phase 16 |
| Zod validation lib | 🔲 Phase 14 |
| Slug fix (nanoid) | 🔲 Phase 14 |
| `Notification` / `NotificationPreference` models | 🔲 Phase 14 |
| AI recipe generation | 🔲 Phase 5 |
| AiTrainingLog | 🔲 Phase 5 |
| Analytics (PostHog) | 🔲 Phase 15 |
| Deploy to Vercel | 🔲 Phase 13 |

---

## 🎯 Next Steps (Priority Order)

1. **Finish notification polish** (LED, receipt animation, responsive positioning) — small, nearly done, close it out before moving on
2. **UI rebuild — auth pages** (Splash → Login → Register → Forgot PW → Reset PW → Verify Email) using DESIGN.md + inspo screens
3. **UI rebuild — account pages** (Profile Edit, Account Settings) using inspo screens
4. `/search` audit + mobile-first rebuild
5. `/saved` audit + mobile-first rebuild
6. Deploy to Vercel (Phase 13)
7. Phase 14 auth polish (Zod, slug fix, NotificationPreference + Notification models, rate limiting) — also wires the kitchen notification UI to real data
8. Phase 15 analytics + feed pagination
9. Phase 15.5 — get 50 real users
10. Phase 5 — AI integration

> **Reminder (Do Not Build):** Avoid chat, forums, marketplace, generic AI assistant features, or subscriptions until real users ask for them.

---

## ⚠️ Known Issues (Do Not Block Deploy)

| Issue | Detail | Fix In |
|---|---|---|
| Notification UI not wired to real data | `KitchenBell`/`KitchenPrinter`/`KitchenReceipt` built but backed by placeholder/mock data | Phase 14 |
| Notification LED/animation polish incomplete | LED sizing/glow and receipt print/slide animation need final pass | NOW |
| Notification dropdown responsive positioning | Needs verification on mobile breakpoints | NOW |
| Legacy `NotificationBell.tsx` still present | Should be retired once kitchen components fully replace it | NOW |
| Account verify + email-change share same token field | Currently `verifyToken` used for both flows | Phase 14 |
| No automatic session refresh after email-change verify | Requires re-login after email change | Phase 14 |
| No resend rate limiting | Can spam resend endpoint | Phase 14 |
| OAuthAccountNotLinked bug | Google OAuth fails if email already exists with credentials | Phase 14 |
| No Zod validation shared lib | Each route validates manually | Phase 14 |
| No rate limiting on any route | Open to abuse | Phase 14 |
| Route protection audit not done | Some routes may be accessible unauthenticated | Phase 14 |
| Slug collision possible | Two recipes with same title will collision | Phase 14 |
| No pagination on dashboard feed | Loads all recipes | Phase 15 |
| No bottom mobile nav | Navbar only | Phase 16 |

---

## 🏗️ How We Work (Non-Negotiable)

- **One page at a time.** Do not jump ahead. Finish what we're on.
- **Backend first, then frontend.** Every page: API routes + DB logic first → then UI.
- **Mobile-first always.** Design for 375px. No website layouts.
- **Full exact code every time.** No placeholders. No "add your logic here."
- **Exact file paths.** Always state the full path of every file created or edited.
- **API first.** Build and test every endpoint in Thunder Client before writing UI.
- **Git after every feature.** One feature = one commit: `type: description closes #N`

---

## 🌿 Git Workflow

```bash
# Start a feature
git checkout develop && git pull origin develop
git checkout -b feat/your-feature-name

# Commit
git add . && git commit -m "feat: short description closes #N"

# Finish a feature
git checkout develop && git merge feat/your-feature-name && git push origin develop

# Release to production
git checkout main && git merge develop && git push origin main
```

**Branch strategy:** `main` (production only) | `develop` (integration) | `feat/*` | `fix/*` | `chore/*`

---

## 🎨 Design System Quick Reference

**Primary color:** `#9d4300` (dark orange — buttons, CTAs, active states)
**Primary container:** `#f97316` (bright orange — highlights)
**Background:** `#f8f9ff` (warm blue-white)
**Surface (cards/modals):** `#ffffff`

**Fonts:** Plus Jakarta Sans (headings, 700/800) + Inter (body/labels, 400/600)

**Border radius:** Inputs + buttons → `rounded-full` | Cards → `rounded-xl` or `rounded-2xl`

**Shadows:** `shadow-primary/5` to `shadow-primary/20` (warm orange tint, never pure black)

**Input style:** `bg-surface-container-low border-transparent rounded-full focus:border-primary focus:ring-4 focus:ring-primary/10`

**Primary button:** `bg-primary text-white rounded-full py-4 shadow-lg shadow-primary/20 hover:bg-tertiary active:scale-95`

---

## 🩺 Session Start Command

Paste this file at the top of every session. Then tell Claude:

> "We are at [current task]. Here is the current state: [paste git status or describe what's in progress]. Start with [backend/frontend/component name]."

---

*CrunchLy · Food Social Platform · Next.js + Neon + Cloudinary + Resend · Last updated: 30 June 2026*