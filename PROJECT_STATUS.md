# CrunchLy — Master Project Prompt (v7)

## What Is CrunchLy

A recipe-sharing social platform. Instagram meets TikTok, food-only.
Long-term: build an audience → passively collect AI training data → fine-tune CrunchLy's own vision-language model → replace third-party AI → creator economy.

The core differentiator is **AI recipe generation**. Every other platform is just a recipe website. CrunchLy uses AI to generate structured recipes from photos, logs every generation to build a training dataset, and eventually replaces Claude with its own fine-tuned model.

---

## How We Work (Non-Negotiable)

- **One page at a time.** Do not jump ahead. Finish what we're on.
- **Backend first, then frontend.** Every page: API routes + DB logic first → then UI.
- **Mobile-first always.** Design for 375px. No website layouts. Think app.
- **Fix UI page by page as we go.** shadcn/ui is installed. Every page we touch gets properly rebuilt with correct mobile-first component structure.
- **Full exact code every time.** No placeholders. No "add your logic here." Every file, complete.
- **Exact file paths.** Always state the full path of every file created or edited.
- **Proper component structure.** Break UI into focused reusable components. No monolith pages.
- **API first.** Build and test every endpoint in Thunder Client before writing any UI.
- **Git after every feature.** One feature = one commit. Format: `type: description closes #N`

---

## Git Workflow

### Branch strategy
```
main          ← production only, never commit directly
develop       ← integration branch, merge features here first
feat/*        ← one branch per feature
fix/*         ← bug fixes
chore/*       ← config, deps, tooling
```

### Starting a feature
```bash
git checkout develop
git pull origin develop
git checkout -b feat/your-feature-name
```

### Committing
```bash
git add .
git commit -m "feat: short description of what this does closes #N"
# type options: feat | fix | chore | refactor | docs | style
```

### Finishing a feature
```bash
git checkout develop
git merge feat/your-feature-name
git push origin develop
# When develop is tested and stable:
git checkout main
git merge develop
git push origin main
```

### Commit message examples
```
feat: email verification flow — validate token, mark emailVerified closes #12
fix: slug collision — append nanoid hash to prevent duplicates closes #18
feat: AI moderation route — Claude Sonnet 4, writes AiTrainingLog closes #24
chore: install shadcn/ui + Lucide React closes #31
feat: profile edit — mobile-first rebuild with shadcn tabs closes #35
fix: email change — verification flow complete, session refresh closes #38
feat: public profile — stats bar, tabs, social links, follow button closes #41
```

---

## Tech Stack

| Layer | Technology | Status |
|---|---|---|
| Framework | Next.js (App Router) | ✅ Live |
| Language | TypeScript | ✅ Live |
| Styling | Tailwind CSS v4 | ✅ Live |
| UI Components | shadcn/ui | ✅ Installed |
| Notifications | Sonner (toasts) | ✅ Installed |
| Animation | Framer Motion | Phase 16 |
| Icons | Lucide React | ✅ Installed |
| ORM | Prisma | ✅ Live |
| Database | PostgreSQL via Neon | ✅ Live |
| Auth | NextAuth v4 — Credentials + Google OAuth, JWT, Prisma adapter | ✅ Live |
| Images | Cloudinary | ✅ Live |
| Email | Resend | ✅ Configured |
| Validation | Zod | Phase 14 — one shared `lib/validations.ts` |
| Analytics | PostHog + Vercel Analytics | Phase 15 |
| Future mobile | Expo + React Native | Phase 22 — web must stay mobile-first |
| AI | Claude Sonnet 4 | Phase 5 — NOT Phase 18 |
| AI training | PyTorch, Hugging Face, LoRA, RunPod, W&B | Phase 18 |

---

## Current Database Schema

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

### Planned models — do not add until the phase says so
- `NotificationPreference` — Phase 14 — build BEFORE wiring Resend. emailLikes off by default.
- `Notification` — Phase 14
- `RecipeSheet` — Phase 5 — structured AI-generated recipe data
- `AiTrainingLog` — Phase 5 — passive forever, target 15k–20k rows before fine-tuning
- `ModelVersion` — Phase 18
- `MealPlan` — Phase 21

### Planned RecipePost fields — do not add until the phase says so
- `isVerifiedRecipe`, `cuisineTag`, `mealType`, `cookTimeMinutes`, `cookCount`, `viewCount` — Phase 5
- `mediaUrls String[]`, `mediaType`, `videoUrl` — Phase 16/19
- `recipe RecipeSheet?` — Phase 5

---

## Current API Routes

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email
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
POST   /api/profile/change-email       ← infrastructure added, flow incomplete

POST   /api/users/[username]/follow
POST   /api/upload
```

---

## Current Pages & Routes

```
/                              Landing
/dashboard                     Feed
/login
/register
/verify-email
/forgot-password
/reset-password

