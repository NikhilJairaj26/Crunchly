# CrunchLy Project Status

## Project Overview

CrunchLy is a recipe-sharing social platform inspired by Instagram/Reels but focused on recipes.

Users can:

* Create accounts
* Login securely
* Create recipes
* Browse recipe feeds
* View recipe details
* Like recipes
* Comment on recipes

---

# Tech Stack

## Frontend

* Next.js 16 (App Router)
* TypeScript
* Tailwind CSS

## Backend

* Next.js Route Handlers
* Prisma ORM
* MySQL

## Authentication

* NextAuth v4
* Credentials Provider
* JWT Sessions

## Database

* MySQL

---

# Current Progress

## Completed

### Project Setup

* Next.js project created
* TypeScript configured
* Tailwind configured
* Git initialized
* GitHub repository connected

### Database

* Prisma installed
* Prisma Client installed
* MySQL connected successfully
* DATABASE_URL configured
* Prisma migrations working

### Authentication

* User registration API
* Password hashing with bcrypt
* User login with NextAuth Credentials Provider
* JWT session strategy
* Session callback configured
* JWT callback configured
* User ID stored inside session
* Authentication tested successfully

### Session Handling

Current session format:

```json
{
  "user": {
    "name": "testuser",
    "email": "test@example.com",
    "id": "1"
  }
}
```

### Recipes

#### Create Recipe API

Route:

```text
POST /api/recipes
```

Features:

* Requires authentication
* Generates slug
* Saves recipe to database
* Associates recipe with logged-in user

#### Fetch Recipes API

Route:

```text
GET /api/recipes
```

Features:

* Returns all recipes
* Includes author information
* Ordered by newest first

#### Create Recipe UI

Route:

```text
/recipes/new
```

Features:

* Client-side form
* Title input
* Description input
* API integration
* Redirects to recipe detail page after creation

### Dashboard Feed

Route:

```text
/dashboard
```

Features:

* Displays all recipes
* Uses RecipeCard component
* Shows:

  * Title
  * Description
  * Author
* Links to recipe detail page

### Dynamic Recipe Pages

Route:

```text
/recipes/[slug]
```

Features:

* Dynamic routing
* Fetch recipe by slug
* Show recipe details
* Show author
* Show comments
* Show likes

Example:

```text
/recipes/butter-chicken
```

### Comments

#### Create Comment API

Route:

```text
POST /api/recipes/[id]/comments
```

Features:

* Requires authentication
* Creates comment
* Associates comment with user
* Associates comment with recipe

#### Fetch Comments API

Route:

```text
GET /api/recipes/[id]/comments
```

Features:

* Returns recipe comments
* Includes comment author
* Sorted newest first

#### Comment UI

Component:

```text
components/CommentForm.tsx
```

Features:

* Submit comments directly from recipe page
* Updates after refresh
* Fully integrated with API

### Likes

#### Like API

Route:

```text
POST /api/recipes/[id]/like
```

Features:

* Toggle like/unlike
* Requires authentication
* Prevents duplicate likes
* Uses RecipeLike table

#### Like UI

Component:

```text
components/LikeButton.tsx
```

Features:

* Like button on recipe page
* Live count updates
* Persisted in database

Current behavior:

```text
❤️ 3 Likes
```

Future improvement:

```text
🤍 Like
❤️ Liked
```

based on whether the current user already liked the recipe.

---

# Database Schema

## User

```prisma
model User {
  id Int @id @default(autoincrement())

  email String @unique
  username String @unique
  password String

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  recipes RecipePost[]
  comments Comment[]
  likes RecipeLike[]
}
```

## RecipePost

```prisma
model RecipePost {
  id Int @id @default(autoincrement())

  title String
  description String?
  imageUrl String?
  slug String @unique

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  userId Int
  user User @relation(fields: [userId], references: [id])

  comments Comment[]
  likes RecipeLike[]
}
```

## Comment

```prisma
model Comment {
  id Int @id @default(autoincrement())

  content String

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  userId Int
  user User @relation(fields: [userId], references: [id])

  recipeId Int
  recipe RecipePost @relation(fields: [recipeId], references: [id])
}
```

## RecipeLike

```prisma
model RecipeLike {
  id Int @id @default(autoincrement())

  createdAt DateTime @default(now())

  userId Int
  user User @relation(fields: [userId], references: [id])

  recipeId Int
  recipe RecipePost @relation(fields: [recipeId], references: [id])

  @@unique([userId, recipeId])
}
```

---

# Current Folder Structure (Important)

```text
app/
├─ api/
│  ├─ auth/
│  └─ recipes/
│
├─ dashboard/
│  └─ page.tsx
│
├─ recipes/
│  ├─ new/
│  │  └─ page.tsx
│  │
│  └─ [slug]/
│     └─ page.tsx
│
├─ page.tsx
├─ layout.tsx
└─ globals.css

components/
├─ RecipeCard.tsx
├─ RecipeForm.tsx
├─ CommentForm.tsx
└─ LikeButton.tsx

lib/
├─ auth.ts
├─ prisma.ts
└─ session.ts

prisma/
└─ schema.prisma
```

---

# Git Status

Current workflow:

```bash
git status
git add .
git commit -m "message"
git push origin main
```

Commit after every completed feature.

---

# Current Verified Milestone

Authenticated users can:

* Login
* Create recipes
* View recipes
* View recipe details
* Like recipes
* Comment on recipes

All data is stored in MySQL through Prisma.

---

# Next Recommended Features

## Phase 5

### User Profiles

Routes:

```text
/users/[username]
```

Features:

* User profile page
* User recipe list
* Recipe count
* Author navigation

---

## Phase 6

### Image Upload Support

Features:

* Upload recipe images
* Store image URLs
* Show thumbnails in feed
* Show cover image on recipe page

---

## Phase 7

### UI Polish

* Navbar
* Better spacing
* Mobile responsiveness
* Loading states
* Empty states

---

## Phase 8

### Deployment

* Production database
* Environment variables
* Vercel deployment
* Production testing
