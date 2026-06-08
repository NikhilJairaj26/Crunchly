# CrunchLy — Master Project Prompt (v6)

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
chore: install shadcn/ui + Framer Motion closes #31
feat: profile edit — mobile-first rebuild with shadcn tabs closes #35
fix: email change — verification flow complete, session refresh closes #38
```

---

## Tech Stack

| Layer | Technology | Status |
|---|---|---|
| Framework | Next.js (App Router) | ✅ Live |
| Language | TypeScript | ✅ Live |
| Styling | Tailwind CSS | ✅ Live |
| UI Components | shadcn/ui | ✅ Installed |
| Animation | Framer Motion | Phase 16 |
| Icons | Lucide React | ✅ Installed with shadcn |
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
```

> ⚠️ If `displayName`, `location`, `website`, `instagramUrl`, `youtubeUrl`, `tiktokUrl` are not yet in your schema, add them all at once now before rebuilding profile UI. Run `npx prisma db push`.

```prisma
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

## Current Pages

```
/                              Landing
/dashboard                     Feed
/login
/register
/verify-email
/forgot-password
/reset-password

/recipes/new
/recipes/[slug]
/recipes/[slug]/edit

/users/[username]
/users/[username]/followers
/users/[username]/following

/profile/edit
/profile/delete

/saved
/search
```

---

## Current Components

```
Navbar, RecipeCard, RecipeForm, CommentForm
LikeButton, SaveButton, FollowButton
ProfileForm, DeleteRecipeButton, LogoutButton, SearchBar

// Auth components (shadcn-based, already rebuilt)
AuthCard, AuthHeader, AuthSuccess, ResendVerificationButton
```

---

## What Is Done

### Auth — 95% complete ✅
- Register, login, logout
- Credentials + Google OAuth (OAuthAccountNotLinked bug known)
- JWT sessions + Prisma adapter
- Email verification, forgot/reset password — full flows
- Block unverified login, session refresh after profile updates
- Auth UI rebuilt with shadcn: AuthCard, AuthHeader, AuthSuccess, ResendVerificationButton
- Middleware route protection added

**Remaining auth:**
- Resend verification email button on profile
- Email change verification flow (infra added, UI/flow incomplete)
- OAuth account linking fix
- Route protection audit, rate limiting, security review

### Database & Infrastructure ✅
- User, Follow, SavedRecipe, RecipeLike, Comment models live
- Email verification tokens, password reset tokens, pending email infrastructure, OAuth account support

### Recipe Platform Core ✅
- Create / edit / delete recipes
- Likes, saves, comments, follow/unfollow
- Search, saved recipes page, recipe detail pages

### Profile Backend ✅
- `PATCH /api/profile` — username, avatar, bio
- `POST /api/profile/change-password`
- `POST /api/profile/change-email` — infrastructure only, flow incomplete
- `POST /api/profile/delete`
- Public profile pages, followers page, following page

---

## Profile Pages — Full Status & What Needs Doing

### Step 1 — Backend audit (before any UI work)
Review these files for security, input validation, session handling, ownership checks, error handling:
```
app/api/profile/route.ts
app/api/profile/change-password/route.ts
app/api/profile/change-email/route.ts
app/api/profile/delete/route.ts
```

### Step 2 — Add final profile fields to schema
Add all at once before rebuilding UI. Do not do this twice.
```prisma
displayName  String?
location     String?
website      String?
instagramUrl String?
youtubeUrl   String?
tiktokUrl    String?
```
Run: `npx prisma db push`

### Step 3 — Rebuild `/profile/edit`
Mobile-first, shadcn Tabs. Four tabs:

**General** — Avatar, Display Name, Username, Bio, Location, Website, Instagram, YouTube, TikTok
**Password** — Current Password, New Password, Confirm Password
**Email** — Current Email, New Email input, Resend Verification button
**Danger Zone** — Delete Account button → confirmation dialog → password confirmation

### Step 4 — Finish email change flow
- Send verification email to new address via Resend
- Verify token, update email in DB
- Refresh session after change
- Full error and success states

### Step 5 — Rebuild `/profile/delete`
- Danger card with warning messages
- Password confirmation input
- Final confirmation dialog (shadcn Dialog)
- Proper destructive UX

### Step 6 — Rebuild `/users/[username]`
Mobile-first public profile:
- Avatar, Display Name, Bio
- Stats row: Recipes | Followers | Following
- Follow button (correct placement)
- Tabs: Recipes | Saved

### Step 7 — Rebuild `/users/[username]/followers` and `/users/[username]/following`
- User cards: Avatar + Username + Follow button
- Back navigation
- Mobile list layout

### Missing profile features — Phase 17 only, do not build now
- Cooked It tab, creator stats (total likes, total cooks, total saves)
- Streak tracker, achievement badges
- Social links display on public profile
- Featured / pinned recipe
- Creator verification badge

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

## Revised Phase Order

| # | Phase | Key decision |
|---|---|---|
| NOW | Profile system rebuild | Audit APIs → add fields → rebuild pages in order |
| 13 | Deploy to Vercel | Right after profile is solid |
| 14 | Auth polish + slug fix + NotificationPreference model | Before Resend emails |
| 15 | Analytics (PostHog) + feed performance (cursor pagination, infinite scroll) | Before UI redesign |
| 15.5 | **Get 50 real users** — Reddit, DMs, food groups | Do NOT skip |
| 5 | **AI: moderation + recipe generation (Claude Sonnet 4)** | Was Phase 18 — moved forward. Starts AiTrainingLog clock. |
| 5.5 | AI nutrition — macros per recipe | |
| 6 | AiTrainingLog passive collection — target 15k–20k rows | Runs forever in background |
| 16 | UI transformation — shadcn feed, mobile nav, Framer Motion, multi-image | After user validation |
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
- 🔧 **Fix slug collision in Phase 14.** Append userId or nanoid — e.g. `chicken-curry-u42`.
- ⚡ **API first, always.** Build and test in Thunder Client before any UI.
- 🛡️ **AI routes never block the main flow.** Always try/catch. Recipe saves even if Claude times out.
- 🔐 **Secrets never touch the client.** ANTHROPIC_API_KEY, RESEND_API_KEY, DATABASE_URL — server only.
- 📦 **Commit small and often.** One feature = one commit with `closes #N`.
- 🧠 **15k–20k rows before fine-tuning, not 5k.** 5k gives a model worse than Claude on edge cases.
- 🔀 **Shadow test before switching models.** Run Claude + CrunchLy AI in parallel for 1 full week first.
- 🏗️ **Ugly working beats beautiful broken.** Functional first, polish in Phase 16.

