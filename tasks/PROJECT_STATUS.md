# CrunchLy — Master Project Prompt (v8)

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
feat: email change — token expiry, Resend send, verify route, session refresh closes #38
fix: slug collision — append nanoid hash to prevent duplicates closes #18
feat: AI moderation route — Claude Sonnet 4, writes AiTrainingLog closes #24
feat: search — mobile-first rebuild, recipe + user search, empty/loading states closes #44
feat: saved — mobile-first rebuild, skeleton loading, empty state closes #45
chore: deploy — Vercel config, env vars, production test closes #46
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
| Email | Resend | ✅ Live |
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

GET    /api/notifications
PATCH  /api/notifications/read
DELETE /api/notifications/clear
```

---

## Current Pages & Routes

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
LogoutButton
SearchBar
NotificationBell
KitchenBell
KitchenReceipt
```

---

## What Is Fully Done ✅

### Auth — feature-complete for MVP
- Register, login, logout
- Credentials + Google OAuth (OAuthAccountNotLinked bug known, post-MVP)
- JWT sessions + Prisma adapter, session refresh after profile updates
- Email verification: token generated, 24hr expiry, Resend send, verify route, token cleanup
- Email change: validates email, checks duplicates, generates token + expiry, sends Resend email, verify route handles both account and email-change flows, clears tokens after use, dedicated success states
- Forgot password + reset password — full flows
- Block unverified login
- Middleware route protection
- Auth UI: AuthCard, AuthHeader, AuthSuccess, ResendVerificationButton

### Database
- User model with all fields including `verifyTokenExpiry` added
- Follow, RecipeLike, SavedRecipe, Comment models
- Pending email infrastructure, OAuth account support

### Recipe Platform
- Create, edit, delete recipes
- Recipe image upload via Cloudinary
- Recipe detail pages, recipe cards, recipe feed
- Likes, saves, comments — end-to-end
- Follow / unfollow

### Profile System — complete
- `/profile/[username]` — avatar, displayName, bio, location, stats (recipes/followers/following), social links (website, Instagram, YouTube, TikTok), edit/follow button — mobile-first
- `/profile/edit` — shadcn Tabs: General | Password | Email | Danger Zone — complete
- `/profile/delete` — password confirmation + DELETE text + cascading deletion — complete
- `/users/[username]/followers` and `/following` — user cards with avatar, bio, username — complete

### Upload
- Cloudinary for avatars and recipe images — `/api/upload` — live

### UI Foundation
- Tailwind CSS v4, shadcn/ui, Lucide React, Sonner — installed and in use
- Mobile-first, card-based, reusable component structure

### Notifications (MVP)
- unread counter
- mark all read
- clear notifications
- animated notification icon
- kitchen-themed notification UI
- thermal receipt dropdown

---


## What Is Incomplete / Still Needs Work

### Known future improvements (post-MVP, do not block deploy)
- Separate account-verification and email-change tokens (same token field currently used for both)
- Zod validation across all auth routes — Phase 14
- Automatic session refresh immediately after email-change verification (currently requires re-login)
- Verification email resend rate limiting — Phase 14
- OAuth account linking fix (OAuthAccountNotLinked)
- Rate limiting across all routes — Phase 14
- Full route protection audit — Phase 14
- Security review — Phase 14

### Pages needing audit + mobile-first UI review
- `/search` — exists, needs: recipe search, user search, empty states, loading states, query optimisation, mobile UI
- `/saved` — exists, needs: mobile-first UI check, skeleton loading, empty state
- `/dashboard` — basic feed works, no pagination, no infinite scroll, no ranking — Phase 15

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
| NOW | Search audit → Saved audit → deploy prep | Last steps before Vercel |
| 13 | Deploy to Vercel | After search + saved reviewed |
| 14 | Auth polish: Zod lib, slug fix, NotificationPreference, rate limiting, security review | Before Resend email blasts |
| 15 | Analytics (PostHog + Vercel) + feed: cursor pagination, infinite scroll | Before UI redesign |
| 15.5 | **Get 50 real users** — Reddit, DMs, food groups | Do NOT skip |
| 5 | **AI: moderation + recipe generation (Claude Sonnet 4)** | Moved forward from Phase 18. Starts AiTrainingLog clock. |
| 5.5 | AI nutrition — macros per recipe | |
| 6 | AiTrainingLog passive collection — target 15k–20k rows | Runs forever in background |
| 16 | UI transformation — mobile nav, Framer Motion, multi-image, feed redesign | After user validation |
| 16.5 | Branding — logo, color tokens, brand book | |
| 17 | Creator profiles — stats, badges, streaks, social links | |
| 17.5 Email notifications + NotificationPreference + Resend preference gates|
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

Current task: Notification system polish and UI audit

**Current status:**

DONE:
- Full auth system including email-change verification — feature-complete for MVP
- `verifyTokenExpiry` added to User schema
- All profile pages built and working (edit, delete, public, followers, following)
- Recipe system (create, edit, delete, likes, saves, comments, upload)
- Follow / unfollow system
- shadcn/ui, Lucide React, Sonner, Tailwind v4 installed
- Resend live and sending verification + email-change emails

IN PROGRESS:
- Notification system
  - read notifications
  - clear notifications
  - unread counter
  - animated notification icon
  - kitchen-themed notification UI
  - thermal receipt notification panel
  - notification UX polish

NEEDS REVIEW / AUDIT NEXT:
1. Notification system final polish
2. /search audit + rebuild
3. /saved audit + rebuild
4. Deploy prep

KNOWN ISSUES (post-MVP, do not block deploy):
- Account verify and email-change share the same token field — separate them Phase 14
- No automatic session refresh after email-change verify (requires re-login)
- No resend rate limiting
- OAuthAccountNotLinked bug
- No Zod validation shared lib yet
- No rate limiting
- Route protection audit not done
- Security review not done

NEXT ACTION:
Finish notification UI polish, then begin /search audit.

---

## How to Start Each Session

Paste this file at the top. Update the **Current Task & Status** section before pasting.
Then: backend first → test in Thunder Client → frontend with shadcn components → git commit.