/recipes/create                ← note: was /recipes/new
/recipes/[slug]
/recipes/[slug]/edit

/profile/[username]            ← public profile (dynamic username)
/profile/edit
/profile/delete

/users/[username]/followers
/users/[username]/following

/saved
/search
```

---

## Current Components

```
// Layout
Navbar

// Recipe
RecipeCard, RecipeForm, CommentForm
LikeButton, SaveButton, DeleteRecipeButton

// Social
FollowButton

// Profile
ProfileHeader, ProfileSocialLinks, ProfileRecipeGrid, ProfileRecipeSection
ProfileTabs, GeneralSettingsTab, EmailSettingsTab, PasswordSettingsTab
DangerZoneTab, ProfileForm

// Auth (shadcn-based)
AuthCard, AuthHeader, AuthSuccess, ResendVerificationButton

// General
LogoutButton, SearchBar
```

---

## What Is Fully Done ✅

### Auth
- Register, login, logout
- Credentials + Google OAuth (OAuthAccountNotLinked bug known)
- JWT sessions + Prisma adapter, session refresh after profile updates
- Email verification full flow (send → verify → mark emailVerified)
- Forgot password + reset password full flow
- Block unverified login
- Middleware route protection
- Auth UI rebuilt with shadcn: AuthCard, AuthHeader, AuthSuccess, ResendVerificationButton

### Database
- User model with all social fields: displayName, location, website, instagramUrl, youtubeUrl, tiktokUrl
- Follow, RecipeLike, SavedRecipe, Comment models
- Email verification tokens, password reset tokens, pending email infrastructure, OAuth account support

### Recipe Platform
- Create, edit, delete recipes
- Recipe image upload via Cloudinary
- Recipe detail pages, recipe cards, recipe feed
- Likes, saves, comments — all working end-to-end
- Follow / unfollow users

### Profile System
- `/profile/[username]` — public profile with avatar, displayName, username, bio, location, recipe count, followers count, following count, edit/follow button — ✅ mobile-first done
- `/profile/edit` — tabbed settings page: General (avatar, displayName, username, bio, location, website, Instagram, YouTube, TikTok) | Password | Email | Danger Zone — ✅ built
- `/profile/delete` — password confirmation + DELETE text confirmation + cascading deletion (comments, likes, saves, follows, recipes, sessions, account) — ✅ built
- `/users/[username]/followers` — user cards with avatar, bio, username — ✅ built
- `/users/[username]/following` — user cards with avatar, bio, username — ✅ built
- Social links (website, Instagram, YouTube, TikTok) — displayed on public profile

### Upload
- Cloudinary integration for recipe images and avatars — `/api/upload` — ✅ live

### UI Foundation
- Tailwind CSS v4, shadcn/ui, Lucide React, Sonner toasts — all installed and in use
- Mobile-first card-based UI, reusable component structure

---

## What Is Incomplete / Still Needs Work

### Auth — remaining
- Email change verification flow — infra exists, but full flow (send email → verify token → update DB → refresh session) is **not complete**
- Resend verification email button on profile Email tab — not wired
- OAuth account linking fix (OAuthAccountNotLinked bug)
- Route protection audit — middleware added but not fully reviewed
- Rate limiting — not implemented
- Security review — not done

### Feed / Dashboard
- `/dashboard` — basic feed exists but **no pagination, no infinite scroll, no ranking**
- Cursor-based pagination — Phase 15

### Search
- `/search` — exists but quality/completeness unknown — needs review

### Saved
- `/saved` — exists but needs review and mobile-first UI check

### Profile — remaining polish
- Email tab: resend verification button not yet wired to Resend
- Social links on public profile — displayed but need to verify all fields render correctly with icons
- Follow button state on public profile — needs to verify optimistic update works correctly

### Missing profile features — Phase 17 only, do not build now
- Cooked It tab, creator stats (total likes received, total cooks, total saves)
- Streak tracker, achievement badges
- Featured / pinned recipe, creator verification badge

---

## UI Rules (Non-Negotiable)

- **Mobile-first.** Every layout starts at 375px. Desktop is a secondary enhancement.
- **Fix UI page by page** as we work — never leave a page half-rebuilt.
- **shadcn/ui** for all primitives: Button, Input, Card, Dialog, Sheet, Tabs, Avatar, Badge, Skeleton, Textarea, DropdownMenu.
- **Lucide React** for all icons. No other icon library.
- **Tailwind** for all styling. No inline styles. No CSS modules.
- **Bottom nav on mobile:** Home | Search | Create | Saved | Profile
- **Top bar:** Logo + Notifications icon
- Components live in `components/` with single-responsibility names.
- Test every page at 375px before marking done.

---

## Phase Order

| # | Phase | Key decision |
|---|---|---|
| NOW | Finish remaining incomplete work | Email change flow → auth audit → search/saved review → deploy |
| 13 | Deploy to Vercel | Profile solid + email flow complete |
| 14 | Auth polish + slug fix + NotificationPreference model | Before Resend emails. Zod validation shared lib. |
| 15 | Analytics (PostHog + Vercel) + feed performance (cursor pagination, infinite scroll) | Before UI redesign |
| 15.5 | **Get 50 real users** — Reddit, DMs, food groups | Do NOT skip |
| 5 | **AI: moderation + recipe generation (Claude Sonnet 4)** | Was Phase 18 — moved forward. Starts AiTrainingLog clock. |
| 5.5 | AI nutrition — macros per recipe | |
| 6 | AiTrainingLog passive collection — target 15k–20k rows | Runs forever in background |
| 16 | UI transformation — mobile nav, Framer Motion, multi-image, feed redesign | After user validation |
| 16.5 | Branding — logo, color tokens, brand book | |
| 17 | Creator profiles — stats, badges, streaks, social links | |
| 17.5 | Notifications — in-app + Resend with preference gates | |
| 18 | CrunchLy AI fine-tuning | Only after 15k–20k rows |
| 19 | Recipe Reels — vertical video | |
| 20 | Monetization — affiliate + Stripe + creator rev share | |
| 21 | AI Meal Planner | |
| 22 | Expo mobile app | After web has active users |
| 23 | Scale — Cloudflare, SEO, full-text search, referrals | When traffic justifies |

---

## Key Rules From the Master Plan

- 🚀 **Deploy first, build second.** An undeployed app is worth zero.
- 👥 **Get users before building features.** 50 real users tell you more than 6 months of solo building.
- 🤖 **AI is the differentiator — ship it at Phase 5.** Every week delayed is a week AiTrainingLog isn't growing.
- 📊 **Analytics before UI redesign.** PostHog goes in Phase 15. You redesign in Phase 16.
- 📧 **NotificationPreference before Resend.** emailLikes off by default. Email on every like = spam folder.
- 🔧 **Fix slug collision in Phase 14.** Append nanoid — e.g. `chicken-curry-u42`.
- ⚡ **API first, always.** Build and test in Thunder Client before any UI.
- 🛡️ **AI routes never block the main flow.** Always try/catch. Recipe saves even if Claude times out.
- 🔐 **Secrets never touch the client.** ANTHROPIC_API_KEY, RESEND_API_KEY, DATABASE_URL — server only.
- 📦 **Commit small and often.** One feature = one commit with `closes #N`.
- 🧠 **15k–20k rows before fine-tuning, not 5k.** 5k gives a model worse than Claude on edge cases.
- 🔀 **Shadow test before switching models.** Run Claude + CrunchLy AI in parallel for 1 full week first.
- 🏗️ **Ugly working beats beautiful broken.** Functional first, polish in Phase 16.