---

## Current Task & Status

**Current task:** Profile system — backend audit, schema fields, then rebuild pages one at a time

**Current status:**

DONE:
- Auth fully complete (register, login, logout, verify email, forgot/reset password, Google OAuth)
- Auth UI rebuilt with shadcn (AuthCard, AuthHeader, AuthSuccess, ResendVerificationButton)
- Profile edit API working (username, avatar, bio)
- Password change API exists
- Account deletion route exists
- Email change infrastructure added (API partial)
- Public profile pages working
- Followers / following pages working
- shadcn/ui + Lucide React installed

IN PROGRESS:
- Email change verification flow — infra added, UI and token validation flow incomplete

BROKEN / NEEDS WORK:
- `/profile/edit` — API works, UI needs full mobile-first rebuild with shadcn tabs (General | Password | Email | Danger Zone)
- `/profile/delete` — route exists, no confirmation UI, no password confirmation step
- `/users/[username]` — works but needs mobile-first rebuild: stats bar, tabs, avatar, follow button
- `/users/[username]/followers` and `/following` — work but need mobile-first user card layout

NEXT ACTION:
Step 1 — audit the four profile API files for security and validation gaps.
Step 2 — add displayName, location, website, instagramUrl, youtubeUrl, tiktokUrl to User schema and push.
Step 3 — rebuild `/profile/edit` backend first, then mobile-first frontend with shadcn tabs.

---

## How to Start Each Session

Paste this file at the top. Update the **Current Task & Status** section before pasting.
Then: backend first → test in Thunder Client → frontend with shadcn components → git commit.