---

## Current Task & Status

**Current task:** Complete email change verification flow, then audit remaining incomplete pages, then deploy

**Current status:**

DONE:
- Full auth system (register, login, logout, verify email, forgot/reset password, Google OAuth, middleware)
- Auth UI rebuilt with shadcn (AuthCard, AuthHeader, AuthSuccess, ResendVerificationButton)
- All User schema fields live (displayName, location, website, instagramUrl, youtubeUrl, tiktokUrl)
- Full profile system built: /profile/[username], /profile/edit (tabs), /profile/delete, followers, following
- ProfileHeader, ProfileSocialLinks, ProfileRecipeGrid, ProfileRecipeSection, ProfileTabs, all tab components
- Recipe system: create, edit, delete, detail pages, likes, saves, comments
- Cloudinary upload for avatars and recipe images
- Follow / unfollow system
- shadcn/ui, Lucide React, Sonner, Tailwind v4 all installed

IN PROGRESS:
- Email change verification flow — API route exists, but send email → verify token → update DB → session refresh is not fully wired

NEEDS REVIEW / POLISH:
- /search — exists, needs mobile-first UI check and functionality review
- /saved — exists, needs mobile-first UI check
- /dashboard feed — no pagination, no infinite scroll yet
- Follow button optimistic update on public profile — verify it works correctly
- Social links rendering on public profile — verify all fields display with correct icons
- Resend verification button on profile Email tab — not wired to Resend yet

REMAINING AUTH WORK:
- OAuth account linking (OAuthAccountNotLinked bug)
- Rate limiting
- Full route protection audit
- Security review

NEXT ACTION:
Finish email change flow — backend first: wire Resend send, token verify, DB update, session refresh. Then UI on Email tab. Then review /search and /saved. Then deploy to Vercel.

---

## How to Start Each Session

Paste this file at the top. Update the **Current Task & Status** section before pasting.
Then: backend first → test in Thunder Client → frontend with shadcn components → git commit.